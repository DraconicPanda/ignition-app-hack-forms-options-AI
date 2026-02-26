import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Invoice } from "@shared/schema";
import { Search, Filter, Trash2 } from "lucide-react";

export default function Billing() {
  const [search, setSearch] = useState("");
  const { data: invoices, isLoading } = useQuery<Invoice[]>({ queryKey: ["/api/invoices"] });

  const billingItems = (invoices ?? []).map((inv) => ({
    id: inv.id,
    client: inv.clientName,
    serviceName: inv.notes || "Service",
    billOnDate: inv.dueDate,
    priceType: "Fixed" as string,
    amount: inv.amount,
    status: inv.status,
  }));

  const filtered = billingItems.filter(
    (b) => !search || b.client.toLowerCase().includes(search.toLowerCase()) || b.serviceName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-border">
        <div>
          <h1 className="text-xl font-semibold tracking-tight" data-testid="text-billing-title">Billing</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage services that need to be billed manually. For services billed automatically, see your client's billing schedule.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white" data-testid="button-invoice-now">
            Invoice now
          </Button>
          <Button variant="outline" size="sm" data-testid="button-schedule-invoice">
            Schedule invoice
          </Button>
          <Button variant="outline" size="sm" className="text-muted-foreground" data-testid="button-delete-billing">
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-3 px-6 py-3 border-b border-border">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 w-48 h-9"
            data-testid="input-search-billing"
          />
        </div>
        <Button variant="outline" size="sm" className="gap-1.5 text-muted-foreground">
          <Filter className="w-3.5 h-3.5" />
          Filters
        </Button>
        <span className="text-sm text-muted-foreground" data-testid="text-billing-count">
          {filtered.length} results
        </span>
      </div>

      <div className="flex-1 overflow-auto">
        {isLoading ? (
          <div className="divide-y divide-border">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="grid grid-cols-[1fr_1.5fr_120px_100px_100px_auto] items-center gap-4 px-6 py-3.5">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-4" />
              </div>
            ))}
          </div>
        ) : (
          <div>
            <div className="grid grid-cols-[1fr_1.5fr_120px_100px_100px_auto] items-center gap-4 px-6 py-2.5 border-b border-border bg-muted/30">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Client</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Service Name</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Bill on Date</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Price Type</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider text-right">Amount</p>
              <div className="w-6" />
            </div>
            <div className="divide-y divide-border">
              {filtered.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-[1fr_1.5fr_120px_100px_100px_auto] items-center gap-4 px-6 py-3 hover:bg-muted/20 transition-colors"
                  data-testid={`row-billing-${item.id}`}
                >
                  <p className="text-sm truncate">{item.client}</p>
                  <p className="text-sm text-muted-foreground truncate">{item.serviceName}</p>
                  <div>
                    <Badge
                      variant="outline"
                      className={`text-[10px] rounded-full ${
                        item.status === "overdue"
                          ? "bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {item.status === "overdue" ? "OVERDUE" : item.status.toUpperCase()}
                    </Badge>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{item.billOnDate}</p>
                  </div>
                  <p className="text-sm text-muted-foreground">{item.priceType}</p>
                  <p className="text-sm font-medium text-right">{formatCurrency(item.amount)}</p>
                  <Button variant="ghost" size="icon" className="shrink-0" aria-label="More actions">
                    <span className="text-muted-foreground">⋮</span>
                  </Button>
                </div>
              ))}
              {filtered.length === 0 && (
                <div className="py-20 text-center">
                  <p className="text-sm text-muted-foreground">No billing items found</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
