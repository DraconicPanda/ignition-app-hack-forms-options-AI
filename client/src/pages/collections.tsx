import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Invoice, Payment } from "@shared/schema";
import { Search, Filter, Download, Upload, MoreHorizontal, CreditCard, Banknote, DollarSign } from "lucide-react";

type CollectionFilter = "all" | "scheduled" | "outstanding" | "awaiting" | "failed" | "paid";

const FILTER_TABS: { label: string; value: CollectionFilter }[] = [
  { label: "All", value: "all" },
  { label: "Scheduled", value: "scheduled" },
  { label: "Outstanding", value: "outstanding" },
  { label: "Awaiting verification", value: "awaiting" },
  { label: "Failed", value: "failed" },
  { label: "Paid", value: "paid" },
];

function getPaymentMethodLabel(method: string | null): string {
  if (!method) return "\u2014";
  const map: Record<string, string> = {
    credit_card: "VISA \u00B7\u00B7\u00B7\u00B7 4242",
    bank_transfer: "Bank transfer",
    check: "Check",
    cash: "Cash",
    other: "Other",
  };
  return map[method] ?? method;
}

export default function Collections() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<CollectionFilter>("all");
  const { data: invoices, isLoading } = useQuery<Invoice[]>({ queryKey: ["/api/invoices"] });
  const { data: payments } = useQuery<Payment[]>({ queryKey: ["/api/payments"] });

  const collectionItems = (invoices ?? []).map((inv) => {
    const invPayments = (payments ?? []).filter((p) => p.invoiceId === inv.id);
    const paidAmount = invPayments.reduce((sum, p) => sum + p.amount, 0);
    const progressPercent = inv.amount > 0 ? Math.min(100, Math.round((paidAmount / inv.amount) * 100)) : 0;
    const method = invPayments.length > 0 ? invPayments[0].method : null;

    let collectionStatus: string;
    if (inv.status === "paid") collectionStatus = "paid";
    else if (inv.status === "overdue") collectionStatus = "outstanding";
    else if (inv.status === "void") collectionStatus = "failed";
    else collectionStatus = "scheduled";

    return {
      id: inv.id,
      client: inv.clientName,
      invoiceNumber: `INV-${inv.id.slice(0, 6).toUpperCase()}`,
      status: collectionStatus,
      rawStatus: inv.status,
      billedOn: inv.createdAt,
      estPayout: inv.status === "paid" ? inv.paidAt : null,
      paymentMethod: method,
      progressPercent,
      paidAmount,
      amount: inv.amount,
    };
  });

  const statusCounts: Record<CollectionFilter, number> = {
    all: collectionItems.length,
    scheduled: collectionItems.filter((c) => c.status === "scheduled").length,
    outstanding: collectionItems.filter((c) => c.status === "outstanding").length,
    awaiting: 0,
    failed: collectionItems.filter((c) => c.status === "failed").length,
    paid: collectionItems.filter((c) => c.status === "paid").length,
  };

  const filtered = collectionItems.filter((c) => {
    const matchSearch = !search || c.client.toLowerCase().includes(search.toLowerCase()) || c.invoiceNumber.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || c.status === filter;
    return matchSearch && matchFilter;
  });

  const totalAmount = filtered.reduce((s, c) => s + c.amount, 0);
  const paidItems = collectionItems.filter((c) => c.status === "paid");
  const scheduledItems = collectionItems.filter((c) => c.status === "scheduled");
  const outstandingItems = collectionItems.filter((c) => c.status === "outstanding");

  const nextPayoutAmount = paidItems.reduce((s, c) => s + c.amount, 0);
  const payingSoonAmount = scheduledItems.reduce((s, c) => s + c.amount, 0);
  const processingAmount = outstandingItems.reduce((s, c) => s + c.amount, 0);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-4 flex-wrap px-6 py-4 border-b border-border">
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
        <div className="flex items-stretch gap-4 flex-wrap">
          <Card className="flex-1 min-w-[180px] px-4 py-3">
            <div className="flex items-center gap-2 mb-1">
              <DollarSign className="w-4 h-4 text-emerald-500" />
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Next payout</p>
            </div>
            <p className="text-xl font-semibold" data-testid="text-next-payout">{formatCurrency(nextPayoutAmount)}</p>
            <p className="text-xs text-muted-foreground mt-1">Est. payout Feb 26, 2026</p>
          </Card>
          <Card className="flex-1 min-w-[180px] px-4 py-3">
            <div className="flex items-center gap-2 mb-1">
              <CreditCard className="w-4 h-4 text-blue-500" />
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Paying soon</p>
            </div>
            <p className="text-xl font-semibold" data-testid="text-paying-soon">{formatCurrency(payingSoonAmount)}</p>
            <p className="text-xs text-muted-foreground mt-1">Est. payout Feb 27, 2026</p>
          </Card>
          <Card className="flex-1 min-w-[180px] px-4 py-3">
            <div className="flex items-center gap-2 mb-1">
              <Banknote className="w-4 h-4 text-amber-500" />
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Processing</p>
            </div>
            <p className="text-xl font-semibold" data-testid="text-processing">{formatCurrency(processingAmount)}</p>
            <p className="text-xs text-muted-foreground mt-1">Est. payout from Mar 2, 2026</p>
          </Card>
        </div>
      </div>

      <div className="border-b border-border">
        <div className="px-6 pt-3">
          <div className="flex items-center gap-1 flex-wrap">
            {FILTER_TABS.map((f) => (
              <button
                key={f.value}
                onClick={() => setFilter(f.value)}
                className={`px-3 py-2 text-sm font-medium transition-colors relative ${
                  filter === f.value ? "text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
                data-testid={`filter-collection-${f.value}`}
              >
                {f.label}
                {statusCounts[f.value] > 0 && (
                  <span className={`ml-1.5 text-xs ${filter === f.value ? "text-primary" : "text-muted-foreground"}`}>
                    {statusCounts[f.value]}
                  </span>
                )}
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

      <div className="flex items-center gap-3 px-6 py-3 border-b border-border flex-wrap">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 w-48"
            data-testid="input-search-collections"
          />
        </div>
        <Button variant="outline" size="sm" className="gap-1.5 text-muted-foreground" data-testid="button-filters-collections">
          <Filter className="w-3.5 h-3.5" />
          Filters
        </Button>
        <span className="text-sm text-muted-foreground" data-testid="text-collection-count">
          {filtered.length} result{filtered.length !== 1 ? "s" : ""} · {formatCurrency(totalAmount)}
        </span>
      </div>

      <div className="flex-1 overflow-auto">
        {isLoading ? (
          <div className="divide-y divide-border">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="grid grid-cols-[1fr_100px_90px_90px_90px_110px_140px_90px_40px] items-center gap-3 px-6 py-3.5">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-5 w-16" />
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-4" />
              </div>
            ))}
          </div>
        ) : (
          <div>
            <div className="grid grid-cols-[1fr_100px_90px_90px_90px_110px_140px_90px_40px] items-center gap-3 px-6 py-2.5 border-b border-border bg-muted/30">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Client</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Invoice</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Billed on</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Est. Payout</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Payment Method</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Payment Progress</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider text-right">Amount</p>
              <div />
            </div>
            <div className="divide-y divide-border">
              {filtered.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-[1fr_100px_90px_90px_90px_110px_140px_90px_40px] items-center gap-3 px-6 py-3 hover-elevate transition-colors"
                  data-testid={`row-collection-${item.id}`}
                >
                  <p className="text-sm truncate" data-testid={`text-collection-client-${item.id}`}>{item.client}</p>
                  <p className="text-sm text-primary font-medium" data-testid={`text-collection-invoice-${item.id}`}>
                    {item.invoiceNumber}
                  </p>
                  <div>
                    <Badge
                      variant="outline"
                      className={`text-[10px] rounded-full w-fit ${
                        item.status === "paid"
                          ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800"
                          : item.status === "outstanding"
                          ? "bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800"
                          : item.status === "failed"
                          ? "bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 border-orange-200 dark:border-orange-800"
                          : "bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800"
                      }`}
                      data-testid={`badge-collection-status-${item.id}`}
                    >
                      {item.status === "paid" ? "Paid" : item.status === "outstanding" ? "Outstanding" : item.status === "failed" ? "Failed" : "Scheduled"}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{formatDate(item.billedOn)}</p>
                  <p className="text-xs text-muted-foreground">{item.estPayout ? formatDate(item.estPayout) : "\u2014"}</p>
                  <p className="text-xs text-muted-foreground truncate">{getPaymentMethodLabel(item.paymentMethod)}</p>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          item.progressPercent === 100
                            ? "bg-emerald-500"
                            : item.progressPercent > 0
                            ? "bg-blue-500"
                            : "bg-muted-foreground/20"
                        }`}
                        style={{ width: `${Math.max(item.progressPercent, 2)}%` }}
                        data-testid={`progress-collection-${item.id}`}
                      />
                    </div>
                    <span className="text-[10px] text-muted-foreground whitespace-nowrap min-w-[28px] text-right">
                      {item.progressPercent}%
                    </span>
                  </div>
                  <p className="text-sm font-medium text-right" data-testid={`text-collection-amount-${item.id}`}>
                    {formatCurrency(item.amount)}
                  </p>
                  <Button variant="ghost" size="icon" className="shrink-0" aria-label="More actions" data-testid={`button-more-collection-${item.id}`}>
                    <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
                  </Button>
                </div>
              ))}
              {filtered.length === 0 && (
                <div className="py-20 text-center" data-testid="text-no-collections">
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
