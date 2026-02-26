import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/status-badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Proposal } from "@shared/schema";
import {
  DollarSign,
  FileText,
  Send,
  CheckCircle,
  TrendingUp,
  ArrowRight,
  Plus,
  Clock,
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
    label: "Pending Value",
    value: formatCurrency(m.pending),
    sub: `${m.sent} proposals awaiting response`,
    icon: Clock,
    iconClass: "text-primary",
    bgClass: "bg-accent",
  },
  {
    label: "Acceptance Rate",
    value: `${m.acceptanceRate}%`,
    sub: `${m.accepted} accepted of ${m.accepted + m.declined} responded`,
    icon: TrendingUp,
    iconClass: "text-violet-600 dark:text-violet-400",
    bgClass: "bg-violet-50 dark:bg-violet-950/40",
  },
  {
    label: "Total Proposals",
    value: m.total.toString(),
    sub: `${m.draft} draft · ${m.sent} sent`,
    icon: FileText,
    iconClass: "text-muted-foreground",
    bgClass: "bg-muted",
  },
];

export default function Dashboard() {
  const { data: metrics, isLoading: metricsLoading } = useQuery<Metrics>({
    queryKey: ["/api/dashboard/metrics"],
  });

  const { data: proposals, isLoading: proposalsLoading } = useQuery<Proposal[]>({
    queryKey: ["/api/proposals"],
  });

  const recent = proposals?.slice(0, 5) ?? [];

  return (
    <div className="flex flex-col gap-8 p-6 max-w-5xl mx-auto w-full">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight" data-testid="text-dashboard-title">
            Dashboard
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Overview of your proposal activity
          </p>
        </div>
        <Link href="/proposals/new">
          <Button size="sm" data-testid="button-new-proposal-dashboard">
            <Plus className="w-4 h-4" />
            New Proposal
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metricsLoading
          ? Array.from({ length: 4 }).map((_, i) => (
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

      <div>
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
                    className="flex items-center justify-between px-5 py-4 gap-4 cursor-pointer hover-elevate"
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
                    <p className="text-xs text-muted-foreground shrink-0 hidden sm:block">
                      {formatDate(proposal.createdAt)}
                    </p>
                  </div>
                </Link>
              ))}
            </CardContent>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Drafts", count: metrics?.draft ?? 0, icon: FileText, color: "text-muted-foreground" },
          { label: "Awaiting Response", count: metrics?.sent ?? 0, icon: Send, color: "text-primary" },
          { label: "Closed Won", count: metrics?.accepted ?? 0, icon: CheckCircle, color: "text-emerald-600 dark:text-emerald-400" },
        ].map((item) => (
          <Card key={item.label} className="hover-elevate">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="p-2.5 rounded-md bg-muted">
                <item.icon className={`w-4 h-4 ${item.color}`} />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{item.label}</p>
                {metricsLoading ? (
                  <Skeleton className="h-6 w-8 mt-0.5" />
                ) : (
                  <p className="text-xl font-semibold leading-tight">{item.count}</p>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
