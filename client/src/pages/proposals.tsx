import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/status-badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import type { Proposal, ProposalStatus } from "@shared/schema";
import {
  Plus,
  Search,
  FileText,
  MoreVertical,
  Pencil,
  Trash2,
  Send,
  Eye,
  Filter,
  Download,
  Upload,
  RefreshCw,
} from "lucide-react";

const STATUS_FILTERS: { label: string; value: ProposalStatus | "all"; countKey?: string }[] = [
  { label: "All", value: "all" },
  { label: "Draft", value: "draft" },
  { label: "Awaiting acceptance", value: "sent" },
  { label: "Lost", value: "declined" },
  { label: "Accepted", value: "accepted" },
];

function statusDisplay(status: string): string {
  switch (status) {
    case "sent": return "Awaiting acceptance";
    case "accepted": return "Completed";
    case "declined": return "Lost";
    default: return status.charAt(0).toUpperCase() + status.slice(1);
  }
}

export default function Proposals() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ProposalStatus | "all">("all");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const { toast } = useToast();

  const { data: proposals, isLoading } = useQuery<Proposal[]>({
    queryKey: ["/api/proposals"],
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/proposals/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/proposals"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
      toast({ title: "Proposal deleted" });
      setDeleteId(null);
    },
    onError: () => {
      toast({ title: "Failed to delete proposal", variant: "destructive" });
    },
  });

  const sendMutation = useMutation({
    mutationFn: (id: string) => apiRequest("POST", `/api/proposals/${id}/send`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/proposals"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
      toast({ title: "Proposal sent!", description: "The client link is now active." });
    },
    onError: () => {
      toast({ title: "Failed to send proposal", variant: "destructive" });
    },
  });

  const filtered = (proposals ?? []).filter((p) => {
    const matchStatus = statusFilter === "all" || p.status === statusFilter;
    const matchSearch =
      !search ||
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.clientName.toLowerCase().includes(search.toLowerCase()) ||
      p.clientEmail.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const counts = {
    all: (proposals ?? []).length,
    draft: (proposals ?? []).filter((p) => p.status === "draft").length,
    sent: (proposals ?? []).filter((p) => p.status === "sent").length,
    declined: (proposals ?? []).filter((p) => p.status === "declined").length,
    accepted: (proposals ?? []).filter((p) => p.status === "accepted").length,
  };

  const totalValue = filtered.reduce((s, p) => s + p.total, 0);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-border">
        <h1 className="text-xl font-semibold tracking-tight" data-testid="text-proposals-title">
          Proposals
        </h1>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5" data-testid="button-export-proposals">
            <Download className="w-3.5 h-3.5" />
            Export
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5" data-testid="button-import-proposals">
            <Upload className="w-3.5 h-3.5" />
            Import
          </Button>
          <Link href="/proposals/new">
            <Button size="sm" data-testid="button-new-proposal">
              <Plus className="w-4 h-4" />
              New proposal
            </Button>
          </Link>
        </div>
      </div>

      <div className="border-b border-border">
        <div className="px-6 pt-3">
          <div className="flex items-center gap-1">
            {STATUS_FILTERS.map((f) => {
              const count = counts[f.value as keyof typeof counts] ?? 0;
              return (
                <button
                  key={f.value}
                  onClick={() => setStatusFilter(f.value)}
                  className={`px-3 py-2 text-sm font-medium transition-colors relative whitespace-nowrap ${
                    statusFilter === f.value
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  data-testid={`filter-${f.value}`}
                >
                  {f.label} {count > 0 && <span className="text-muted-foreground ml-0.5">{count}</span>}
                  {statusFilter === f.value && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-t" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 px-6 py-3 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 w-48 h-9"
              data-testid="input-search-proposals"
            />
          </div>
          <Button variant="outline" size="sm" className="gap-1.5 text-muted-foreground">
            <Filter className="w-3.5 h-3.5" />
            Filters
          </Button>
          <span className="text-sm text-muted-foreground" data-testid="text-proposal-count">
            {filtered.length} results · {formatCurrency(totalValue)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5 text-muted-foreground" data-testid="button-send-bulk">
            <Send className="w-3.5 h-3.5" />
            Send
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5 text-muted-foreground" data-testid="button-renew">
            <RefreshCw className="w-3.5 h-3.5" />
            Renew
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="text-muted-foreground" data-testid="button-more-actions">
                More actions
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuItem>Archive</DropdownMenuItem>
              <DropdownMenuItem>Duplicate</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        {isLoading ? (
          <div className="divide-y divide-border">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="grid grid-cols-[1fr_1.5fr_110px_100px_100px_120px_90px_auto] items-center gap-3 px-6 py-3.5">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-5 w-20" />
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center">
            <div className="flex flex-col items-center gap-3">
              <div className="p-3 rounded-full bg-muted">
                <FileText className="w-5 h-5 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium">
                {search || statusFilter !== "all"
                  ? "No proposals match your filters"
                  : "No proposals yet"}
              </p>
              <p className="text-xs text-muted-foreground">
                {search || statusFilter !== "all"
                  ? "Try adjusting your search or filter"
                  : "Create your first proposal to get started"}
              </p>
              {!search && statusFilter === "all" && (
                <Link href="/proposals/new">
                  <Button size="sm" className="mt-1" data-testid="button-create-first">
                    <Plus className="w-4 h-4" />
                    Create Proposal
                  </Button>
                </Link>
              )}
            </div>
          </div>
        ) : (
          <div>
            <div className="grid grid-cols-[1fr_1.5fr_110px_100px_100px_120px_90px_auto] items-center gap-3 px-6 py-2.5 border-b border-border bg-muted/30">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Client</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Proposal Name</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Start</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">End</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Activity</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider text-right">Value</p>
              <div className="w-6" />
            </div>
            <div className="divide-y divide-border">
              {filtered.map((proposal) => (
                <div
                  key={proposal.id}
                  className="grid grid-cols-[1fr_1.5fr_110px_100px_100px_120px_90px_auto] items-center gap-3 px-6 py-3 hover:bg-muted/20 transition-colors"
                  data-testid={`row-proposal-${proposal.id}`}
                >
                  <p className="text-sm truncate">{proposal.clientName}</p>
                  <div className="min-w-0">
                    <Link href={`/proposals/${proposal.id}/edit`}>
                      <p className="text-sm font-medium truncate cursor-pointer hover:text-primary transition-colors">
                        {proposal.title}
                      </p>
                    </Link>
                  </div>
                  <div>
                    <StatusBadge status={proposal.status} />
                  </div>
                  <p className="text-xs text-muted-foreground">{formatDate(proposal.createdAt)}</p>
                  <p className="text-xs text-muted-foreground">
                    {proposal.sentAt ? formatDate(proposal.sentAt) : "—"}
                  </p>
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wide">
                      {statusDisplay(proposal.status)}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {proposal.acceptedAt
                        ? formatDate(proposal.acceptedAt)
                        : proposal.sentAt
                        ? formatDate(proposal.sentAt)
                        : formatDate(proposal.createdAt)}
                    </p>
                  </div>
                  <p className="text-sm font-medium text-right">
                    {formatCurrency(proposal.total)}
                  </p>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="shrink-0"
                        data-testid={`menu-proposal-${proposal.id}`}
                      >
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44">
                      <DropdownMenuItem asChild>
                        <Link href={`/proposals/${proposal.id}/edit`}>
                          <Pencil className="w-3.5 h-3.5 mr-2" />
                          Edit
                        </Link>
                      </DropdownMenuItem>
                      {proposal.status === "draft" && (
                        <DropdownMenuItem
                          onClick={() => sendMutation.mutate(proposal.id)}
                          disabled={sendMutation.isPending}
                          data-testid={`action-send-${proposal.id}`}
                        >
                          <Send className="w-3.5 h-3.5 mr-2" />
                          Send to Client
                        </DropdownMenuItem>
                      )}
                      {proposal.clientToken && (
                        <DropdownMenuItem asChild>
                          <Link href={`/view/${proposal.clientToken}`}>
                            <Eye className="w-3.5 h-3.5 mr-2" />
                            Preview Client View
                          </Link>
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-destructive focus:text-destructive"
                        onClick={() => setDeleteId(proposal.id)}
                        data-testid={`action-delete-${proposal.id}`}
                      >
                        <Trash2 className="w-3.5 h-3.5 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Proposal</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The proposal will be permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground"
              onClick={() => deleteId && deleteMutation.mutate(deleteId)}
              data-testid="button-confirm-delete"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
