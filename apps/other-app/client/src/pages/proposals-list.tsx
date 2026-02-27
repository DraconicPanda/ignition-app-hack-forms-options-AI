import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Search, Pencil, MoreVertical, Trash2, FileText, SlidersHorizontal } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Proposal } from "@shared/schema";
import { formatDistanceToNow, format } from "date-fns";

type StatusTab = "all" | "draft" | "awaiting_acceptance" | "lost" | "accepted" | "ending_soon" | "completed";

const STATUS_TABS: { key: StatusTab; label: string }[] = [
  { key: "all", label: "All" },
  { key: "draft", label: "Draft" },
  { key: "awaiting_acceptance", label: "Awaiting acceptance" },
  { key: "lost", label: "Lost" },
  { key: "accepted", label: "Accepted" },
  { key: "ending_soon", label: "Ending soon" },
  { key: "completed", label: "Completed" },
];

function getStatusBadgeVariant(status: string): "default" | "secondary" | "destructive" | "outline" {
  switch (status) {
    case "accepted":
    case "completed":
      return "default";
    case "lost":
      return "destructive";
    default:
      return "secondary";
  }
}

function getStatusBadgeClass(status: string): string {
  switch (status) {
    case "draft":
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400";
    case "awaiting_acceptance":
      return "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400";
    case "accepted":
      return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
    case "lost":
      return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
    case "completed":
      return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400";
    default:
      return "";
  }
}

function getStatusLabel(status: string): string {
  switch (status) {
    case "draft":
      return "Draft";
    case "awaiting_acceptance":
      return "Awaiting acceptance";
    case "accepted":
      return "Accepted";
    case "lost":
      return "Lost";
    case "completed":
      return "Completed";
    default:
      return status;
  }
}

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(cents / 100);
}

function generatePropId(id: string): string {
  const hash = id.replace(/-/g, "").slice(0, 4).toUpperCase();
  return `PROP-${hash}`;
}

