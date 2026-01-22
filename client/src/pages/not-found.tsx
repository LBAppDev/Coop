import { Card, CardContent } from "@/components/ui/card";
import { AlertTriangle } from "lucide-react";
import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md border-red-500/50 bg-red-950/10 backdrop-blur-sm">
        <CardContent className="pt-6 text-center space-y-4">
          <div className="mx-auto w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center animate-pulse">
            <AlertTriangle className="w-8 h-8 text-red-500" />
          </div>
          
          <h1 className="text-2xl font-mono font-bold text-red-500 tracking-wider">
            SIGNAL LOST
          </h1>
          
          <p className="text-muted-foreground font-mono text-sm">
            The requested node could not be located on the network.
            <br />
            Error Code: 404_NOT_FOUND
          </p>

          <Link href="/" className="inline-block px-6 py-2 bg-red-500 text-white font-mono text-sm font-bold rounded hover:bg-red-600 transition-colors mt-4">
            RETURN TO BASE
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
