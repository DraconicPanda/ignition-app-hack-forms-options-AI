import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Invoice, Payment } from "@shared/schema";
import {
  Search,
  Filter,
  Download,
  Upload,
  MoreVertical,
  CreditCard,
  ExternalLink,
  HelpCircle,
  ChevronDown,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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
  if (!method) return "";
  const map: Record<string, string> = {
    credit_card: "VISA \u00B7\u00B7\u00B7\u00B7 4242",
    bank_transfer: "Bank transfer",
    check: "Check",
    cash: "Cash",
    other: "Other",
  };
  return map[method] ?? method;
}

function getPaymentMethodIcon(method: string | null): boolean {
  return method === "credit_card";
}

export default function Collections() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<CollectionFilter>("all");
  const { data: invoices, isLoading } = useQuery<Invoice[]>({ queryKey: ["/api/invoices"] });
  const { data: payments } = useQuery<Payment[]>({ queryKey: ["/api/payments"] });

  const collectionItems = (invoices ?? []).map((inv) => {
    const invPayments = (payments ?? []).filter((p) => p.invoiceId === inv.id);
    const paidAmount = invPayments.reduce((sum, p) => sum + p.amount, 0);
    const totalInstallments = 4;
    const paidInstallments = inv.amount > 0 ? Math.min(totalInstallments, Math.round((paidAmount / inv.amount) * totalInstallments)) : 0;
    const progressPercent = inv.amount > 0 ? Math.min(100, Math.round((paidAmount / inv.amount) * 100)) : 0;
    const method = invPayments.length > 0 ? invPayments[0].method : null;

    let collectionStatus: string;
    if (inv.status === "paid") collectionStatus = "paid";
    else if (inv.status === "overdue") collectionStatus = "outstanding";
    else if (inv.status === "void") collectionStatus = "failed";
    else collectionStatus = "scheduled";

    let progressLabel: string;
    if (collectionStatus === "paid") progressLabel = "Paid out";
    else if (paidInstallments > 0) progressLabel = "Partially paid";
    else progressLabel = "Payment requested";

    return {
      id: inv.id,
      client: inv.clientName,
      invoiceNumber: `#INV-${inv.id.slice(0, 3).toUpperCase()}`,
      invoiceRef: `inv_${inv.id.slice(0, 16)}`,
      status: collectionStatus,
      rawStatus: inv.status,
      billedOn: inv.createdAt,
      estPayout: inv.status === "paid" ? inv.paidAt : null,
      paymentMethod: method,
      progressPercent,
      paidInstallments,
      totalInstallments,
      progressLabel,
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
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-semibold tracking-tight" data-testid="text-collections-title">Collections</h1>
          <HelpCircle className="w-4 h-4 text-muted-foreground" />
        </div>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-1.5" data-testid="button-export-collections">
                <Download className="w-3.5 h-3.5" />
                Export
                <ChevronDown className="w-3 h-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>Export as CSV</DropdownMenuItem>
              <DropdownMenuItem>Export as PDF</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-1.5" data-testid="button-import-collections">
                <Upload className="w-3.5 h-3.5" />
                Import
                <ChevronDown className="w-3 h-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>Import from CSV</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="flex items-center gap-6 px-6 py-3 border-b border-border flex-wrap">
        <div className="flex flex-col">
          <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Next Payout</span>
          <span className="text-lg font-bold" data-testid="text-next-payout">{formatCurrency(nextPayoutAmount)}</span>
          <span className="text-[10px] text-muted-foreground">Est. payout Feb 26, 2026</span>
        </div>
        <div className="w-px h-10 bg-border" />
        <div className="flex flex-col">
          <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Paying Soon</span>
          <span className="text-lg font-bold" data-testid="text-paying-soon">{formatCurrency(payingSoonAmount)}</span>
          <span className="text-[10px] text-muted-foreground">Est. payout Feb 27, 2026</span>
        </div>
        <div className="w-px h-10 bg-border" />
        <div className="flex flex-col">
          <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Processing</span>
          <span className="text-lg font-bold" data-testid="text-processing">{formatCurrency(processingAmount)}</span>
          <span className="text-[10px] text-muted-foreground">Est. payout from Mar 2, 2026</span>
        </div>
      </div>

      <div className="border-b border-border">
        <div className="px-6 pt-1">
          <div className="flex items-center gap-0 flex-wrap">
            {FILTER_TABS.map((f) => (
              <button
                key={f.value}
                onClick={() => setFilter(f.value)}
                className={`px-3 py-2.5 text-sm font-medium transition-colors relative ${
                  filter === f.value ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
                data-testid={`filter-collection-${f.value}`}
              >
                {f.label}
                <span className={`ml-1 text-xs ${filter === f.value ? "text-foreground" : "text-muted-foreground"}`}>
                  {statusCounts[f.value]}
                </span>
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
        <Badge variant="secondary" className="gap-1 text-xs font-medium">
          BILLED
          <span className="text-primary">Anytime</span>
          <ChevronDown className="w-3 h-3" />
        </Badge>
        <Button variant="outline" size="sm" className="gap-1.5 text-muted-foreground" data-testid="button-filters-collections">
          <Filter className="w-3.5 h-3.5" />
          Filters
        </Button>
        <button className="text-sm text-muted-foreground hover:text-foreground transition-colors">Clear all</button>
        <span className="text-sm text-muted-foreground ml-auto" data-testid="text-collection-count">
          {filtered.length} result{filtered.length !== 1 ? "s" : ""} {"\u00B7"} {formatCurrency(totalAmount)}
        </span>
      </div>

      <div className="flex-1 overflow-auto">
        {isLoading ? (
          <div className="divide-y divide-border">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4 px-6 py-3.5">
                <Skeleton className="h-4 w-4 shrink-0" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-5 w-20" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-20" />
              </div>
            ))}
          </div>
        ) : (
          <div>
            <div className="grid grid-cols-[minmax(140px,1.2fr)_minmax(120px,1fr)_90px_100px_90px_minmax(100px,1fr)_minmax(140px,1.2fr)_90px_36px] items-center gap-3 px-6 py-2.5 border-b border-border bg-muted/30">
              <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Client</p>
              <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Invoice</p>
              <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Status</p>
              <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Billed on</p>
              <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Est. Payout</p>
              <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Payment Method</p>
              <div className="flex items-center gap-1">
                <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Payment Progress</p>
                <HelpCircle className="w-3 h-3 text-muted-foreground" />
              </div>
              <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider text-right">Amount</p>
              <div />
            </div>
            <div className="divide-y divide-border">
              {filtered.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-[minmax(140px,1.2fr)_minmax(120px,1fr)_90px_100px_90px_minmax(100px,1fr)_minmax(140px,1.2fr)_90px_36px] items-center gap-3 px-6 py-3 hover-elevate transition-colors"
                  data-testid={`row-collection-${item.id}`}
                >
                  <p className="text-sm truncate" data-testid={`text-collection-client-${item.id}`}>{item.client}</p>
                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="text-sm text-primary font-medium truncate" data-testid={`text-collection-invoice-${item.id}`}>
                        {item.invoiceNumber}
                      </span>
                      <ExternalLink className="w-3 h-3 text-primary shrink-0" />
                    </div>
                    <span className="text-[10px] text-muted-foreground truncate">{item.invoiceRef}</span>
                  </div>
                  <div>
                    <Badge
                      variant="outline"
                      className={`text-[10px] rounded-full w-fit no-default-hover-elevate no-default-active-elevate ${
                        item.status === "paid"
                          ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800"
                          : item.status === "outstanding"
                          ? "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800"
                          : item.status === "failed"
                          ? "bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800"
                          : "bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800"
                      }`}
                      data-testid={`badge-collection-status-${item.id}`}
                    >
                      {item.status === "paid" ? "Paid" : item.status === "outstanding" ? "Outstanding" : item.status === "failed" ? "Failed" : "Scheduled"}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{formatDate(item.billedOn)}</p>
                  <p className="text-xs text-muted-foreground">{item.estPayout ? formatDate(item.estPayout) : ""}</p>
                  <div className="flex items-center gap-1.5">
                    {getPaymentMethodIcon(item.paymentMethod) && (
                      <CreditCard className="w-4 h-4 text-muted-foreground shrink-0" />
                    )}
                    <span className="text-xs text-muted-foreground truncate">{getPaymentMethodLabel(item.paymentMethod)}</span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] text-muted-foreground whitespace-nowrap">{item.progressLabel}</span>
                      <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                        {item.paidInstallments}/{item.totalInstallments}
                      </span>
                    </div>
                    <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          item.progressPercent === 100
                            ? "bg-emerald-500"
                            : item.progressPercent > 0
                            ? "bg-emerald-400"
                            : "bg-amber-400"
                        }`}
                        style={{ width: `${Math.max(item.progressPercent, 3)}%` }}
                        data-testid={`progress-collection-${item.id}`}
                      />
                    </div>
                  </div>
                  <p className="text-sm font-medium text-right" data-testid={`text-collection-amount-${item.id}`}>
                    {formatCurrency(item.amount)}
                  </p>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="shrink-0" aria-label="More actions" data-testid={`button-more-collection-${item.id}`}>
                        <MoreVertical className="w-4 h-4 text-muted-foreground" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>View details</DropdownMenuItem>
                      <DropdownMenuItem>Send reminder</DropdownMenuItem>
                      <DropdownMenuItem>Mark as paid</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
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
