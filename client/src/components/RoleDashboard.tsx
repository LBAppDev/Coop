import { type Role, type ClientGameState } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar } from "recharts";
import { RoleIcon } from "./RoleIcon";

interface RoleDashboardProps {
  role: Role;
  gameState: ClientGameState;
}

// Mock data generator for visualization
const generateMockData = (points = 20) => 
  Array.from({ length: points }).map((_, i) => ({
    time: i,
    value: 30 + Math.random() * 40 + (Math.sin(i * 0.5) * 20),
    secondary: 20 + Math.random() * 30
  }));

export function RoleDashboard({ role, gameState }: RoleDashboardProps) {
  const data = generateMockData();

  const renderContent = () => {
    switch (role) {
      case "Energy & Utilities":
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <MetricCard title="Grid Load" value="87%" status="warning" />
              <MetricCard title="Output" value="450 MW" status="stable" />
            </div>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                  <defs>
                    <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                  <XAxis dataKey="time" hide />
                  <YAxis hide domain={[0, 100]} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#111', borderColor: '#333' }}
                    itemStyle={{ color: '#f59e0b' }}
                  />
                  <Area type="monotone" dataKey="value" stroke="#f59e0b" fillOpacity={1} fill="url(#colorVal)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        );

      case "Health & Emergency":
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <MetricCard title="ICU Cap" value="92%" status="critical" />
              <MetricCard title="Response Time" value="12m" status="warning" />
            </div>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                  <XAxis dataKey="time" hide />
                  <YAxis hide />
                  <Tooltip cursor={{fill: '#333'}} contentStyle={{ backgroundColor: '#111', borderColor: '#333' }} />
                  <Bar dataKey="value" fill="#ef4444" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        );
      
      // Default generic dashboard for other roles
      default:
        return (
          <div className="space-y-4">
             <div className="grid grid-cols-2 gap-4">
              <MetricCard title="Operational Efficiency" value="64%" status="neutral" />
              <MetricCard title="Resource Allocation" value="Active" status="stable" />
            </div>
            <div className="space-y-2 pt-4">
              <div className="flex justify-between text-xs uppercase tracking-wider text-muted-foreground">
                <span>System Integrity</span>
                <span>64%</span>
              </div>
              <Progress value={64} className="h-2 bg-slate-800" indicatorClassName="bg-blue-500" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-xs uppercase tracking-wider text-muted-foreground">
                <span>Public Sentiment</span>
                <span>32%</span>
              </div>
              <Progress value={32} className="h-2 bg-slate-800" indicatorClassName="bg-amber-500" />
            </div>
          </div>
        );
    }
  };

  return (
    <Card className="bg-card/50 border-primary/20 shadow-lg shadow-primary/5">
      <CardHeader className="border-b border-border/50 pb-3">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-md text-primary">
            <RoleIcon role={role} className="w-6 h-6" />
          </div>
          <div>
            <CardTitle className="text-lg font-mono tracking-tight">{role}</CardTitle>
            <p className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Authorized Access Only</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        {renderContent()}
      </CardContent>
    </Card>
  );
}

function MetricCard({ title, value, status }: { title: string, value: string, status: "stable" | "warning" | "critical" | "neutral" }) {
  const colors = {
    stable: "text-green-500",
    warning: "text-amber-500",
    critical: "text-red-500",
    neutral: "text-slate-400"
  };

  return (
    <div className="bg-muted/20 p-3 rounded border border-border/50">
      <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">{title}</div>
      <div className={`text-2xl font-mono font-bold ${colors[status]}`}>{value}</div>
    </div>
  );
}
