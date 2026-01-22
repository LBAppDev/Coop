import { useState, useEffect, useRef, useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { 
  type ClientGameState, 
  type Player, 
  type WsMessage, 
  type ServerMessage 
} from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

type ConnectionStatus = "disconnected" | "connecting" | "connected" | "error";

interface GameStore {
  status: ConnectionStatus;
  lobbyCode: string | null;
  playerId: number | null;
  isHost: boolean;
  players: Player[];
  gameState: ClientGameState | null;
  lastError: string | null;
  isConnected: boolean;
}

// Global mutable state for the WebSocket connection (singleton pattern for simplicity in this context)
// In a larger app, this might be a Context or Zustand store.
let socket: WebSocket | null = null;

export function useGame() {
  const { toast } = useToast();
  const [store, setStore] = useState<GameStore>({
    status: "disconnected",
    lobbyCode: null,
    playerId: null,
    isHost: false,
    players: [],
    gameState: null,
    lastError: null,
    isConnected: false,
  });

  const connect = useCallback((playerId?: number) => {
    if (socket?.readyState === WebSocket.OPEN) return;

    setStore(s => ({ ...s, status: "connecting" }));
    
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws${playerId ? `?playerId=${playerId}` : ''}`;
    
    socket = new WebSocket(wsUrl);

    socket.onopen = () => {
      setStore(s => ({ ...s, status: "connected", isConnected: true }));
      console.log("[WS] Connected");
    };

    socket.onclose = () => {
      setStore(s => ({ ...s, status: "disconnected", isConnected: false }));
      console.log("[WS] Disconnected");
    };

    socket.onerror = () => {
      setStore(s => ({ ...s, status: "error", lastError: "Connection failed" }));
      toast({
        variant: "destructive",
        title: "Connection Error",
        description: "Failed to connect to game server."
      });
    };

    socket.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data) as ServerMessage;
        handleMessage(msg);
      } catch (e) {
        console.error("[WS] Failed to parse message", e);
      }
    };
  }, [toast]);

  const handleMessage = (msg: ServerMessage) => {
    switch (msg.type) {
      case "lobby_update":
        setStore(s => ({
          ...s,
          lobbyCode: msg.payload.code,
          players: msg.payload.players,
          isHost: msg.payload.isHost,
        }));
        break;
      case "game_state":
        setStore(s => ({
          ...s,
          gameState: msg.payload
        }));
        break;
      case "joined":
        setStore(s => ({
          ...s,
          playerId: msg.payload.playerId
        }));
        // Store session for reconnection
        localStorage.setItem("crisis_player_id", msg.payload.playerId.toString());
        break;
      case "error":
        toast({
          variant: "destructive",
          title: "System Error",
          description: msg.payload.message
        });
        break;
    }
  };

  const send = useCallback((msg: WsMessage) => {
    if (socket?.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify(msg));
    } else {
      console.warn("[WS] Cannot send, socket not open");
      toast({
        variant: "destructive",
        title: "Network Error",
        description: "Not connected to server."
      });
    }
  }, [toast]);

  const { createMutation } = useLobbyAPI();

  const createLobby = useCallback(async (name: string) => {
    try {
      const data = await createMutation.mutateAsync(name);
      localStorage.setItem("crisis_player_id", data.playerId.toString());
      connect(data.playerId);
      setStore(s => ({ ...s, playerId: data.playerId, lobbyCode: data.code, isHost: data.isHost }));
    } catch (e) {
      toast({ variant: "destructive", title: "Error", description: "Failed to create lobby" });
    }
  }, [createMutation, connect, toast]);

  const joinLobby = useCallback(async (code: string, name: string) => {
    try {
      const res = await fetch(api.lobbies.join.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, name })
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to join lobby");
      }
      const data = await res.json();
      localStorage.setItem("crisis_player_id", data.playerId.toString());
      connect(data.playerId);
      setStore(s => ({ ...s, playerId: data.playerId, lobbyCode: data.code, isHost: data.isHost }));
    } catch (e) {
      toast({ variant: "destructive", title: "Error", description: e instanceof Error ? e.message : "Failed to join lobby" });
    }
  }, [connect, toast]);

  const startGame = useCallback(() => {
    send({ type: "start_game", payload: {} });
  }, [send]);

  const submitAction = useCallback((action: string, target?: string) => {
    send({ type: "submit_action", payload: { action, target } });
  }, [send]);

  // Reconnect on mount if ID exists
  useEffect(() => {
    const savedId = localStorage.getItem("crisis_player_id");
    if (savedId) {
      connect(parseInt(savedId));
    } else {
      connect();
    }
    
    return () => {
      // Don't close immediately on unmount in dev to prevent flickering, 
      // but in prod you might want to cleanup.
      // socket?.close();
    };
  }, []);

  return {
    ...store,
    createLobby,
    joinLobby,
    startGame,
    submitAction,
    reconnect: () => connect(store.playerId || undefined)
  };
}

// HTTP Hooks for fallback/initialization if needed
export function useLobbyAPI() {
  const createMutation = useMutation({
    mutationFn: async (name: string) => {
      const res = await fetch(api.lobbies.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name })
      });
      if (!res.ok) throw new Error("Failed to create lobby");
      return await res.json();
    }
  });

  return { createMutation };
}
