import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  Info,
  ArrowRight,
  FileText,
  Trophy,
  TrendingUp,
  TrendingDown,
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
  proposalCount: number;
}

function mapProposalsToDeals(proposals: Proposal[]): Deal[] {
  return proposals.map((p) => {
    let stage: DealStage = "new";
    if (p.status === "accepted") stage = "closed";
    else if (p.status === "sent") stage = "negotiating";
    else if (p.status === "declined") stage = "qualifying";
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
      proposalCount: 1,
    };
  });
}

function formatCompactCurrency(amount: number): string {
  if (amount >= 1000) {
    const k = amount / 1000;
    return `$${k % 1 === 0 ? k.toFixed(0) : k.toFixed(1)}K`;
  }
  return formatCurrency(amount);
}

function DealCard({ deal }: { deal: Deal }) {
  const isOverdue = deal.ageMonths >= 3;
  const isWon = deal.status === "accepted";

  return (
    <Card className="p-3" data-testid={`card-deal-${deal.id}`}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium truncate" data-testid={`text-deal-name-${deal.id}`}>{deal.clientName}</p>
        <Button variant="ghost" size="icon" className="shrink-0 -mt-1 -mr-1" aria-label="Deal actions" data-testid={`button-deal-menu-${deal.id}`}>
          <MoreVertical className="w-4 h-4" />
        </Button>
      </div>

      <div className="flex items-center gap-1.5 mt-0.5">
        <span className="text-sm text-muted-foreground" data-testid={`text-deal-value-${deal.id}`}>{formatCurrency(deal.value)}</span>
        <span className="text-muted-foreground">·</span>
        <Badge
          variant="outline"
          className={`text-[10px] px-1.5 py-0 rounded-full no-default-hover-elevate no-default-active-elevate ${
            isOverdue
              ? "bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800"
              : "bg-muted text-muted-foreground"
          }`}
        >
          <Clock className="w-3 h-3 mr-0.5" />
          {deal.ageMonths} month{deal.ageMonths !== 1 ? "s" : ""}
        </Badge>
      </div>

      <Link href="/clients">
        <span className="text-xs text-primary mt-1 block truncate cursor-pointer" data-testid={`link-deal-client-${deal.id}`}>{deal.clientName}</span>
      </Link>

      {deal.proposalCount > 0 && (
        <div className="flex items-center gap-1 mt-1 text-muted-foreground">
          <FileText className="w-3 h-3" />
          <span className="text-xs">{deal.proposalCount}</span>
        </div>
      )}

      {isWon && (
        <div className="flex items-center gap-1.5 mt-2">
          <Trophy className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400" data-testid={`text-deal-won-${deal.id}`}>Won</span>
        </div>
      )}

      <div className="flex items-center justify-between gap-2 mt-2">
        <Link href="/proposals/new">
          <Button variant="outline" size="sm" className="text-xs gap-1" data-testid={`button-new-proposal-deal-${deal.id}`}>
            <Plus className="w-3 h-3" />
            New Proposal
          </Button>
        </Link>
        <div className="flex items-center gap-1">
          <TrendingUp className="w-3.5 h-3.5 text-muted-foreground/50" />
          <TrendingDown className="w-3.5 h-3.5 text-muted-foreground/50" />
        </div>
      </div>
    </Card>
  );
}

