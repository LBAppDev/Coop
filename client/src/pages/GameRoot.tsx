import { useGame } from "@/hooks/use-game";
import Lobby from "./Lobby";
import Dashboard from "./Dashboard";
import { Loader2 } from "lucide-react";

export default function GameRoot() {
  const { status, gameState, isConnected } = useGame();

  if (status === "connecting") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center flex-col gap-4">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
        <div className="font-mono text-sm text-primary animate-pulse">ESTABLISHING UPLINK...</div>
      </div>
    );
  }

  // Not connected or just landed -> Show Lobby (which has menu/join logic)
  if (!gameState) {
    return <Lobby />;
  }

  // If we have game state, we are in the game
  return <Dashboard />;
}
