import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ClientStatus } from "@shared/schema";

const statusConfig: Record<ClientStatus, { label: string; className: string }> = {
  prospect: {
    label: "Prospect",
    className: "bg-accent text-primary border-accent-border",
  },
  client: {
    label: "Client",
    className: "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800",
  },
  inactive: {
    label: "Inactive",
    className: "bg-muted text-muted-foreground border-muted-border",
  },
};

interface ClientStatusBadgeProps {
  status: ClientStatus | string;
  className?: string;
}

export function ClientStatusBadge({ status, className }: ClientStatusBadgeProps) {
  const config = statusConfig[status as ClientStatus] ?? { label: status, className: "bg-muted text-muted-foreground" };
  return (
    <Badge variant="outline" className={cn("text-[11px] font-medium px-2 py-0.5", config.className, className)}>
      {config.label}
    </Badge>
  );
}
