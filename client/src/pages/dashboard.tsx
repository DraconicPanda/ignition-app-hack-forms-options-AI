import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/status-badge";
import { InvoiceStatusBadge } from "@/components/invoice-status-badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Proposal, Invoice } from "@shared/schema";
import {
  DollarSign,
  FileText,
  Send,
  CheckCircle,
  TrendingUp,
  ArrowRight,
  Plus,
  Clock,
  Users,
  Receipt,
  AlertTriangle,
  ArrowDownRight,
} from "lucide-react";

interface Metrics {
  total: number;
  sent: number;
  accepted: number;
  declined: number;
  draft: number;
  revenue: number;
  pending: number;
  acceptanceRate: number;
  totalInvoices: number;
  unpaidInvoices: number;
  overdueInvoices: number;
  outstandingAmount: number;
  collectedAmount: number;
  totalClients: number;
  activeClients: number;
  mrr: number;
}

const metricCards = (m: Metrics) => [
  {
    label: "Total Revenue",
    value: formatCurrency(m.revenue),
    sub: "from accepted proposals",
    icon: DollarSign,
    iconClass: "text-emerald-600 dark:text-emerald-400",
    bgClass: "bg-emerald-50 dark:bg-emerald-950/40",
  },
  {
    label: "Collected",
    value: formatCurrency(m.collectedAmount),
    sub: "total payments received",
    icon: ArrowDownRight,
    iconClass: "text-emerald-600 dark:text-emerald-400",
    bgClass: "bg-emerald-50 dark:bg-emerald-950/40",
  },
  {
    label: "Outstanding",
    value: formatCurrency(m.outstandingAmount),
    sub: `${m.unpaidInvoices} unpaid invoice${m.unpaidInvoices !== 1 ? "s" : ""}${m.overdueInvoices > 0 ? ` · ${m.overdueInvoices} overdue` : ""}`,
    icon: m.overdueInvoices > 0 ? AlertTriangle : Clock,
    iconClass: m.overdueInvoices > 0 ? "text-destructive" : "text-amber-600 dark:text-amber-400",
    bgClass: m.overdueInvoices > 0 ? "bg-destructive/10" : "bg-amber-50 dark:bg-amber-950/40",
  },
  {
    label: "Estimated MRR",
    value: formatCurrency(m.mrr),
    sub: "from accepted proposals",
    icon: TrendingUp,
    iconClass: "text-blue-600 dark:text-blue-400",
    bgClass: "bg-blue-50 dark:bg-blue-950/40",
  },
  {
    label: "Acceptance Rate",
    value: `${m.acceptanceRate}%`,
    sub: `${m.accepted} of ${m.accepted + m.declined} responded`,
    icon: TrendingUp,
    iconClass: "text-violet-600 dark:text-violet-400",
    bgClass: "bg-violet-50 dark:bg-violet-950/40",
  },
];

