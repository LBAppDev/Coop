import { type Lobby, type Player } from "@shared/schema";
import { nanoid } from "nanoid";

export interface IStorage {
  createLobby(hostId: string): Promise<Lobby>;
  getLobby(code: string): Promise<Lobby | undefined>;
  addPlayer(lobbyCode: string, name: string, isHost: boolean): Promise<Player>;
  getPlayers(lobbyCode: string): Promise<Player[]>;
  getPlayer(id: number): Promise<Player | undefined>;
  updatePlayerSocket(playerId: number, socketId: string): Promise<void>;
  updateLobbyStatus(code: string, status: "waiting" | "playing" | "ended"): Promise<void>;
  assignRoles(lobbyCode: string, roles: Record<number, string>): Promise<void>;
}

export class MemStorage implements IStorage {
  private lobbies: Map<string, Lobby>;
  private players: Map<number, Player>;
  private nextPlayerId: number;

  constructor() {
    this.lobbies = new Map();
    this.players = new Map();
    this.nextPlayerId = 1;
  }

  async createLobby(hostId: string): Promise<Lobby> {
    const code = nanoid(4).toUpperCase();
    const lobby: Lobby = {
      code,
      hostId,
      status: "waiting",
      createdAt: new Date(),
      gameState: null,
    };
    this.lobbies.set(code, lobby);
    return lobby;
  }

  async getLobby(code: string): Promise<Lobby | undefined> {
    return this.lobbies.get(code.toUpperCase());
  }

  async addPlayer(lobbyCode: string, name: string, isHost: boolean): Promise<Player> {
    const id = this.nextPlayerId++;
    const player: Player = {
      id,
      lobbyCode,
      name,
      isHost: isHost || false,
      role: null,
      socketId: null,
      joinedAt: new Date(),
    };
    this.players.set(id, player);
    return player;
  }

  async getPlayers(lobbyCode: string): Promise<Player[]> {
    return Array.from(this.players.values()).filter(p => p.lobbyCode === lobbyCode);
  }

  async getPlayer(id: number): Promise<Player | undefined> {
    return this.players.get(id);
  }

  async updatePlayerSocket(playerId: number, socketId: string): Promise<void> {
    const player = this.players.get(playerId);
    if (player) {
      player.socketId = socketId;
    }
  }

  async updateLobbyStatus(code: string, status: "waiting" | "playing" | "ended"): Promise<void> {
    const lobby = this.lobbies.get(code);
    if (lobby) {
      lobby.status = status;
    }
  }

  async assignRoles(lobbyCode: string, roleMap: Record<number, string>): Promise<void> {
    for (const [playerId, role] of Object.entries(roleMap)) {
      const player = this.players.get(Number(playerId));
      if (player) {
        player.role = role;
      }
    }
  }
}

export const storage = new MemStorage();
