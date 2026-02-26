import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { InvoiceStatusBadge } from "@/components/invoice-status-badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { Label } from "@/components/ui/label";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import type { Invoice, InvoiceStatus, Client } from "@shared/schema";
import { Plus, Search, Receipt, MoreHorizontal, Pencil, Trash2, CreditCard, DollarSign, AlertTriangle } from "lucide-react";

const STATUS_FILTERS: { label: string; value: InvoiceStatus | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Unpaid", value: "unpaid" },
  { label: "Paid", value: "paid" },
  { label: "Overdue", value: "overdue" },
  { label: "Void", value: "void" },
];

const EMPTY_FORM = { clientName: "", clientEmail: "", clientId: "" as string, amount: "", dueDate: "", status: "unpaid" as InvoiceStatus, notes: "" };

export default function Invoices() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<InvoiceStatus | "all">("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [payDialogInvoice, setPayDialogInvoice] = useState<Invoice | null>(null);
  const [payForm, setPayForm] = useState({ method: "bank_transfer", reference: "" });
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const { toast } = useToast();

  const { data: invoices, isLoading } = useQuery<Invoice[]>({ queryKey: ["/api/invoices"] });
  const { data: clients } = useQuery<Client[]>({ queryKey: ["/api/clients"] });

  const createMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/invoices", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/invoices"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
      toast({ title: "Invoice created" });
      closeDialog();
    },
    onError: () => toast({ title: "Failed to create invoice", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/invoices/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/invoices"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
      toast({ title: "Invoice deleted" });
      setDeleteId(null);
    },
    onError: () => toast({ title: "Failed to delete invoice", variant: "destructive" }),
  });

  const payMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/payments", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/invoices"] });
      queryClient.invalidateQueries({ queryKey: ["/api/payments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
      toast({ title: "Payment recorded!", description: "Invoice marked as paid." });
      setPayDialogInvoice(null);
    },
    onError: () => toast({ title: "Failed to record payment", variant: "destructive" }),
  });

  const openCreate = () => { setForm(EMPTY_FORM); setDialogOpen(true); };
  const closeDialog = () => { setDialogOpen(false); setForm(EMPTY_FORM); };

  const handleClientSelect = (clientId: string) => {
    const client = clients?.find((c) => c.id === clientId);
    if (client) {
      setForm({ ...form, clientId, clientName: client.name, clientEmail: client.email });
    }
  };

  const handleSubmit = () => {
    if (!form.clientName || !form.clientEmail || !form.amount || !form.dueDate) {
      return toast({ title: "Please fill in all required fields", variant: "destructive" });
    }
    createMutation.mutate({
      clientName: form.clientName,
      clientEmail: form.clientEmail,
      clientId: form.clientId || null,
      amount: parseInt(form.amount),
      dueDate: form.dueDate,
      status: form.status,
      notes: form.notes,
    });
  };

  const handlePay = () => {
    if (!payDialogInvoice) return;
    payMutation.mutate({
      invoiceId: payDialogInvoice.id,
      clientId: payDialogInvoice.clientId,
      clientName: payDialogInvoice.clientName,
      amount: payDialogInvoice.amount,
      method: payForm.method,
      reference: payForm.reference,
      paidAt: new Date().toISOString(),
    });
  };

  const filtered = (invoices ?? []).filter((inv) => {
    const matchStatus = statusFilter === "all" || inv.status === statusFilter;
    const matchSearch = !search || inv.clientName.toLowerCase().includes(search.toLowerCase()) || inv.id.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const unpaidTotal = (invoices ?? []).filter((i) => i.status === "unpaid" || i.status === "overdue").reduce((s, i) => s + i.amount, 0);
  const overdueCount = (invoices ?? []).filter((i) => i.status === "overdue").length;

  return (
    <div className="flex flex-col gap-6 p-6 max-w-5xl mx-auto w-full">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight" data-testid="text-invoices-title">Invoices</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {isLoading ? "Loading..." : `${invoices?.length ?? 0} invoices · ${formatCurrency(unpaidTotal)} outstanding`}
            {overdueCount > 0 && <span className="text-destructive ml-1"> · {overdueCount} overdue</span>}
          </p>
        </div>
        <Button size="sm" onClick={openCreate} data-testid="button-new-invoice">
          <Plus className="w-4 h-4" />
          New Invoice
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <Input placeholder="Search invoices..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" data-testid="input-search-invoices" />
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {STATUS_FILTERS.map((f) => (
            <Button key={f.value} variant={statusFilter === f.value ? "secondary" : "ghost"} size="sm" onClick={() => setStatusFilter(f.value)} data-testid={`filter-invoice-${f.value}`} className="text-xs">
              {f.label}
            </Button>
          ))}
        </div>
      </div>

      <Card>
        {isLoading ? (
          <CardContent className="p-0 divide-y divide-border">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4 px-5 py-4">
                <div className="flex-1 min-w-0"><Skeleton className="h-4 w-36 mb-1.5" /><Skeleton className="h-3 w-28" /></div>
                <Skeleton className="h-5 w-16 shrink-0" /><Skeleton className="h-4 w-20 shrink-0" /><Skeleton className="h-4 w-24 shrink-0 hidden sm:block" /><Skeleton className="h-8 w-8 rounded-md shrink-0" />
              </div>
            ))}
          </CardContent>
        ) : filtered.length === 0 ? (
          <CardContent className="py-20 text-center">
            <div className="flex flex-col items-center gap-3">
              <div className="p-3 rounded-full bg-muted"><Receipt className="w-5 h-5 text-muted-foreground" /></div>
              <p className="text-sm font-medium">{search || statusFilter !== "all" ? "No invoices match your filters" : "No invoices yet"}</p>
              <p className="text-xs text-muted-foreground">{search || statusFilter !== "all" ? "Try adjusting your search or filter" : "Create your first invoice to get started"}</p>
              {!search && statusFilter === "all" && (
                <Button size="sm" className="mt-1" onClick={openCreate} data-testid="button-create-first-invoice"><Plus className="w-4 h-4" />Create Invoice</Button>
              )}
            </div>
          </CardContent>
        ) : (
          <>
            <div className="hidden sm:flex items-center gap-4 px-5 py-2.5 border-b border-border bg-muted/40">
              <p className="flex-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">Client</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide w-20">Status</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide w-24 text-right">Amount</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide w-28">Due Date</p>
              <div className="w-8" />
            </div>
            <CardContent className="p-0 divide-y divide-border">
              {filtered.map((inv) => (
                <div key={inv.id} className="flex items-center gap-4 px-5 py-4 hover-elevate" data-testid={`row-invoice-${inv.id}`}>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{inv.clientName}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{inv.notes || inv.clientEmail}</p>
                  </div>
                  <div className="shrink-0 w-20"><InvoiceStatusBadge status={inv.status} /></div>
                  <p className="text-sm font-medium shrink-0 w-24 text-right">{formatCurrency(inv.amount)}</p>
                  <p className="text-xs text-muted-foreground shrink-0 w-28 hidden sm:block">{inv.dueDate}</p>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="shrink-0" data-testid={`menu-invoice-${inv.id}`}><MoreHorizontal className="w-4 h-4" /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44">
                      {(inv.status === "unpaid" || inv.status === "overdue") && (
                        <DropdownMenuItem onClick={() => { setPayDialogInvoice(inv); setPayForm({ method: "bank_transfer", reference: "" }); }} data-testid={`action-pay-${inv.id}`}>
                          <CreditCard className="w-3.5 h-3.5 mr-2" />Record Payment
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => setDeleteId(inv.id)} data-testid={`action-delete-invoice-${inv.id}`}>
                        <Trash2 className="w-3.5 h-3.5 mr-2" />Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ))}
            </CardContent>
          </>
        )}
      </Card>

      <Dialog open={dialogOpen} onOpenChange={(open) => { if (!open) closeDialog(); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>New Invoice</DialogTitle></DialogHeader>
          <div className="flex flex-col gap-4 py-2">
            {clients && clients.length > 0 && (
              <div className="flex flex-col gap-1.5">
                <Label>Select Client</Label>
                <Select value={form.clientId} onValueChange={handleClientSelect}>
                  <SelectTrigger data-testid="select-invoice-client"><SelectValue placeholder="Choose a client..." /></SelectTrigger>
                  <SelectContent>
                    {clients.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5"><Label>Client Name *</Label><Input value={form.clientName} onChange={(e) => setForm({ ...form, clientName: e.target.value })} placeholder="Client name" data-testid="input-invoice-client-name" /></div>
              <div className="flex flex-col gap-1.5"><Label>Client Email *</Label><Input value={form.clientEmail} onChange={(e) => setForm({ ...form, clientEmail: e.target.value })} placeholder="Email" data-testid="input-invoice-client-email" /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label>Amount *</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">$</span>
                  <Input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="0" className="pl-6" data-testid="input-invoice-amount" />
                </div>
              </div>
              <div className="flex flex-col gap-1.5"><Label>Due Date *</Label><Input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} data-testid="input-invoice-due-date" /></div>
            </div>
            <div className="flex flex-col gap-1.5"><Label>Notes</Label><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Invoice description..." className="resize-none min-h-[60px]" data-testid="textarea-invoice-notes" /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog} data-testid="button-cancel-invoice">Cancel</Button>
            <Button onClick={handleSubmit} disabled={createMutation.isPending} data-testid="button-save-invoice">Create Invoice</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!payDialogInvoice} onOpenChange={(open) => { if (!open) setPayDialogInvoice(null); }}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>Record Payment</DialogTitle></DialogHeader>
          {payDialogInvoice && (
            <div className="flex flex-col gap-4 py-2">
              <div className="rounded-md bg-muted/50 px-4 py-3">
                <p className="text-sm font-medium">{payDialogInvoice.clientName}</p>
                <p className="text-2xl font-semibold mt-1">{formatCurrency(payDialogInvoice.amount)}</p>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Payment Method</Label>
                <Select value={payForm.method} onValueChange={(v) => setPayForm({ ...payForm, method: v })}>
                  <SelectTrigger data-testid="select-payment-method"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                    <SelectItem value="credit_card">Credit Card</SelectItem>
                    <SelectItem value="check">Check</SelectItem>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5"><Label>Reference / Memo</Label><Input value={payForm.reference} onChange={(e) => setPayForm({ ...payForm, reference: e.target.value })} placeholder="e.g. ACH-12345" data-testid="input-payment-reference" /></div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setPayDialogInvoice(null)} data-testid="button-cancel-payment">Cancel</Button>
            <Button onClick={handlePay} disabled={payMutation.isPending} data-testid="button-confirm-payment">
              <CreditCard className="w-4 h-4" />
              Record Payment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Delete Invoice</AlertDialogTitle><AlertDialogDescription>This action cannot be undone.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete-invoice">Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground" onClick={() => deleteId && deleteMutation.mutate(deleteId)} data-testid="button-confirm-delete-invoice">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
