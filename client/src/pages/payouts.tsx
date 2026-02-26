import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/utils";
import type { Payment } from "@shared/schema";
import { Download, ExternalLink, Banknote, CheckCircle2 } from "lucide-react";

interface PayoutGroup {
  date: string;
  label: string;
  payments: Payment[];
  total: number;
}

export default function Payouts() {
  const { data: payments, isLoading } = useQuery<Payment[]>({ queryKey: ["/api/payments"] });

  const payoutGroups: PayoutGroup[] = [];
  if (payments) {
    const grouped = new Map<string, Payment[]>();
    for (const p of payments) {
      const dateKey = new Date(p.paidAt).toISOString().split("T")[0];
      if (!grouped.has(dateKey)) grouped.set(dateKey, []);
      grouped.get(dateKey)!.push(p);
    }
    for (const [dateKey, pays] of Array.from(grouped.entries()).sort((a, b) => b[0].localeCompare(a[0]))) {
      const date = new Date(dateKey);
      const label = date.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
      payoutGroups.push({
        date: dateKey,
        label,
        payments: pays,
        total: pays.reduce((s, p) => s + p.amount, 0),
      });
    }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-border">
        <h1 className="text-xl font-semibold tracking-tight" data-testid="text-payouts-title">Payouts</h1>
        <Button variant="outline" size="sm" className="gap-1.5" data-testid="button-export-payouts">
          <Download className="w-3.5 h-3.5" />
          Export
        </Button>
      </div>

      <div className="flex-1 overflow-auto">
        <div className="flex gap-6 p-6">
          <div className="flex-1 min-w-0 space-y-2">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-56" />
                        <Skeleton className="h-3 w-32" />
                      </div>
                      <Skeleton className="h-4 w-20" />
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : payoutGroups.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <Banknote className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
                  <p className="text-sm font-medium" data-testid="text-no-payouts">No payouts yet</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Payouts will appear here once payments are collected
                  </p>
                </CardContent>
              </Card>
            ) : (
              payoutGroups.map((group) => (
                <Card
                  key={group.date}
                  className="hover-elevate cursor-pointer"
                  data-testid={`row-payout-${group.date}`}
                >
                  <CardContent className="px-5 py-4">
                    <div className="flex items-center justify-between gap-4 flex-wrap">
                      <div className="flex items-center gap-3 flex-wrap">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium" data-testid={`text-payout-date-${group.date}`}>
                            Arrival date {group.label}
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {group.payments.length} payment{group.payments.length !== 1 ? "s" : ""}
                          </p>
                        </div>
                        <Badge
                          variant="outline"
                          className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800 no-default-hover-elevate no-default-active-elevate"
                          data-testid={`badge-payout-status-${group.date}`}
                        >
                          Complete
                        </Badge>
                      </div>
                      <p className="text-sm font-semibold" data-testid={`text-payout-total-${group.date}`}>
                        {formatCurrency(group.total)}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          <div className="w-72 shrink-0 hidden lg:block">
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Banknote className="w-5 h-5 text-muted-foreground" />
                  <h3 className="text-base font-semibold">Payouts</h3>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  When clients pay their invoices, the payments are batched together and sent to
                  your bank account once a day — this is called a payout.
                </p>
                <p className="text-sm text-muted-foreground leading-relaxed mt-3">
                  The timing of payouts depends on your payment processor and country. Most payouts
                  arrive within 2-3 business days.
                </p>
                <a
                  href="#"
                  className="inline-flex items-center gap-1 text-sm text-primary mt-4 hover:underline"
                  data-testid="link-learn-payouts"
                >
                  Learn about payouts
                  <ExternalLink className="w-3 h-3" />
                </a>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
