import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: "stable" | "warning" | "critical" | "neutral";
  label: string;
  value?: string;
  className?: string;
  animate?: boolean;
}

export function StatusBadge({ status, label, value, className, animate = false }: StatusBadgeProps) {
  const colorMap = {
    stable: "bg-green-500/10 text-green-500 border-green-500/20",
    warning: "bg-amber-500/10 text-amber-500 border-amber-500/20",
    critical: "bg-red-500/10 text-red-500 border-red-500/20",
    neutral: "bg-slate-500/10 text-slate-400 border-slate-500/20",
  };

  const indicatorMap = {
    stable: "bg-green-500",
    warning: "bg-amber-500",
    critical: "bg-red-500",
    neutral: "bg-slate-500",
  };

  return (
    <div className={cn(
      "flex items-center justify-between px-3 py-2 rounded border font-mono text-sm uppercase tracking-wider",
      colorMap[status],
      className
    )}>
      <div className="flex items-center gap-2">
        <span className={cn(
          "w-2 h-2 rounded-full", 
          indicatorMap[status],
          animate && status === 'critical' && "animate-pulse"
        )} />
        <span className="font-semibold">{label}</span>
      </div>
      {value && <span className="ml-4 font-bold opacity-90">{value}</span>}
    </div>
  );
}
