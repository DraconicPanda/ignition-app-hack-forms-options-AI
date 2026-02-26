import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Payment } from "@shared/schema";
import { Search, Banknote, CreditCard, ArrowDownRight } from "lucide-react";

const methodLabels: Record<string, string> = {
  bank_transfer: "Bank Transfer",
  credit_card: "Credit Card",
  check: "Check",
  cash: "Cash",
  other: "Other",
};

export default function Payments() {
  const [search, setSearch] = useState("");
  const { data: payments, isLoading } = useQuery<Payment[]>({ queryKey: ["/api/payments"] });

  const filtered = (payments ?? []).filter((p) => {
    if (!search) return true;
    return p.clientName.toLowerCase().includes(search.toLowerCase()) || p.reference.toLowerCase().includes(search.toLowerCase()) || p.method.toLowerCase().includes(search.toLowerCase());
  });

  const totalCollected = (payments ?? []).reduce((s, p) => s + p.amount, 0);

  return (
    <div className="flex flex-col gap-6 p-6 max-w-5xl mx-auto w-full">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight" data-testid="text-payments-title">Payments</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {isLoading ? "Loading..." : `${payments?.length ?? 0} payments · ${formatCurrency(totalCollected)} collected`}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="hover-elevate">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-2.5 rounded-md bg-emerald-50 dark:bg-emerald-950/40">
              <ArrowDownRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total Collected</p>
              {isLoading ? <Skeleton className="h-6 w-20 mt-0.5" /> : <p className="text-xl font-semibold leading-tight" data-testid="text-total-collected">{formatCurrency(totalCollected)}</p>}
            </div>
          </CardContent>
        </Card>
        <Card className="hover-elevate">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-2.5 rounded-md bg-muted">
              <CreditCard className="w-4 h-4 text-muted-foreground" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Transactions</p>
              {isLoading ? <Skeleton className="h-6 w-8 mt-0.5" /> : <p className="text-xl font-semibold leading-tight">{payments?.length ?? 0}</p>}
            </div>
          </CardContent>
        </Card>
        <Card className="hover-elevate">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-2.5 rounded-md bg-accent">
              <Banknote className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Average Payment</p>
              {isLoading ? <Skeleton className="h-6 w-16 mt-0.5" /> : <p className="text-xl font-semibold leading-tight">{payments && payments.length > 0 ? formatCurrency(Math.round(totalCollected / payments.length)) : "$0"}</p>}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        <Input placeholder="Search payments..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 max-w-md" data-testid="input-search-payments" />
      </div>

      <Card>
        {isLoading ? (
          <CardContent className="p-0 divide-y divide-border">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4 px-5 py-4">
                <div className="flex-1 min-w-0"><Skeleton className="h-4 w-36 mb-1.5" /><Skeleton className="h-3 w-28" /></div>
                <Skeleton className="h-5 w-24 shrink-0" /><Skeleton className="h-4 w-20 shrink-0" /><Skeleton className="h-4 w-24 shrink-0 hidden sm:block" />
              </div>
            ))}
          </CardContent>
        ) : filtered.length === 0 ? (
          <CardContent className="py-20 text-center">
            <div className="flex flex-col items-center gap-3">
              <div className="p-3 rounded-full bg-muted"><Banknote className="w-5 h-5 text-muted-foreground" /></div>
              <p className="text-sm font-medium">{search ? "No payments match your search" : "No payments recorded yet"}</p>
              <p className="text-xs text-muted-foreground">{search ? "Try a different search term" : "Payments will appear here when you record them from invoices"}</p>
            </div>
          </CardContent>
        ) : (
          <>
            <div className="hidden sm:flex items-center gap-4 px-5 py-2.5 border-b border-border bg-muted/40">
              <p className="flex-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">Client</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide w-28">Method</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide w-24 text-right">Amount</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide w-32">Date</p>
            </div>
            <CardContent className="p-0 divide-y divide-border">
              {filtered.map((payment) => (
                <div key={payment.id} className="flex items-center gap-4 px-5 py-4 hover-elevate" data-testid={`row-payment-${payment.id}`}>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{payment.clientName}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{payment.reference || `Invoice: ${payment.invoiceId.slice(0, 8)}...`}</p>
                  </div>
                  <div className="shrink-0 w-28">
                    <Badge variant="outline" className="text-[11px] font-medium px-2 py-0.5 bg-muted text-muted-foreground border-muted-border">
                      {methodLabels[payment.method] ?? payment.method}
                    </Badge>
                  </div>
                  <p className="text-sm font-medium shrink-0 w-24 text-right text-emerald-700 dark:text-emerald-400">
                    +{formatCurrency(payment.amount)}
                  </p>
                  <p className="text-xs text-muted-foreground shrink-0 w-32 hidden sm:block">{formatDate(payment.paidAt)}</p>
                </div>
              ))}
            </CardContent>
          </>
        )}
      </Card>
    </div>
  );
}
