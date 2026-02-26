import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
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
  MoreHorizontal,
  Pencil,
  Trash2,
  Send,
  Eye,
  Filter,
} from "lucide-react";

const STATUS_FILTERS: { label: string; value: ProposalStatus | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Draft", value: "draft" },
  { label: "Sent", value: "sent" },
  { label: "Accepted", value: "accepted" },
  { label: "Declined", value: "declined" },
];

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

  return (
    <div className="flex flex-col gap-6 p-6 max-w-5xl mx-auto w-full">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight" data-testid="text-proposals-title">
            Proposals
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {isLoading ? "Loading..." : `${proposals?.length ?? 0} total proposals`}
          </p>
        </div>
        <Link href="/proposals/new">
          <Button size="sm" data-testid="button-new-proposal">
            <Plus className="w-4 h-4" />
            New Proposal
          </Button>
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Search proposals..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            data-testid="input-search-proposals"
          />
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {STATUS_FILTERS.map((f) => (
            <Button
              key={f.value}
              variant={statusFilter === f.value ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setStatusFilter(f.value)}
              data-testid={`filter-${f.value}`}
              className="text-xs"
            >
              {f.label}
            </Button>
          ))}
        </div>
      </div>

      <Card>
        {isLoading ? (
          <CardContent className="p-0 divide-y divide-border">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4 px-5 py-4">
                <div className="flex-1 min-w-0">
                  <Skeleton className="h-4 w-56 mb-1.5" />
                  <Skeleton className="h-3 w-36" />
                </div>
                <Skeleton className="h-5 w-16 shrink-0" />
                <Skeleton className="h-4 w-20 shrink-0" />
                <Skeleton className="h-4 w-24 shrink-0 hidden sm:block" />
                <Skeleton className="h-8 w-8 rounded-md shrink-0" />
              </div>
            ))}
          </CardContent>
        ) : filtered.length === 0 ? (
          <CardContent className="py-20 text-center">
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
          </CardContent>
        ) : (
          <>
            <div className="hidden sm:flex items-center gap-4 px-5 py-2.5 border-b border-border bg-muted/40">
              <p className="flex-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">Proposal</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide w-20">Status</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide w-24 text-right">Amount</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide w-28">Created</p>
              <div className="w-8" />
            </div>
            <CardContent className="p-0 divide-y divide-border">
              {filtered.map((proposal) => (
                <div
                  key={proposal.id}
                  className="flex items-center gap-4 px-5 py-4 hover-elevate"
                  data-testid={`row-proposal-${proposal.id}`}
                >
                  <div className="flex-1 min-w-0">
                    <Link href={`/proposals/${proposal.id}/edit`}>
                      <p className="text-sm font-medium truncate cursor-pointer hover:text-primary transition-colors">
                        {proposal.title}
                      </p>
                    </Link>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {proposal.clientName} · {proposal.clientEmail}
                    </p>
                  </div>
                  <div className="shrink-0 w-20">
                    <StatusBadge status={proposal.status} />
                  </div>
                  <p className="text-sm font-medium shrink-0 w-24 text-right">
                    {formatCurrency(proposal.total)}
                  </p>
                  <p className="text-xs text-muted-foreground shrink-0 w-28 hidden sm:block">
                    {formatDate(proposal.createdAt)}
                  </p>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="shrink-0"
                        data-testid={`menu-proposal-${proposal.id}`}
                      >
                        <MoreHorizontal className="w-4 h-4" />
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
            </CardContent>
          </>
        )}
      </Card>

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
