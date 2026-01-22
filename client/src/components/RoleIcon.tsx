import { Zap, Activity, Shield, Radio, Truck, DollarSign, HelpCircle } from "lucide-react";
import { type Role } from "@shared/schema";

export function RoleIcon({ role, className }: { role?: Role | string, className?: string }) {
  switch (role) {
    case "Energy & Utilities":
      return <Zap className={className} />;
    case "Health & Emergency":
      return <Activity className={className} />;
    case "Security & Public Order":
      return <Shield className={className} />;
    case "Communications & Media":
      return <Radio className={className} />;
    case "Infrastructure & Transport":
      return <Truck className={className} />;
    case "Finance & Resources":
      return <DollarSign className={className} />;
    default:
      return <HelpCircle className={className} />;
  }
}
