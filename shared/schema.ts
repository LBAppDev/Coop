import { pgTable, text, serial, boolean, timestamp, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const lobbies = pgTable("lobbies", {
  code: text("code").primaryKey(),
  createdAt: timestamp("created_at").defaultNow(),
  status: text("status", { enum: ["waiting", "playing", "ended"] }).notNull().default("waiting"),
  hostId: text("host_id").notNull(), // socket id or session id
  gameState: jsonb("game_state"), // Snapshots for persistence
});

export const players = pgTable("players", {
  id: serial("id").primaryKey(),
  lobbyCode: text("lobby_code").notNull(),
  name: text("name").notNull(),
  role: text("role"), // Assigned when game starts
  socketId: text("socket_id"),
  isHost: boolean("is_host").default(false),
  joinedAt: timestamp("joined_at").defaultNow(),
});

export const insertLobbySchema = createInsertSchema(lobbies);
export const insertPlayerSchema = createInsertSchema(players);

export type Lobby = typeof lobbies.$inferSelect;
export type Player = typeof players.$inferSelect;

// --- Game Types ---

export const ROLES = [
  "Energy & Utilities",
  "Health & Emergency",
  "Security & Public Order",
  "Communications & Media",
  "Infrastructure & Transport",
  "Finance & Resources",
] as const;

export type Role = typeof ROLES[number];

export const PHASES = ["crisis", "discussion", "decision", "resolution", "drift"] as const;
export type Phase = typeof PHASES[number];

// Client-facing game state (what a player sees)
export interface ClientGameState {
  round: number;
  phase: Phase;
  timer: number;
  globalIndices: {
    stability: string; // Fuzzy: "Stable", "Shaky", "Critical"
    panic: string;     // Fuzzy: "Calm", "Rising", "Panic"
  };
  roleData: any; // Specific to the player's role
  messages: LogMessage[];
  activeCrises: CrisisEvent[];
}

export interface LogMessage {
  id: string;
  timestamp: number;
  sender: string; // "System", "News", or Player Name
  content: string;
  severity: "info" | "warning" | "critical";
}

export interface CrisisEvent {
  id: string;
  title: string;
  description: string;
  severity: number;
}

// WebSocket Event Types
export type WsMessage =
  | { type: "join_lobby"; payload: { name: string; code: string } }
  | { type: "create_lobby"; payload: { name: string } }
  | { type: "start_game"; payload: {} }
  | { type: "submit_action"; payload: { action: string; target?: string } }
  | { type: "chat_message"; payload: { content: string } };

export type ServerMessage =
  | { type: "lobby_update"; payload: { code: string; players: Player[]; isHost: boolean } }
  | { type: "game_state"; payload: ClientGameState }
  | { type: "error"; payload: { message: string } }
  | { type: "joined"; payload: { playerId: number; role?: Role } };
