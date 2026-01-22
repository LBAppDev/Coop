import { db } from "./db";
import { lobbies, players, type Lobby, type Player, type InsertPlayer } from "@shared/schema";
import { eq, and } from "drizzle-orm";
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

export class DatabaseStorage implements IStorage {
  async createLobby(hostId: string): Promise<Lobby> {
    const code = nanoid(4).toUpperCase();
    const [lobby] = await db.insert(lobbies).values({
      code,
      hostId,
      status: "waiting",
    }).returning();
    return lobby;
  }

  async getLobby(code: string): Promise<Lobby | undefined> {
    const [lobby] = await db.select().from(lobbies).where(eq(lobbies.code, code));
    return lobby;
  }

  async addPlayer(lobbyCode: string, name: string, isHost: boolean): Promise<Player> {
    const [player] = await db.insert(players).values({
      lobbyCode,
      name,
      isHost,
    }).returning();
    return player;
  }

  async getPlayers(lobbyCode: string): Promise<Player[]> {
    return await db.select().from(players).where(eq(players.lobbyCode, lobbyCode));
  }

  async getPlayer(id: number): Promise<Player | undefined> {
    const [player] = await db.select().from(players).where(eq(players.id, id));
    return player;
  }

  async updatePlayerSocket(playerId: number, socketId: string): Promise<void> {
    await db.update(players).set({ socketId }).where(eq(players.id, playerId));
  }

  async updateLobbyStatus(code: string, status: "waiting" | "playing" | "ended"): Promise<void> {
    await db.update(lobbies).set({ status }).where(eq(lobbies.code, code));
  }

  async assignRoles(lobbyCode: string, roleMap: Record<number, string>): Promise<void> {
    // This is a bit inefficient doing one by one, but for 3-8 players it's fine
    for (const [playerId, role] of Object.entries(roleMap)) {
      await db.update(players)
        .set({ role })
        .where(eq(players.id, Number(playerId)));
    }
  }
}

export const storage = new DatabaseStorage();