export default function Deals() {
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"board" | "list">("board");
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

  const stageLabels: Record<DealStage, string> = {
    new: "New",
    qualifying: "Qualifying",
    negotiating: "Negotiating",
    closed: "Closed",
  };

  const openTotal = filtered.filter((d) => d.stage !== "closed").reduce((s, d) => s + d.value, 0);
  const avgDealValue = filtered.length > 0 ? Math.round(filtered.reduce((s, d) => s + d.value, 0) / filtered.length) : 0;

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-4 px-6 py-3 border-b border-border flex-wrap">
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-semibold tracking-tight" data-testid="text-deals-title">Deals</h1>
          <Info className="w-4 h-4 text-muted-foreground" />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="sm" className="gap-1.5" data-testid="button-pipeline-settings">
            <Settings className="w-3.5 h-3.5" />
            Pipeline settings
          </Button>
          <div className="flex items-center border border-border rounded-md">
            <Button
              variant={viewMode === "board" ? "secondary" : "ghost"}
              size="icon"
              className="rounded-r-none border-r border-border"
              aria-label="Board view"
              onClick={() => setViewMode("board")}
              data-testid="button-board-view"
            >
              <LayoutGrid className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "secondary" : "ghost"}
              size="icon"
              className="rounded-l-none"
              aria-label="List view"
              onClick={() => setViewMode("list")}
              data-testid="button-list-view"
            >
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

      <div className="px-6 py-3 border-b border-border">
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <div className="flex items-center border border-border rounded-md px-3 py-1.5">
            <div>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium leading-tight">Open</p>
              <p className="text-base font-semibold leading-tight" data-testid="text-deals-open">{formatCompactCurrency(openTotal)}</p>
            </div>
          </div>
          <div className="flex items-center border border-border rounded-md px-3 py-1.5">
            <div>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium leading-tight">Likely to win</p>
              <p className="text-base font-semibold leading-tight" data-testid="text-deals-likely">$0</p>
            </div>
          </div>
          <div className="flex items-center border border-border rounded-md px-3 py-1.5">
            <div>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium leading-tight">At risk</p>
              <p className="text-base font-semibold leading-tight" data-testid="text-deals-risk">$0</p>
            </div>
          </div>
          <div className="flex items-center border border-border rounded-md px-3 py-1.5">
            <div>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium leading-tight">Avg deal value</p>
              <p className="text-base font-semibold leading-tight" data-testid="text-avg-deal">{formatCompactCurrency(avgDealValue)}</p>
            </div>
          </div>
          <span className="text-sm text-muted-foreground flex items-center gap-1 cursor-pointer ml-1" data-testid="link-view-insights">
            View Insights <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 w-48"
              data-testid="input-search-deals"
            />
          </div>
          <Select defaultValue="all">
            <SelectTrigger className="w-28" data-testid="select-owner">
              <SelectValue placeholder="OWNER" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">OWNER</SelectItem>
              <SelectItem value="me">Me</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="gap-1.5 text-muted-foreground" data-testid="button-filters-deals">
            <Filter className="w-3.5 h-3.5" />
            Filters
          </Button>
          {search && (
            <button
              className="text-sm text-muted-foreground underline"
              onClick={() => setSearch("")}
              data-testid="button-clear-all"
            >
              Clear all
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6">
        {isLoading ? (
          <div className="grid grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-32 w-full rounded-md" />
                <Skeleton className="h-32 w-full rounded-md" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-4 min-h-[400px]">
            {grouped.map(({ stage, deals: stageDeals, total }) => (
              <div key={stage} className="flex flex-col" data-testid={`column-${stage}`}>
                <div className="mb-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-semibold">{stageLabels[stage]}</h3>
                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0 rounded-full no-default-hover-elevate no-default-active-elevate">
                      {stageDeals.length}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {formatCurrency(total)}.00 · Forecast: {formatCurrency(0)}.00
                  </p>
                  {stage === "closed" && stageDeals.length > 0 && (
                    <Link href="/proposals">
                      <span className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5 cursor-pointer" data-testid="link-view-list">
                        View list <ArrowRight className="w-3 h-3" />
                      </span>
                    </Link>
                  )}
                </div>
                <div className="flex flex-col gap-3">
                  {stageDeals.map((deal) => (
                    <DealCard key={deal.id} deal={deal} />
                  ))}
                  {stageDeals.length === 0 && (
                    <div className="border-2 border-dashed border-border rounded-md p-8 text-center">
                      <p className="text-xs text-muted-foreground">No deals</p>
                    </div>
                  )}
                </div>
                {stage === "closed" && stageDeals.length > 0 && (
                  <Link href="/proposals">
                    <span className="text-xs text-muted-foreground flex items-center gap-1 mt-3 cursor-pointer" data-testid="link-view-list-bottom">
                      View list of {stageDeals.length} deal{stageDeals.length !== 1 ? "s" : ""} <ArrowRight className="w-3 h-3" />
                    </span>
                  </Link>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
