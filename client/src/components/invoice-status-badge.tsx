import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { InvoiceStatus } from "@shared/schema";

const statusConfig: Record<InvoiceStatus, { label: string; className: string }> = {
  unpaid: {
    label: "Unpaid",
    className: "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800",
  },
  paid: {
    label: "Paid",
    className: "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800",
  },
  overdue: {
    label: "Overdue",
    className: "bg-destructive/10 text-destructive border-destructive/20",
  },
  void: {
    label: "Void",
    className: "bg-muted text-muted-foreground border-muted-border",
  },
};

interface InvoiceStatusBadgeProps {
  status: InvoiceStatus | string;
  className?: string;
}

export function InvoiceStatusBadge({ status, className }: InvoiceStatusBadgeProps) {
  const config = statusConfig[status as InvoiceStatus] ?? { label: status, className: "bg-muted text-muted-foreground" };
  return (
    <Badge variant="outline" className={cn("text-[11px] font-medium px-2 py-0.5", config.className, className)}>
      {config.label}
    </Badge>
  );
}
