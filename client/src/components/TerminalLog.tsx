import { useEffect, useRef } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { type LogMessage } from "@shared/schema";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface TerminalLogProps {
  messages: LogMessage[];
  className?: string;
}

export function TerminalLog({ messages, className }: TerminalLogProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  
  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      const scrollContainer = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    }
  }, [messages]);

  return (
    <div className={cn("flex flex-col h-full bg-black/40 border border-border/50 rounded-md overflow-hidden", className)}>
      <div className="bg-muted/30 px-3 py-1 border-b border-border/50 flex items-center justify-between">
        <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">System Log</span>
        <div className="flex gap-1">
          <div className="w-2 h-2 rounded-full bg-red-500/20"></div>
          <div className="w-2 h-2 rounded-full bg-amber-500/20"></div>
          <div className="w-2 h-2 rounded-full bg-green-500/20"></div>
        </div>
      </div>
      
      <ScrollArea ref={scrollRef} className="flex-1 p-4 font-mono text-sm">
        <div className="space-y-1">
          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className={cn(
                  "flex gap-3",
                  msg.severity === "critical" ? "text-red-400" :
                  msg.severity === "warning" ? "text-amber-400" :
                  "text-slate-300"
                )}
              >
                <span className="opacity-50 text-xs pt-1 select-none">
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </span>
                <div className="flex-1">
                  <span className={cn("font-bold mr-2", msg.sender === "System" && "text-primary")}>
                    [{msg.sender}]
                  </span>
                  <span>{msg.content}</span>
                </div>
              </motion.div>
            ))}
            {messages.length === 0 && (
              <div className="text-muted-foreground italic text-xs">Waiting for system events...</div>
            )}
          </AnimatePresence>
        </div>
      </ScrollArea>
    </div>
  );
}
