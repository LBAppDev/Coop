import type { Express } from "express";
import type { Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { ROLES, type Role, type WsMessage, type ServerMessage, type ClientGameState } from "@shared/schema";
import { z } from "zod";

interface GameSession {
  lobbyCode: string;
  round: number;
  phase: "crisis" | "discussion" | "decision" | "resolution" | "drift";
  timer: number; // seconds remaining in phase
  systemStability: number; // 0-100
  publicPanic: number; // 0-100
  // Hidden simulation state
  infrastructureHealth: number;
  gridLoad: number;
  diseaseVector: number;
  securityLevel: number;
  // Events
  activeCrises: any[];
  // Player Actions for current round
  actions: Record<number, string>;
}

const activeGames = new Map<string, GameSession>();

// Simulation constants
const ROUND_DURATION = {
  crisis: 5,
  discussion: 45,
  decision: 15,
  resolution: 10,
  drift: 5,
};

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });

  const clients = new Map<number, WebSocket>();

  function broadcast(lobbyCode: string, message: ServerMessage) {
    storage.getPlayers(lobbyCode).then((players) => {
      players.forEach((p) => {
        const client = clients.get(p.id);
        if (client && client.readyState === WebSocket.OPEN) {
          // Customize state for the player if needed
          if (message.type === "game_state") {
            const specializedState = getPlayerState(lobbyCode, p.id, p.role as Role);
            client.send(JSON.stringify({ type: "game_state", payload: specializedState }));
          } else {
            client.send(JSON.stringify(message));
          }
        }
      });
    });
  }

  function getPlayerState(lobbyCode: string, playerId: number, role: Role): ClientGameState {
    const game = activeGames.get(lobbyCode);
    if (!game) throw new Error("Game not found");

    // Add noise/bias based on role
    // This is a placeholder for the "Asymmetric Info" logic
    let stabilityText = "Stable";
    if (game.systemStability < 50) stabilityText = "Unstable";
    if (game.systemStability < 20) stabilityText = "CRITICAL";

    let panicText = "Calm";
    if (game.publicPanic > 40) panicText = "Rising";
    if (game.publicPanic > 80) panicText = "RIOTING";

    return {
      round: game.round,
      phase: game.phase,
      timer: game.timer,
      globalIndices: {
        stability: stabilityText,
        panic: panicText,
      },
      activeCrises: game.activeCrises,
      roleData: getRoleData(game, role),
      messages: [], // Logs would go here
    };
  }

  function getRoleData(game: GameSession, role: Role) {
    // Return specific numbers/charts for the role
    switch (role) {
      case "Energy & Utilities":
        return { gridLoad: game.gridLoad, output: 100 };
      case "Health & Emergency":
        return { infectionRate: game.diseaseVector, hospitalCapacity: 80 };
      case "Security & Public Order":
        return { crimeRate: 100 - game.securityLevel, patrolUnits: 5 };
      default:
        return { status: "Online" };
    }
  }

  // Game Loop
  setInterval(() => {
    activeGames.forEach((game, code) => {
      if (game.timer > 0) {
        game.timer--;
      } else {
        // Phase transition
        switch (game.phase) {
          case "crisis":
            game.phase = "discussion";
            game.timer = ROUND_DURATION.discussion;
            break;
          case "discussion":
            game.phase = "decision";
            game.timer = ROUND_DURATION.decision;
            break;
          case "decision":
            game.phase = "resolution";
            game.timer = ROUND_DURATION.resolution;
            processResolutions(game);
            break;
          case "resolution":
            game.phase = "drift";
            game.timer = ROUND_DURATION.drift;
            processDrift(game);
            break;
          case "drift":
            game.phase = "crisis";
            game.timer = ROUND_DURATION.crisis;
            game.round++;
            generateCrisis(game);
            break;
        }
      }
      // Broadcast update every second
      broadcast(code, { type: "game_state", payload: {} as any }); // Payload is generated per-client in broadcast
    });
  }, 1000);

  function generateCrisis(game: GameSession) {
    // Simple random crisis
    if (Math.random() > 0.7) {
      game.activeCrises.push({
        id: Math.random().toString(),
        title: "Power Fluctuation",
        description: "Grid instability detected in Sector 4.",
        severity: 1,
      });
    }
  }

  function processResolutions(game: GameSession) {
    // Process actions
    // Placeholder: reduce severity of crises if actions taken
    game.actions = {}; // Clear actions
  }

  function processDrift(game: GameSession) {
    // Entropy
    game.systemStability = Math.max(0, game.systemStability - 1);
    game.infrastructureHealth = Math.max(0, game.infrastructureHealth - 0.5);
  }


  wss.on("connection", (ws, req) => {
    // Simple parsing of query params manually since ws doesn't give a nice object
    const url = new URL(req.url || "", `http://${req.headers.host}`);
    const playerId = Number(url.searchParams.get("playerId"));

    if (!playerId) {
      ws.close();
      return;
    }

    clients.set(playerId, ws);

    ws.on("message", async (data) => {
      try {
        const message = JSON.parse(data.toString()) as WsMessage;
        const player = await storage.getPlayer(playerId);
        if (!player) return;

        if (message.type === "start_game" && player.isHost) {
          const lobbyPlayers = await storage.getPlayers(player.lobbyCode);
          if (lobbyPlayers.length < 1) return; // Min players check (1 for dev)

          // Assign roles
          const shuffledRoles = [...ROLES].sort(() => 0.5 - Math.random());
          const roleMap: Record<number, string> = {};
          lobbyPlayers.forEach((p, i) => {
            roleMap[p.id] = shuffledRoles[i % shuffledRoles.length];
          });
          await storage.assignRoles(player.lobbyCode, roleMap);
          await storage.updateLobbyStatus(player.lobbyCode, "playing");

          // Initialize Game Session
          activeGames.set(player.lobbyCode, {
            lobbyCode: player.lobbyCode,
            round: 1,
            phase: "crisis",
            timer: ROUND_DURATION.crisis,
            systemStability: 100,
            publicPanic: 0,
            infrastructureHealth: 100,
            gridLoad: 50,
            diseaseVector: 0,
            securityLevel: 100,
            activeCrises: [],
            actions: {},
          });

          // Notify all
          broadcast(player.lobbyCode, { type: "game_state", payload: {} as any }); // Trigger state update
        }

        if (message.type === "submit_action") {
           const game = activeGames.get(player.lobbyCode);
           if (game && game.phase === "decision") {
             game.actions[playerId] = message.payload.action;
           }
        }

      } catch (err) {
        console.error("WS Error", err);
      }
    });

    ws.on("close", () => {
      clients.delete(playerId);
    });
  });

  // REST API
  app.post(api.lobbies.create.path, async (req, res) => {
    try {
      const { name } = api.lobbies.create.input.parse(req.body);
      const lobby = await storage.createLobby("temp-host-id"); // In real app, use session
      const player = await storage.addPlayer(lobby.code, name, true);
      res.status(201).json({ code: lobby.code, playerId: player.id, isHost: true });
    } catch (e) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.post(api.lobbies.join.path, async (req, res) => {
    try {
      const { code, name } = api.lobbies.join.input.parse(req.body);
      const lobby = await storage.getLobby(code);
      if (!lobby) return res.status(404).json({ message: "Lobby not found" });
      if (lobby.status !== "waiting") return res.status(400).json({ message: "Game already in progress" });

      const player = await storage.addPlayer(code, name, false);
      res.json({ code, playerId: player.id, isHost: false });
      
      // Notify lobby?
      broadcast(code, { type: "lobby_update", payload: { code, players: await storage.getPlayers(code), isHost: false } });

    } catch (e) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  return httpServer;
}