export default function Dashboard() {
  const { data: metrics, isLoading: metricsLoading } = useQuery<Metrics>({
    queryKey: ["/api/dashboard/metrics"],
  });

  const { data: proposals, isLoading: proposalsLoading } = useQuery<Proposal[]>({
    queryKey: ["/api/proposals"],
  });

  const { data: invoicesData, isLoading: invoicesLoading } = useQuery<Invoice[]>({
    queryKey: ["/api/invoices"],
  });

  const recent = proposals?.slice(0, 5) ?? [];
  const recentInvoices = (invoicesData ?? []).filter((i) => i.status === "unpaid" || i.status === "overdue").slice(0, 3);

  return (
    <div className="flex flex-col gap-8 p-6 max-w-5xl mx-auto w-full">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight" data-testid="text-dashboard-title">
            Dashboard
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Overview of your business activity
          </p>
        </div>
        <Link href="/proposals/new">
          <Button size="sm" data-testid="button-new-proposal-dashboard">
            <Plus className="w-4 h-4" />
            New Proposal
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {metricsLoading
          ? Array.from({ length: 5 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="p-5">
                  <Skeleton className="h-4 w-24 mb-3" />
                  <Skeleton className="h-7 w-20 mb-1.5" />
                  <Skeleton className="h-3 w-32" />
                </CardContent>
              </Card>
            ))
          : metrics &&
            metricCards(metrics).map((card) => (
              <Card key={card.label} className="hover-elevate">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      {card.label}
                    </p>
                    <div className={`p-1.5 rounded-md ${card.bgClass}`}>
                      <card.icon className={`w-3.5 h-3.5 ${card.iconClass}`} />
                    </div>
                  </div>
                  <p className="text-2xl font-semibold tracking-tight" data-testid={`metric-${card.label.toLowerCase().replace(/\s+/g, "-")}`}>
                    {card.value}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">{card.sub}</p>
                </CardContent>
              </Card>
            ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {[
          { label: "Clients", count: metrics?.totalClients ?? 0, sub: `${metrics?.activeClients ?? 0} active`, icon: Users, color: "text-primary", link: "/clients" },
          { label: "Proposals", count: metrics?.total ?? 0, sub: `${metrics?.draft ?? 0} draft · ${metrics?.sent ?? 0} sent`, icon: FileText, color: "text-muted-foreground", link: "/proposals" },
          { label: "Invoices", count: metrics?.totalInvoices ?? 0, sub: `${metrics?.unpaidInvoices ?? 0} unpaid`, icon: Receipt, color: "text-amber-600 dark:text-amber-400", link: "/invoices" },
          { label: "Awaiting", count: metrics?.sent ?? 0, sub: formatCurrency(metrics?.pending ?? 0), icon: Send, color: "text-primary", link: "/proposals" },
          { label: "Won", count: metrics?.accepted ?? 0, sub: formatCurrency(metrics?.revenue ?? 0), icon: CheckCircle, color: "text-emerald-600 dark:text-emerald-400", link: "/proposals" },
        ].map((item) => (
          <Link key={item.label} href={item.link}>
            <Card className="hover-elevate cursor-pointer">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="p-2 rounded-md bg-muted">
                  <item.icon className={`w-4 h-4 ${item.color}`} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                  {metricsLoading ? (
                    <Skeleton className="h-5 w-8 mt-0.5" />
                  ) : (
                    <p className="text-lg font-semibold leading-tight">{item.count}</p>
                  )}
                  <p className="text-[11px] text-muted-foreground truncate">{item.sub}</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4 gap-4">
            <h2 className="text-base font-semibold tracking-tight">Recent Proposals</h2>
            <Link href="/proposals">
              <Button variant="ghost" size="sm" className="text-muted-foreground gap-1.5" data-testid="link-view-all-proposals">
                View all
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>

          <Card>
            {proposalsLoading ? (
              <CardContent className="p-0 divide-y divide-border">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-center justify-between px-5 py-4 gap-4">
                    <div className="flex-1 min-w-0">
                      <Skeleton className="h-4 w-48 mb-1.5" />
                      <Skeleton className="h-3 w-32" />
                    </div>
                    <Skeleton className="h-5 w-16" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                ))}
              </CardContent>
            ) : recent.length === 0 ? (
              <CardContent className="py-16 text-center">
                <div className="flex flex-col items-center gap-3">
                  <div className="p-3 rounded-full bg-muted">
                    <FileText className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <p className="text-sm font-medium">No proposals yet</p>
                  <p className="text-xs text-muted-foreground">Create your first proposal to get started</p>
                  <Link href="/proposals/new">
                    <Button size="sm" className="mt-1" data-testid="button-create-first-proposal">
                      <Plus className="w-4 h-4" />
                      Create Proposal
                    </Button>
                  </Link>
                </div>
              </CardContent>
            ) : (
              <CardContent className="p-0 divide-y divide-border">
                {recent.map((proposal) => (
                  <Link key={proposal.id} href={`/proposals/${proposal.id}/edit`}>
                    <div
                      className="flex items-center justify-between px-5 py-3.5 gap-4 cursor-pointer hover-elevate"
                      data-testid={`row-proposal-${proposal.id}`}
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{proposal.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{proposal.clientName}</p>
                      </div>
                      <StatusBadge status={proposal.status} />
                      <p className="text-sm font-medium text-right shrink-0">
                        {formatCurrency(proposal.total)}
                      </p>
                    </div>
                  </Link>
                ))}
              </CardContent>
            )}
          </Card>
        </div>

        <div>
          <div className="flex items-center justify-between mb-4 gap-4">
            <h2 className="text-base font-semibold tracking-tight">Outstanding Invoices</h2>
            <Link href="/invoices">
              <Button variant="ghost" size="sm" className="text-muted-foreground gap-1.5" data-testid="link-view-all-invoices">
                View all
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>

          <Card>
            {invoicesLoading ? (
              <CardContent className="p-0 divide-y divide-border">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="px-5 py-4">
                    <Skeleton className="h-4 w-32 mb-1.5" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                ))}
              </CardContent>
            ) : recentInvoices.length === 0 ? (
              <CardContent className="py-12 text-center">
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 rounded-full bg-muted">
                    <Receipt className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <p className="text-sm font-medium">All caught up!</p>
                  <p className="text-xs text-muted-foreground">No outstanding invoices</p>
                </div>
              </CardContent>
            ) : (
              <CardContent className="p-0 divide-y divide-border">
                {recentInvoices.map((inv) => (
                  <Link key={inv.id} href="/invoices">
                    <div className="flex items-center justify-between px-5 py-3.5 gap-3 cursor-pointer hover-elevate" data-testid={`row-invoice-dash-${inv.id}`}>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{inv.clientName}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">Due {inv.dueDate}</p>
                      </div>
                      <InvoiceStatusBadge status={inv.status} />
                      <p className="text-sm font-medium shrink-0">{formatCurrency(inv.amount)}</p>
                    </div>
                  </Link>
                ))}
              </CardContent>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
