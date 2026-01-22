import { useState } from "react";
import { useGame } from "@/hooks/use-game";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Loader2, Users, Play, ShieldAlert } from "lucide-react";

export default function Lobby() {
  const { 
    status, 
    lobbyCode, 
    players, 
    isHost, 
    createLobby, 
    joinLobby, 
    startGame, 
    playerId 
  } = useGame();

  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [mode, setMode] = useState<"menu" | "join" | "create">("menu");
  const [isLoading, setIsLoading] = useState(false);

  const handleCreate = async () => {
    if (!name.trim()) return;
    setIsLoading(true);
    await createLobby(name);
    setIsLoading(false);
  };

  const handleJoin = async () => {
    if (!name.trim() || !code.trim()) return;
    setIsLoading(true);
    await joinLobby(code.toUpperCase(), name);
    setIsLoading(false);
  };

  // 1. Initial Menu
  if (!lobbyCode) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
        <div className="scanline" />
        
        {/* Background ambience */}
        <div className="absolute inset-0 z-[-1]">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-[100px]" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-[100px]" />
        </div>

        <Card className="w-full max-w-md border-primary/20 shadow-2xl bg-card/90 backdrop-blur">
          <CardHeader className="text-center pb-2">
            <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4 text-primary border border-primary/20 shadow-lg shadow-primary/10">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <CardTitle className="text-3xl font-bold tracking-tighter uppercase font-mono text-foreground glow-text">
              Crisis Protocol
            </CardTitle>
            <CardDescription className="font-mono text-xs uppercase tracking-[0.2em] text-primary/80">
              Cooperative System Management
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6 pt-6">
            {mode === "menu" && (
              <div className="grid gap-4">
                <Button 
                  size="lg" 
                  className="h-14 text-lg font-mono font-bold bg-primary text-primary-foreground hover:bg-primary/90 transition-all hover:scale-[1.02] active:scale-[0.98]"
                  onClick={() => setMode("create")}
                >
                  INITIALIZE SESSION
                </Button>
                <Button 
                  size="lg" 
                  variant="outline"
                  className="h-14 text-lg font-mono font-bold border-primary/30 text-primary hover:bg-primary/10 transition-all hover:scale-[1.02] active:scale-[0.98]"
                  onClick={() => setMode("join")}
                >
                  CONNECT TO NODE
                </Button>
              </div>
            )}

            {mode === "create" && (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
                <div className="space-y-2">
                  <label className="text-xs font-mono uppercase text-muted-foreground">Operative Name</label>
                  <Input 
                    placeholder="ENTER ID..." 
                    className="font-mono bg-background/50 border-primary/30 h-12 text-lg focus-visible:ring-primary"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoFocus
                  />
                </div>
                <div className="flex gap-2 pt-2">
                  <Button variant="ghost" className="flex-1 font-mono text-muted-foreground" onClick={() => setMode("menu")}>CANCEL</Button>
                  <Button className="flex-1 font-mono font-bold bg-primary text-primary-foreground" onClick={handleCreate} disabled={!name || isLoading}>
                    {isLoading ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : null}
                    CONFIRM
                  </Button>
                </div>
              </div>
            )}

            {mode === "join" && (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
                <div className="space-y-2">
                  <label className="text-xs font-mono uppercase text-muted-foreground">Session Code</label>
                  <Input 
                    placeholder="XXXX" 
                    maxLength={4}
                    className="font-mono text-center uppercase tracking-[0.5em] text-2xl h-16 bg-background/50 border-primary/30 focus-visible:ring-primary"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    autoFocus
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-mono uppercase text-muted-foreground">Operative Name</label>
                  <Input 
                    placeholder="ENTER ID..." 
                    className="font-mono bg-background/50 border-primary/30 h-12"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="flex gap-2 pt-2">
                  <Button variant="ghost" className="flex-1 font-mono text-muted-foreground" onClick={() => setMode("menu")}>CANCEL</Button>
                  <Button className="flex-1 font-mono font-bold border-primary text-primary" variant="outline" onClick={handleJoin} disabled={!name || code.length !== 4 || isLoading}>
                     {isLoading ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : null}
                    CONNECT
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
          <CardFooter className="justify-center border-t border-border/50 py-4 bg-muted/20">
             <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono">
                <div className={`w-2 h-2 rounded-full ${status === 'connected' ? 'bg-green-500' : 'bg-amber-500 animate-pulse'}`}></div>
                SYSTEM STATUS: {status.toUpperCase()}
             </div>
          </CardFooter>
        </Card>
      </div>
    );
  }

  // 2. Lobby Waiting Room
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background relative overflow-hidden">
      <div className="scanline" />
      
      <div className="w-full max-w-2xl space-y-8 animate-in fade-in zoom-in-95 duration-500">
        <div className="text-center space-y-2">
          <Badge variant="outline" className="border-primary/50 text-primary px-4 py-1 text-sm font-mono animate-pulse">
            WAITING FOR OPERATIVES
          </Badge>
          <h1 className="text-6xl font-black font-mono tracking-widest text-foreground glow-text">
            {lobbyCode}
          </h1>
          <p className="text-muted-foreground font-mono uppercase text-sm">Session Access Code</p>
        </div>

        <Card className="bg-card/80 border-border/50 backdrop-blur">
          <CardHeader>
            <CardTitle className="flex items-center justify-between font-mono text-sm uppercase">
              <span>Connected Units</span>
              <span className="text-muted-foreground">{players.length} / 8</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {players.map((player) => (
                <div 
                  key={player.id} 
                  className={`flex items-center p-3 rounded border ${player.id === playerId ? 'bg-primary/10 border-primary/40' : 'bg-muted/30 border-border'} transition-all`}
                >
                  <div className="w-10 h-10 rounded bg-background flex items-center justify-center border border-border mr-3">
                    <Users className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div>
                    <div className="font-bold font-mono text-sm">{player.name}</div>
                    <div className="text-[10px] text-muted-foreground uppercase tracking-wider">
                      {player.isHost ? "Session Host" : "Operative"}
                    </div>
                  </div>
                  {player.isHost && (
                    <Badge className="ml-auto bg-primary text-primary-foreground text-[10px]">HOST</Badge>
                  )}
                </div>
              ))}
              
              {/* Empty slots placeholders */}
              {Array.from({ length: Math.max(0, 4 - players.length) }).map((_, i) => (
                <div key={`empty-${i}`} className="flex items-center p-3 rounded border border-dashed border-border/30 bg-transparent opacity-50">
                  <div className="w-10 h-10 rounded bg-muted/20 mr-3 animate-pulse"></div>
                  <div className="h-4 w-24 bg-muted/20 rounded animate-pulse"></div>
                </div>
              ))}
            </div>
          </CardContent>
          
          <CardFooter className="flex-col gap-4 border-t border-border/50 pt-6">
            {isHost ? (
              <Button 
                className="w-full h-16 text-xl font-mono font-bold bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_20px_rgba(245,158,11,0.3)] hover:shadow-[0_0_30px_rgba(245,158,11,0.5)] transition-all"
                onClick={startGame}
                disabled={players.length < 1} // Should be higher in prod
              >
                <Play className="mr-2 w-6 h-6 fill-current" />
                INITIATE SEQUENCE
              </Button>
            ) : (
              <div className="flex items-center gap-3 text-muted-foreground font-mono text-sm p-4 bg-muted/10 rounded w-full justify-center">
                <Loader2 className="w-4 h-4 animate-spin" />
                AWAITING HOST COMMAND...
              </div>
            )}
             <div className="flex gap-8 text-xs text-muted-foreground font-mono uppercase">
               <span>Difficulty: STANDARD</span>
               <span>Region: NA-EAST</span>
               <span>Ver: 1.0.4</span>
             </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
