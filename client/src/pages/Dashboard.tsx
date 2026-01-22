import { useEffect, useState } from "react";
import { useGame } from "@/hooks/use-game";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  AlertTriangle, 
  Activity, 
  Clock, 
  Send, 
  AlertOctagon, 
  CheckCircle2, 
  MessageSquare
} from "lucide-react";
import { RoleDashboard } from "@/components/RoleDashboard";
import { TerminalLog } from "@/components/TerminalLog";
import { StatusBadge } from "@/components/StatusBadge";
import { motion, AnimatePresence } from "framer-motion";
import { type Role, type CrisisEvent } from "@shared/schema";

export default function Dashboard() {
  const { gameState, playerId, players, submitAction } = useGame();
  const [selectedAction, setSelectedAction] = useState<string | null>(null);
  
  // Find current player data
  const me = players.find(p => p.id === playerId);
  const myRole = me?.role as Role | undefined;

  // Determine status colors based on fuzzy text
  const getStatusType = (text: string) => {
    const critical = ["Critical", "Panic", "High", "Failing"];
    const warning = ["Shaky", "Rising", "Moderate", "Unstable"];
    if (critical.includes(text)) return "critical";
    if (warning.includes(text)) return "warning";
    return "stable";
  };

  if (!gameState || !myRole) return <div className="p-8 text-center font-mono">LOADING SYSTEM...</div>;

  return (
    <div className="h-screen flex flex-col bg-background text-foreground overflow-hidden font-sans">
      <div className="scanline" />

      {/* --- TOP BAR: GLOBAL STATUS --- */}
      <header className="h-16 border-b border-border bg-card/50 flex items-center justify-between px-6 z-10 backdrop-blur-sm">
        <div className="flex items-center gap-6">
           <div className="flex flex-col">
             <span className="text-[10px] text-muted-foreground font-mono uppercase tracking-widest">Operation</span>
             <span className="font-bold tracking-tight text-lg">NIGHTFALL</span>
           </div>
           
           <div className="h-8 w-px bg-border/50 mx-2" />
           
           <div className="flex gap-4">
             <StatusBadge 
               label="STABILITY" 
               value={gameState.globalIndices.stability} 
               status={getStatusType(gameState.globalIndices.stability)} 
             />
             <StatusBadge 
               label="PANIC" 
               value={gameState.globalIndices.panic} 
               status={getStatusType(gameState.globalIndices.panic)} 
               animate={true}
             />
           </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex flex-col items-end">
            <span className="text-[10px] text-muted-foreground font-mono uppercase tracking-widest">Phase</span>
            <span className={`font-mono font-bold text-xl uppercase ${gameState.phase === 'crisis' ? 'text-red-500 animate-pulse' : 'text-primary'}`}>
              {gameState.phase}
            </span>
          </div>
          
          <div className="flex flex-col items-end w-24">
            <span className="text-[10px] text-muted-foreground font-mono uppercase tracking-widest">Timer</span>
            <div className="flex items-center font-mono font-bold text-2xl tabular-nums">
              <Clock className="w-4 h-4 mr-2 text-muted-foreground" />
              {Math.floor(gameState.timer / 60)}:{(gameState.timer % 60).toString().padStart(2, '0')}
            </div>
          </div>
        </div>
      </header>

      {/* --- MAIN GRID LAYOUT --- */}
      <main className="flex-1 grid grid-cols-12 gap-1 p-1 overflow-hidden">
        
        {/* LEFT COL: Role & Active Crises (3 cols) */}
        <div className="col-span-3 flex flex-col gap-1 overflow-hidden">
          {/* Active Crises */}
          <div className="flex-[2] bg-card/30 border border-border/50 rounded-md p-4 flex flex-col overflow-hidden relative">
            <div className="absolute top-0 right-0 p-2 opacity-10">
              <AlertOctagon className="w-32 h-32" />
            </div>
            <h3 className="font-mono text-sm uppercase text-muted-foreground mb-4 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-500" />
              Active Threats
            </h3>
            
            <ScrollArea className="flex-1 -mr-3 pr-3">
              <div className="space-y-3">
                <AnimatePresence>
                  {gameState.activeCrises.map((crisis) => (
                    <motion.div 
                      key={crisis.id}
                      initial={{ x: -20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      exit={{ x: 20, opacity: 0 }}
                      className="border-l-2 border-red-500 bg-red-500/5 p-3 rounded-r-md"
                    >
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="font-bold text-red-400 leading-none">{crisis.title}</h4>
                        <Badge variant="outline" className="text-[10px] border-red-500/50 text-red-500 h-5">
                          SEV {crisis.severity}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground leading-snug">{crisis.description}</p>
                    </motion.div>
                  ))}
                  {gameState.activeCrises.length === 0 && (
                     <div className="flex flex-col items-center justify-center h-40 text-muted-foreground opacity-50">
                       <CheckCircle2 className="w-12 h-12 mb-2" />
                       <span className="font-mono text-xs uppercase">No Active Threats</span>
                     </div>
                  )}
                </AnimatePresence>
              </div>
            </ScrollArea>
          </div>

          {/* Action Panel */}
          <div className="flex-1 bg-card border border-border/50 rounded-md p-4 flex flex-col">
            <h3 className="font-mono text-sm uppercase text-muted-foreground mb-3 flex items-center gap-2">
              <Send className="w-4 h-4 text-primary" />
              Command Interface
            </h3>
            
            <div className="flex-1 grid grid-cols-1 gap-2 overflow-y-auto">
              {/* These would ideally come from the server based on role */}
              <ActionButton 
                label="Reroute Power" 
                shortcut="1" 
                onClick={() => submitAction("Reroute Power")} 
              />
              <ActionButton 
                label="Emergency Broadcast" 
                shortcut="2" 
                onClick={() => submitAction("Emergency Broadcast")} 
              />
              <ActionButton 
                label="Deploy National Guard" 
                shortcut="3" 
                isDestructive 
                onClick={() => submitAction("Deploy Guard")} 
              />
            </div>
          </div>
        </div>

        {/* CENTER COL: Dashboard & Visualization (6 cols) */}
        <div className="col-span-6 flex flex-col gap-1 overflow-hidden">
          {/* Main Role Display */}
          <div className="flex-1 overflow-hidden p-2">
            <RoleDashboard role={myRole} gameState={gameState} />
          </div>
          
          {/* Map/Grid Placeholder - To show depth */}
          <div className="h-1/3 bg-black border border-border/50 rounded-md m-2 p-4 relative overflow-hidden group">
             <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1200&auto=format&fit=crop')] bg-cover bg-center opacity-20 mix-blend-screen group-hover:opacity-30 transition-opacity" />
             <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
             
             <div className="relative z-10 h-full flex flex-col justify-end">
               <div className="flex justify-between items-end">
                 <div>
                   <h3 className="font-mono text-lg font-bold text-white">SECTOR 7</h3>
                   <div className="flex gap-2 text-xs font-mono text-primary">
                     <span>GRID: ACTIVE</span>
                     <span>•</span>
                     <span>NET: SECURE</span>
                   </div>
                 </div>
                 <div className="text-right">
                   <div className="text-xs text-muted-foreground font-mono">LAT: 44.5912</div>
                   <div className="text-xs text-muted-foreground font-mono">LNG: -102.441</div>
                 </div>
               </div>
             </div>
             
             {/* Map Grid Overlay */}
             <div className="absolute inset-0 bg-[linear-gradient(rgba(0,255,0,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,0,0.1)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none" />
          </div>
        </div>

        {/* RIGHT COL: Comms & Players (3 cols) */}
        <div className="col-span-3 flex flex-col gap-1 overflow-hidden">
           {/* Terminal Log */}
           <div className="flex-[3] overflow-hidden">
              <TerminalLog messages={gameState.messages} className="h-full rounded-none border-t-0 border-r-0 border-l border-b border-border/50" />
           </div>

           {/* Team Status */}
           <div className="flex-1 bg-card/20 border border-border/50 rounded-md p-3 overflow-y-auto">
             <h3 className="font-mono text-[10px] uppercase text-muted-foreground mb-2 flex items-center gap-2">
               <Users className="w-3 h-3" />
               Squadron Status
             </h3>
             <div className="space-y-2">
               {players.map(player => (
                 <div key={player.id} className="flex items-center justify-between bg-black/40 p-2 rounded border border-border/30 text-xs">
                   <div className="flex items-center gap-2">
                     <div className={`w-1.5 h-1.5 rounded-full ${player.id === playerId ? 'bg-primary' : 'bg-slate-500'}`} />
                     <span className={player.id === playerId ? 'text-primary font-bold' : 'text-muted-foreground'}>{player.name}</span>
                   </div>
                   <span className="font-mono text-[10px] opacity-50 truncate max-w-[80px]">
                     {player.role ? player.role.split(' ')[0] : '...'}
                   </span>
                 </div>
               ))}
             </div>
           </div>
        </div>
      </main>
    </div>
  );
}

function ActionButton({ 
  label, 
  shortcut, 
  isDestructive, 
  onClick 
}: { 
  label: string, 
  shortcut?: string, 
  isDestructive?: boolean,
  onClick: () => void 
}) {
  return (
    <Button 
      variant="outline" 
      className={`
        w-full justify-between h-12 font-mono uppercase tracking-wider text-xs border-l-4
        hover:bg-accent hover:text-accent-foreground transition-all
        ${isDestructive 
          ? 'border-l-red-500 hover:bg-red-500/10 text-red-500' 
          : 'border-l-primary hover:bg-primary/10 text-primary'
        }
      `}
      onClick={onClick}
    >
      <span className="truncate">{label}</span>
      {shortcut && (
        <span className="bg-background/50 px-1.5 py-0.5 rounded text-[10px] opacity-70 border border-border">
          {shortcut}
        </span>
      )}
    </Button>
  );
}
