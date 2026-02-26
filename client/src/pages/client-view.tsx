import { useRoute } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/status-badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import type { Proposal, LineItem } from "@shared/schema";
import { CheckCircle, XCircle, Zap, FileText, AlertCircle } from "lucide-react";

export default function ClientView() {
  const [, params] = useRoute("/view/:token");
  const token = params?.token;
  const { toast } = useToast();

  const { data: proposal, isLoading, isError } = useQuery<Proposal>({
    queryKey: ["/api/client", token],
    queryFn: async () => {
      const res = await fetch(`/api/client/${token}`);
      if (!res.ok) throw new Error("Not found");
      return res.json();
    },
    enabled: !!token,
  });

  const acceptMutation = useMutation({
    mutationFn: () => apiRequest("POST", `/api/client/${token}/accept`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/client", token] });
      toast({ title: "Proposal accepted!", description: "We'll be in touch soon." });
    },
    onError: () => {
      toast({ title: "Something went wrong", variant: "destructive" });
    },
  });

  const declineMutation = useMutation({
    mutationFn: () => apiRequest("POST", `/api/client/${token}/decline`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/client", token] });
      toast({ title: "Proposal declined" });
    },
    onError: () => {
      toast({ title: "Something went wrong", variant: "destructive" });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <header className="border-b border-border px-6 py-4">
          <div className="max-w-2xl mx-auto flex items-center gap-2">
            <Skeleton className="w-7 h-7 rounded-md" />
            <Skeleton className="w-24 h-5" />
          </div>
        </header>
        <main className="flex-1 max-w-2xl mx-auto w-full px-6 py-10 flex flex-col gap-6">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-48 w-full rounded-lg" />
          <Skeleton className="h-32 w-full rounded-lg" />
        </main>
      </div>
    );
  }

  if (isError || !proposal) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="text-center flex flex-col items-center gap-4 max-w-sm">
          <div className="p-4 rounded-full bg-muted">
            <AlertCircle className="w-8 h-8 text-muted-foreground" />
          </div>
          <h1 className="text-xl font-semibold">Proposal not found</h1>
          <p className="text-sm text-muted-foreground">
            This proposal link may be invalid or has expired. Please contact the sender for a new link.
          </p>
        </div>
      </div>
    );
  }

  const lineItems = (proposal.lineItems as LineItem[]) ?? [];
  const isActionable = proposal.status === "sent";
  const isAccepted = proposal.status === "accepted";
  const isDeclined = proposal.status === "declined";

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b border-border bg-card px-6 py-4 sticky top-0 z-50">
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center w-7 h-7 rounded-md bg-primary">
              <Zap className="w-3.5 h-3.5 text-primary-foreground" />
            </div>
            <span className="text-sm font-semibold">Ignition</span>
          </div>
          <StatusBadge status={proposal.status} />
        </div>
      </header>

      <main className="flex-1 max-w-2xl mx-auto w-full px-6 py-10 flex flex-col gap-8">
        {isAccepted && (
          <div className="rounded-md border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-5 py-4 flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-200">Proposal Accepted</p>
              <p className="text-xs text-emerald-700 dark:text-emerald-300 mt-0.5">
                You accepted this proposal on {formatDate(proposal.acceptedAt)}. We'll be in touch soon.
              </p>
            </div>
          </div>
        )}

        {isDeclined && (
          <div className="rounded-md border border-destructive/20 bg-destructive/5 px-5 py-4 flex items-start gap-3">
            <XCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-destructive">Proposal Declined</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                This proposal has been declined. Please contact us if you'd like to discuss alternatives.
              </p>
            </div>
          </div>
        )}

        <div>
          <h1 className="text-2xl font-semibold tracking-tight" data-testid="text-proposal-title">
            {proposal.title}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Prepared for <span className="text-foreground font-medium">{proposal.clientName}</span>
            {" · "}{proposal.clientEmail}
          </p>
          {proposal.sentAt && (
            <p className="text-xs text-muted-foreground mt-0.5">
              Sent {formatDate(proposal.sentAt)}
            </p>
          )}
        </div>

        <div className="rounded-md border border-border overflow-hidden">
          <div className="bg-muted/40 px-5 py-3 grid grid-cols-[1fr_80px_100px_100px] gap-3">
            {["Description", "Qty", "Rate", "Amount"].map((h) => (
              <p key={h} className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                {h}
              </p>
            ))}
          </div>

          {lineItems.length === 0 ? (
            <div className="px-5 py-8 text-center">
              <FileText className="w-5 h-5 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No line items</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {lineItems.map((item, idx) => (
                <div
                  key={item.id}
                  className="px-5 py-3.5 grid grid-cols-[1fr_80px_100px_100px] gap-3 items-center"
                  data-testid={`client-line-item-${idx}`}
                >
                  <p className="text-sm">{item.description}</p>
                  <p className="text-sm text-muted-foreground">{item.quantity}</p>
                  <p className="text-sm text-muted-foreground">{formatCurrency(item.rate)}</p>
                  <p className="text-sm font-medium">{formatCurrency(item.amount)}</p>
                </div>
              ))}
            </div>
          )}

          <div className="px-5 py-4 bg-muted/20 border-t border-border">
            <div className="flex justify-end">
              <div className="flex flex-col gap-1 text-right min-w-[180px]">
                <div className="flex justify-between gap-8">
                  <span className="text-sm text-muted-foreground">Subtotal</span>
                  <span className="text-sm">{formatCurrency(proposal.total)}</span>
                </div>
                <Separator className="my-1.5" />
                <div className="flex justify-between gap-8 font-semibold text-base">
                  <span>Total</span>
                  <span data-testid="text-client-total">{formatCurrency(proposal.total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {proposal.notes && (
          <div className="rounded-md border border-border p-5">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Notes</p>
            <p className="text-sm leading-relaxed">{proposal.notes}</p>
          </div>
        )}

        {isActionable && (
          <div className="rounded-md border border-border bg-card p-6 flex flex-col gap-4">
            <div>
              <p className="text-sm font-semibold">Ready to move forward?</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                By accepting this proposal, you agree to the terms and total amount of {formatCurrency(proposal.total)}.
              </p>
            </div>
            <div className="flex gap-3 flex-wrap">
              <Button
                className="flex-1 sm:flex-none"
                onClick={() => acceptMutation.mutate()}
                disabled={acceptMutation.isPending || declineMutation.isPending}
                data-testid="button-accept-proposal"
              >
                <CheckCircle className="w-4 h-4" />
                Accept Proposal
              </Button>
              <Button
                variant="outline"
                className="flex-1 sm:flex-none"
                onClick={() => declineMutation.mutate()}
                disabled={acceptMutation.isPending || declineMutation.isPending}
                data-testid="button-decline-proposal"
              >
                <XCircle className="w-4 h-4" />
                Decline
              </Button>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-border px-6 py-5">
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">Powered by Ignition</p>
          <div className="flex items-center gap-1.5">
            <div className="flex items-center justify-center w-5 h-5 rounded bg-primary">
              <Zap className="w-3 h-3 text-primary-foreground" />
            </div>
            <span className="text-xs font-medium">Ignition</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
