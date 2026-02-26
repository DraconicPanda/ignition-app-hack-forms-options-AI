import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Invoice } from "@shared/schema";
import { Search, Filter, Trash2, MoreVertical } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface BillingItem {
  id: string;
  client: string;
  serviceName: string;
  billOnDate: string;
  priceType: string;
  amount: number;
  status: string;
}

export default function Billing() {
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const { data: invoices, isLoading } = useQuery<Invoice[]>({ queryKey: ["/api/invoices"] });

  const billingItems: BillingItem[] = (invoices ?? []).map((inv) => ({
    id: inv.id,
    client: inv.clientName,
    serviceName: inv.notes || "Service",
    billOnDate: inv.dueDate,
    priceType: "Fixed",
    amount: inv.amount,
    status: inv.status,
  }));

  const filtered = billingItems.filter(
    (b) =>
      !search ||
      b.client.toLowerCase().includes(search.toLowerCase()) ||
      b.serviceName.toLowerCase().includes(search.toLowerCase())
  );

  const allSelected = filtered.length > 0 && filtered.every((b) => selectedIds.has(b.id));
  const someSelected = filtered.some((b) => selectedIds.has(b.id));

  function toggleAll() {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map((b) => b.id)));
    }
  }

  function toggleOne(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  const gridCols = "grid-cols-[36px_1fr_1.2fr_120px_100px_100px_36px]";

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-4 flex-wrap px-6 py-4 border-b border-border">
        <div>
          <h1 className="text-xl font-semibold tracking-tight" data-testid="text-billing-title">Billing</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage your upcoming invoices. Bill now, schedule, or adjust billing dates.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button size="sm" className="bg-emerald-600 text-white" data-testid="button-invoice-now">
            Invoice now
          </Button>
          <Button variant="outline" size="sm" data-testid="button-schedule-invoice">
            Schedule invoice
          </Button>
          <Button variant="outline" size="sm" data-testid="button-delete-billing">
            <Trash2 className="w-3.5 h-3.5 mr-1" />
            Delete
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-3 flex-wrap px-6 py-3 border-b border-border">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 w-48"
            data-testid="input-search-billing"
          />
        </div>
        <Button variant="outline" size="sm" className="gap-1.5" data-testid="button-filters-billing">
          <Filter className="w-3.5 h-3.5" />
          Filters
        </Button>
        <span className="text-sm text-muted-foreground" data-testid="text-billing-count">
          {filtered.length} result{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      <div className="flex-1 overflow-auto">
        {isLoading ? (
          <div className="divide-y divide-border">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className={`grid ${gridCols} items-center gap-4 px-6 py-3.5`}>
                <Skeleton className="h-4 w-4" />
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
            <div className={`grid ${gridCols} items-center gap-4 px-6 py-2.5 border-b border-border bg-muted/30`}>
              <Checkbox
                checked={allSelected}
                onCheckedChange={toggleAll}
                aria-label="Select all"
                data-testid="checkbox-select-all-billing"
                className={someSelected && !allSelected ? "data-[state=checked]:bg-primary" : ""}
              />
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
                  className={`grid ${gridCols} items-center gap-4 px-6 py-3 hover-elevate transition-colors cursor-default ${
                    selectedIds.has(item.id) ? "bg-muted/40" : ""
                  }`}
                  data-testid={`row-billing-${item.id}`}
                >
                  <Checkbox
                    checked={selectedIds.has(item.id)}
                    onCheckedChange={() => toggleOne(item.id)}
                    aria-label={`Select ${item.client}`}
                    data-testid={`checkbox-billing-${item.id}`}
                  />
                  <p className="text-sm truncate" data-testid={`text-billing-client-${item.id}`}>{item.client}</p>
                  <p className="text-sm text-muted-foreground truncate" data-testid={`text-billing-service-${item.id}`}>{item.serviceName}</p>
                  <p className="text-sm text-muted-foreground" data-testid={`text-billing-date-${item.id}`}>{formatDate(item.billOnDate)}</p>
                  <p className="text-sm text-muted-foreground" data-testid={`text-billing-type-${item.id}`}>{item.priceType}</p>
                  <p className="text-sm font-medium text-right" data-testid={`text-billing-amount-${item.id}`}>{formatCurrency(item.amount)}</p>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="shrink-0" aria-label="More actions" data-testid={`button-billing-more-${item.id}`}>
                        <MoreVertical className="w-4 h-4 text-muted-foreground" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem data-testid={`menu-invoice-now-${item.id}`}>Invoice now</DropdownMenuItem>
                      <DropdownMenuItem data-testid={`menu-schedule-${item.id}`}>Schedule invoice</DropdownMenuItem>
                      <DropdownMenuItem data-testid={`menu-adjust-date-${item.id}`}>Adjust billing date</DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive" data-testid={`menu-delete-${item.id}`}>Delete</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ))}
              {filtered.length === 0 && (
                <div className="py-20 text-center">
                  <p className="text-sm text-muted-foreground" data-testid="text-billing-empty">No billing items found</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
