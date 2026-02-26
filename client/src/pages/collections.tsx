import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Invoice, Payment } from "@shared/schema";
import { Search, Filter, Download, Upload } from "lucide-react";

type CollectionFilter = "all" | "scheduled" | "outstanding" | "awaiting" | "failed" | "paid";

const FILTER_TABS: { label: string; value: CollectionFilter }[] = [
  { label: "All", value: "all" },
  { label: "Scheduled", value: "scheduled" },
  { label: "Outstanding", value: "outstanding" },
  { label: "Awaiting verification", value: "awaiting" },
  { label: "Failed", value: "failed" },
  { label: "Paid", value: "paid" },
];

export default function Collections() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<CollectionFilter>("all");
  const { data: invoices, isLoading } = useQuery<Invoice[]>({ queryKey: ["/api/invoices"] });
  const { data: payments } = useQuery<Payment[]>({ queryKey: ["/api/payments"] });

  const collectionItems = (invoices ?? []).map((inv) => {
    const invPayments = (payments ?? []).filter((p) => p.invoiceId === inv.id);
    const paidCount = invPayments.length;
    const totalExpected = 4;
    return {
      id: inv.id,
      client: inv.clientName,
      invoiceId: inv.id,
      status: inv.status,
      billedOn: inv.createdAt,
      estPayout: inv.status === "paid" ? inv.createdAt : null,
      paymentMethod: paidCount > 0 ? "VISA ···· 4242" : null,
      progress: paidCount,
      progressTotal: totalExpected,
      amount: inv.amount,
    };
  });

  const statusCounts = {
    all: collectionItems.length,
    scheduled: 0,
    outstanding: collectionItems.filter((c) => c.status === "unpaid").length,
    awaiting: 0,
    failed: 0,
    paid: collectionItems.filter((c) => c.status === "paid").length,
  };

  const filtered = collectionItems.filter((c) => {
    const matchSearch = !search || c.client.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" ||
      (filter === "outstanding" && (c.status === "unpaid" || c.status === "overdue")) ||
      (filter === "paid" && c.status === "paid");
    return matchSearch && matchFilter;
  });

  const totalAmount = filtered.reduce((s, c) => s + c.amount, 0);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-border">
        <h1 className="text-xl font-semibold tracking-tight" data-testid="text-collections-title">Collections</h1>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5" data-testid="button-export-collections">
            <Download className="w-3.5 h-3.5" />
            Export
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5" data-testid="button-import-collections">
            <Upload className="w-3.5 h-3.5" />
            Import
          </Button>
        </div>
      </div>

      <div className="px-6 py-4 border-b border-border">
        <div className="flex items-center gap-6 mb-4">
          <div className="border border-border rounded-md px-4 py-2">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Next payout</p>
            <p className="text-lg font-semibold" data-testid="text-next-payout">$0.00</p>
            <p className="text-[11px] text-muted-foreground">Est. payout Feb 26, 2026</p>
          </div>
          <div className="border border-border rounded-md px-4 py-2">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Paying soon</p>
            <p className="text-lg font-semibold">$0.00</p>
            <p className="text-[11px] text-muted-foreground">Est. payout Feb 27, 2026</p>
          </div>
          <div className="border border-border rounded-md px-4 py-2">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Processing</p>
            <p className="text-lg font-semibold">$0.00</p>
            <p className="text-[11px] text-muted-foreground">Est. payout from Mar 2, 2026</p>
          </div>
        </div>
      </div>

      <div className="border-b border-border">
        <div className="px-6 pt-3">
          <div className="flex items-center gap-1">
            {FILTER_TABS.map((f) => (
              <button
                key={f.value}
                onClick={() => setFilter(f.value)}
                className={`px-3 py-2 text-sm font-medium transition-colors relative ${
                  filter === f.value ? "text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
                data-testid={`filter-collection-${f.value}`}
              >
                {f.label} {statusCounts[f.value] > 0 ? statusCounts[f.value] : ""}
                {filter === f.value && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-t" />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 px-6 py-3 border-b border-border">
        <p className="text-sm text-muted-foreground">Manage payments for issued invoices</p>
      </div>

      <div className="flex items-center gap-3 px-6 py-3 border-b border-border">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 w-48 h-9"
            data-testid="input-search-collections"
          />
        </div>
        <Button variant="outline" size="sm" className="gap-1.5 text-muted-foreground">
          <Filter className="w-3.5 h-3.5" />
          Filters
        </Button>
        <span className="text-sm text-muted-foreground" data-testid="text-collection-count">
          {filtered.length} results · {formatCurrency(totalAmount)}
        </span>
      </div>

      <div className="flex-1 overflow-auto">
        {isLoading ? (
          <div className="divide-y divide-border">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="grid grid-cols-[1fr_120px_90px_90px_90px_120px_150px_90px_auto] items-center gap-3 px-6 py-3.5">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-5 w-16" />
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </div>
        ) : (
          <div>
            <div className="grid grid-cols-[1fr_120px_100px_100px_100px_120px_150px_90px_auto] items-center gap-3 px-6 py-2.5 border-b border-border bg-muted/30">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Client</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Invoice</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Billed on</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Est. Payout</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Payment Method</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Payment Progress</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider text-right">Amount</p>
              <div className="w-6" />
            </div>
            <div className="divide-y divide-border">
              {filtered.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-[1fr_120px_100px_100px_100px_120px_150px_90px_auto] items-center gap-3 px-6 py-3 hover:bg-muted/20 transition-colors"
                  data-testid={`row-collection-${item.id}`}
                >
                  <p className="text-sm truncate">{item.client}</p>
                  <div>
                    <p className="text-sm text-primary font-medium">#{item.invoiceId}</p>
                  </div>
                  <Badge
                    variant="outline"
                    className={`text-[10px] rounded-full w-fit ${
                      item.status === "paid"
                        ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800"
                        : item.status === "overdue"
                        ? "bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800"
                        : "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800"
                    }`}
                  >
                    {item.status === "paid" ? "Paid" : item.status === "overdue" ? "Overdue" : "Outstanding"}
                  </Badge>
                  <p className="text-xs text-muted-foreground">{formatDate(item.billedOn)}</p>
                  <p className="text-xs text-muted-foreground">{item.estPayout ? formatDate(item.estPayout) : "—"}</p>
                  <p className="text-xs text-muted-foreground">{item.paymentMethod || "—"}</p>
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                        <div
                          className={`h-full rounded-full ${item.status === "paid" ? "bg-emerald-500" : "bg-amber-400"}`}
                          style={{ width: `${item.status === "paid" ? 100 : 0}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                        {item.status === "paid" ? "Paid out" : "Payment requested"}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm font-medium text-right">{formatCurrency(item.amount)}</p>
                  <Button variant="ghost" size="icon" className="shrink-0" aria-label="More actions">
                    <span className="text-muted-foreground">⋮</span>
                  </Button>
                </div>
              ))}
              {filtered.length === 0 && (
                <div className="py-20 text-center">
                  <p className="text-sm text-muted-foreground">No collections found</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
