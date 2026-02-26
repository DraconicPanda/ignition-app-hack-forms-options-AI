import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/utils";
import type { Proposal } from "@shared/schema";
import {
  Plus,
  Search,
  Settings,
  MoreVertical,
  Filter,
  Clock,
  LayoutGrid,
  List,
} from "lucide-react";

type DealStage = "new" | "qualifying" | "negotiating" | "closed";

interface Deal {
  id: string;
  clientName: string;
  value: number;
  stage: DealStage;
  ageMonths: number;
  proposalId?: string;
  status?: string;
}

const stageConfig: Record<DealStage, { label: string; color: string }> = {
  new: { label: "New", color: "text-foreground" },
  qualifying: { label: "Qualifying", color: "text-foreground" },
  negotiating: { label: "Negotiating", color: "text-foreground" },
  closed: { label: "Closed", color: "text-foreground" },
};

function mapProposalsToDeals(proposals: Proposal[]): Deal[] {
  return proposals.map((p) => {
    let stage: DealStage = "new";
    if (p.status === "accepted") stage = "closed";
    else if (p.status === "sent") stage = "negotiating";
    else if (p.status === "declined") stage = "closed";
    else if (p.status === "draft") stage = "new";

    const createdAt = new Date(p.createdAt);
    const now = new Date();
    const ageMonths = Math.max(1, Math.round((now.getTime() - createdAt.getTime()) / (30 * 86400000)));

    return {
      id: p.id,
      clientName: p.clientName,
      value: p.total,
      stage,
      ageMonths,
      proposalId: p.id,
      status: p.status,
    };
  });
}

function DealCard({ deal }: { deal: Deal }) {
  const isOverdue = deal.ageMonths >= 3;
  return (
    <Card className="p-4" data-testid={`card-deal-${deal.id}`}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium truncate">{deal.clientName}</p>
        <Button variant="ghost" size="icon" className="shrink-0" aria-label="Deal actions">
          <MoreVertical className="w-4 h-4" />
        </Button>
      </div>
      <div className="flex items-center gap-2 mt-1.5">
        <span className="text-sm text-muted-foreground">{formatCurrency(deal.value)}</span>
        <span className="text-muted-foreground">·</span>
        <Badge
          variant="outline"
          className={`text-[10px] px-1.5 py-0 rounded-full ${
            isOverdue
              ? "bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800"
              : "bg-muted text-muted-foreground border-muted-border"
          }`}
        >
          <Clock className="w-3 h-3 mr-0.5" />
          {deal.ageMonths} month{deal.ageMonths !== 1 ? "s" : ""}
        </Badge>
      </div>
      <p className="text-xs text-primary mt-1.5 truncate">{deal.clientName}</p>
      {deal.status === "accepted" && (
        <div className="flex items-center gap-1 mt-2">
          <span className="text-xs text-emerald-600">🏆 Won</span>
        </div>
      )}
      <div className="mt-3">
        <Link href="/proposals/new">
          <Button variant="outline" size="sm" className="text-xs gap-1" data-testid={`button-new-proposal-deal-${deal.id}`}>
            <Plus className="w-3 h-3" />
            New Proposal
          </Button>
        </Link>
      </div>
    </Card>
  );
}

export default function Deals() {
  const [search, setSearch] = useState("");
  const { data: proposals, isLoading } = useQuery<Proposal[]>({ queryKey: ["/api/proposals"] });

  const deals = proposals ? mapProposalsToDeals(proposals) : [];
  const filtered = deals.filter(
    (d) => !search || d.clientName.toLowerCase().includes(search.toLowerCase())
  );

  const stages: DealStage[] = ["new", "qualifying", "negotiating", "closed"];
  const grouped = stages.map((stage) => ({
    stage,
    deals: filtered.filter((d) => d.stage === stage),
    total: filtered.filter((d) => d.stage === stage).reduce((s, d) => s + d.value, 0),
  }));

  const openTotal = filtered.filter((d) => d.stage !== "closed").reduce((s, d) => s + d.value, 0);
  const avgDealValue = filtered.length > 0 ? Math.round(filtered.reduce((s, d) => s + d.value, 0) / filtered.length) : 0;

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-border">
        <h1 className="text-xl font-semibold tracking-tight" data-testid="text-deals-title">Deals</h1>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5" data-testid="button-pipeline-settings">
            <Settings className="w-3.5 h-3.5" />
            Pipeline settings
          </Button>
          <div className="flex items-center border border-border rounded-md">
            <Button variant="ghost" size="icon" className="rounded-r-none border-r border-border" aria-label="Board view">
              <LayoutGrid className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" className="rounded-l-none" aria-label="List view">
              <List className="w-4 h-4" />
            </Button>
          </div>
          <Link href="/proposals/new">
            <Button size="sm" data-testid="button-new-deal">
              <Plus className="w-4 h-4" />
              New deal
            </Button>
          </Link>
        </div>
      </div>

      <div className="px-6 py-4 border-b border-border">
        <div className="flex items-center gap-4 mb-4">
          <div className="flex items-center gap-3 border border-border rounded-md px-4 py-2">
            <div>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Open</p>
              <p className="text-lg font-semibold" data-testid="text-deals-open">{formatCurrency(openTotal)}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 border border-border rounded-md px-4 py-2">
            <div>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Likely to win</p>
              <p className="text-lg font-semibold">$0</p>
            </div>
          </div>
          <div className="flex items-center gap-3 border border-border rounded-md px-4 py-2">
            <div>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">At risk</p>
              <p className="text-lg font-semibold">$0</p>
            </div>
          </div>
          <div className="flex items-center gap-3 border border-border rounded-md px-4 py-2">
            <div>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Avg deal value</p>
              <p className="text-lg font-semibold" data-testid="text-avg-deal">{formatCurrency(avgDealValue)}</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 w-56 h-9"
              data-testid="input-search-deals"
            />
          </div>
          <Button variant="outline" size="sm" className="gap-1.5 text-muted-foreground">
            <Filter className="w-3.5 h-3.5" />
            Filters
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6">
        {isLoading ? (
          <div className="grid grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-32 w-full rounded-lg" />
                <Skeleton className="h-32 w-full rounded-lg" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-4 min-h-[400px]">
            {grouped.map(({ stage, deals: stagDeals, total }) => (
              <div key={stage} className="flex flex-col">
                <div className="mb-3">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold">{stageConfig[stage].label}</h3>
                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0 rounded-full">
                      {stagDeals.length}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {formatCurrency(total)} · Forecast: {formatCurrency(0)}
                  </p>
                </div>
                <div className="flex flex-col gap-3">
                  {stagDeals.map((deal) => (
                    <DealCard key={deal.id} deal={deal} />
                  ))}
                  {stagDeals.length === 0 && (
                    <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
                      <p className="text-xs text-muted-foreground">No deals</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