export default function ProposalsList() {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<StatusTab>("all");
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const { data: proposals, isLoading } = useQuery<Proposal[]>({
    queryKey: ["/api/proposals"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/proposals/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/proposals"] });
      toast({ title: "Proposal deleted" });
    },
  });

  const isEndingSoon = (p: Proposal) => {
    if (!p.endDate || p.status !== "accepted") return false;
    const end = new Date(p.endDate);
    const now = new Date();
    const daysUntilEnd = (end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    return daysUntilEnd > 0 && daysUntilEnd <= 30;
  };

  const statusCounts = useMemo(() => {
    if (!proposals) return {} as Record<string, number>;
    const counts: Record<string, number> = { all: proposals.length };
    for (const p of proposals) {
      counts[p.status] = (counts[p.status] || 0) + 1;
      if (isEndingSoon(p)) {
        counts["ending_soon"] = (counts["ending_soon"] || 0) + 1;
      }
    }
    return counts;
  }, [proposals]);

  const filtered = useMemo(() => {
    if (!proposals) return undefined;
    let result = proposals;
    if (activeTab === "ending_soon") {
      result = result.filter(isEndingSoon);
    } else if (activeTab !== "all") {
      result = result.filter((p) => p.status === activeTab);
    }
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.client.toLowerCase().includes(q)
      );
    }
    return result;
  }, [proposals, activeTab, search]);

  const totalValue = useMemo(() => {
    if (!filtered) return 0;
    return filtered.reduce((sum, p) => sum + p.value, 0);
  }, [filtered]);

  return (
    <div className="p-6 max-w-[1200px] mx-auto">
      <div className="flex items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-semibold text-foreground" data-testid="text-page-title">
          Proposals
        </h1>
        <Button onClick={() => navigate("/proposals/new")} data-testid="button-new-proposal">
          <Plus className="w-4 h-4 mr-2" />
          New proposal
        </Button>
      </div>

      <div className="flex items-center gap-1 mb-4 border-b overflow-x-auto flex-wrap">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-3 py-2 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
              activeTab === tab.key
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground"
            }`}
            data-testid={`tab-status-${tab.key}`}
          >
            {tab.label}
            {statusCounts[tab.key] !== undefined && (
              <span className="ml-1.5 text-xs text-muted-foreground">
                ({statusCounts[tab.key] || 0})
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            data-testid="input-search-proposals"
          />
        </div>
        <Button variant="outline" size="icon" data-testid="button-filter">
          <SlidersHorizontal className="w-4 h-4" />
        </Button>
        {filtered && (
          <span className="text-sm text-muted-foreground ml-auto" data-testid="text-result-summary">
            {filtered.length} result{filtered.length !== 1 ? "s" : ""} &bull; {formatCurrency(totalValue)}
          </span>
        )}
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[20%]">CLIENT</TableHead>
              <TableHead className="w-[22%]">PROPOSAL NAME</TableHead>
              <TableHead>STATUS</TableHead>
              <TableHead>START</TableHead>
              <TableHead>END</TableHead>
              <TableHead>ACTIVITY</TableHead>
              <TableHead className="text-right">VALUE</TableHead>
              <TableHead className="w-[60px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-40" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-8" /></TableCell>
                </TableRow>
              ))
            ) : filtered && filtered.length > 0 ? (
              filtered.map((proposal) => (
                <TableRow
                  key={proposal.id}
                  className="cursor-pointer"
                  onClick={() => navigate(`/proposals/${proposal.id}/edit`)}
                  data-testid={`row-proposal-${proposal.id}`}
                >
                  <TableCell>
                    <span className="font-medium text-foreground" data-testid={`text-client-${proposal.id}`}>
                      {proposal.client || "No client"}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="text-xs text-muted-foreground" data-testid={`text-prop-id-${proposal.id}`}>
                        {generatePropId(proposal.id)}
                      </div>
                      <div className="font-medium text-foreground" data-testid={`text-proposal-name-${proposal.id}`}>
                        {proposal.name}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={`no-default-hover-elevate no-default-active-elevate ${getStatusBadgeClass(proposal.status)}`}
                      data-testid={`badge-status-${proposal.id}`}
                    >
                      {getStatusLabel(proposal.status)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground" data-testid={`text-start-${proposal.id}`}>
                    {proposal.startDate ? format(new Date(proposal.startDate), "MMM d, yyyy") : "-"}
                  </TableCell>
                  <TableCell className="text-muted-foreground" data-testid={`text-end-${proposal.id}`}>
                    {proposal.endDate ? format(new Date(proposal.endDate), "MMM d, yyyy") : "-"}
                  </TableCell>
                  <TableCell className="text-muted-foreground" data-testid={`text-activity-${proposal.id}`}>
                    {proposal.createdAt
                      ? formatDistanceToNow(new Date(proposal.createdAt), { addSuffix: true })
                      : "-"}
                  </TableCell>
                  <TableCell className="text-right font-medium text-foreground" data-testid={`text-value-${proposal.id}`}>
                    {formatCurrency(proposal.value)}
                  </TableCell>
                  <TableCell>
                    <div onClick={(e) => e.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button size="icon" variant="ghost" data-testid={`button-more-proposal-${proposal.id}`}>
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => navigate(`/proposals/${proposal.id}/edit`)}
                            data-testid={`button-edit-proposal-${proposal.id}`}
                          >
                            <Pencil className="w-4 h-4 mr-2" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => deleteMutation.mutate(proposal.id)}
                            className="text-destructive"
                            data-testid={`button-delete-proposal-${proposal.id}`}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-12">
                  <div className="flex flex-col items-center gap-3">
                    <FileText className="w-10 h-10 text-muted-foreground/50" />
                    <div>
                      <p className="font-medium text-foreground">No proposals yet</p>
                      <p className="text-sm text-muted-foreground">
                        Create your first proposal to start winning clients
                      </p>
                    </div>
                    <Button onClick={() => navigate("/proposals/new")} data-testid="button-new-proposal-empty">
                      <Plus className="w-4 h-4 mr-2" />
                      New proposal
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
