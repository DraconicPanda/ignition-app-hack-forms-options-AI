import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { ClientStatusBadge } from "@/components/client-status-badge";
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
import { formatDate } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import type { Client, ClientStatus } from "@shared/schema";
import { Plus, Search, Users, MoreVertical, Pencil, Trash2, Filter, FileText, CreditCard, Archive } from "lucide-react";
import { Link } from "wouter";

const STATUS_FILTERS: { label: string; value: ClientStatus | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Leads", value: "prospect" },
  { label: "Active", value: "client" },
  { label: "Inactive", value: "inactive" },
];

const EMPTY_FORM = { name: "", email: "", company: "", phone: "", status: "prospect" as ClientStatus, notes: "" };

export default function Clients() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ClientStatus | "all">("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const { toast } = useToast();

  const { data: clients, isLoading } = useQuery<Client[]>({ queryKey: ["/api/clients"] });

  const createMutation = useMutation({
    mutationFn: (data: typeof EMPTY_FORM) => apiRequest("POST", "/api/clients", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clients"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
      toast({ title: "Client created" });
      closeDialog();
    },
    onError: () => toast({ title: "Failed to create client", variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: typeof EMPTY_FORM }) => apiRequest("PATCH", `/api/clients/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clients"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
      toast({ title: "Client updated" });
      closeDialog();
    },
    onError: () => toast({ title: "Failed to update client", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/clients/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clients"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
      toast({ title: "Client deleted" });
      setDeleteId(null);
    },
    onError: () => toast({ title: "Failed to delete client", variant: "destructive" }),
  });

  const openCreate = () => { setEditingClient(null); setForm(EMPTY_FORM); setDialogOpen(true); };
  const openEdit = (c: Client) => { setEditingClient(c); setForm({ name: c.name, email: c.email, company: c.company, phone: c.phone, status: c.status as ClientStatus, notes: c.notes }); setDialogOpen(true); };
  const closeDialog = () => { setDialogOpen(false); setEditingClient(null); setForm(EMPTY_FORM); };

  const handleSubmit = () => {
    if (!form.name || !form.email) return toast({ title: "Name and email are required", variant: "destructive" });
    if (editingClient) {
      updateMutation.mutate({ id: editingClient.id, data: form });
    } else {
      createMutation.mutate(form);
    }
  };

  const filtered = (clients ?? []).filter((c) => {
    const matchStatus = statusFilter === "all" || c.status === statusFilter;
    const matchSearch = !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase()) || c.company.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-border">
        <h1 className="text-xl font-semibold tracking-tight" data-testid="text-clients-title">Clients</h1>
        <div className="flex items-center gap-2">
          <Link href="/proposals/new">
            <Button variant="outline" size="sm" data-testid="button-export-clients">
              Export
            </Button>
          </Link>
          <Button size="sm" onClick={openCreate} data-testid="button-new-client" className="bg-primary">
            <Plus className="w-4 h-4" />
            New client
          </Button>
        </div>
      </div>

      <div className="border-b border-border">
        <div className="px-6 pt-3">
          <div className="flex items-center gap-1">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.value}
                onClick={() => setStatusFilter(f.value)}
                className={`px-3 py-2 text-sm font-medium transition-colors relative ${
                  statusFilter === f.value
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                data-testid={`filter-client-${f.value}`}
              >
                {f.label}
                {statusFilter === f.value && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-t" />
                )}
              </button>
            ))}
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
              data-testid="input-search-clients"
            />
          </div>
          <Button variant="outline" size="sm" className="gap-1.5 text-muted-foreground">
            <Filter className="w-3.5 h-3.5" />
            Filters
          </Button>
          <span className="text-sm text-muted-foreground" data-testid="text-result-count">
            {filtered.length} result{filtered.length !== 1 ? "s" : ""}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/proposals/new">
            <Button variant="outline" size="sm" className="gap-1.5 text-muted-foreground" data-testid="button-create-proposal-from-clients">
              <FileText className="w-3.5 h-3.5" />
              Create proposal
            </Button>
          </Link>
          <Button variant="outline" size="sm" className="gap-1.5 text-muted-foreground" data-testid="button-request-payment">
            <CreditCard className="w-3.5 h-3.5" />
            Request payment method
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5 text-muted-foreground" data-testid="button-archive">
            <Archive className="w-3.5 h-3.5" />
            Archive
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        {isLoading ? (
          <div className="divide-y divide-border">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="grid grid-cols-[1fr_100px_1fr_120px_auto] items-center gap-4 px-6 py-3.5">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-5 w-16" />
                <div><Skeleton className="h-4 w-36 mb-1" /><Skeleton className="h-3 w-44" /></div>
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-4" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center">
            <div className="flex flex-col items-center gap-3">
              <div className="p-3 rounded-full bg-muted"><Users className="w-5 h-5 text-muted-foreground" /></div>
              <p className="text-sm font-medium">{search || statusFilter !== "all" ? "No clients match your filters" : "No clients yet"}</p>
              <p className="text-xs text-muted-foreground">{search || statusFilter !== "all" ? "Try adjusting your search or filter" : "Add your first client to get started"}</p>
              {!search && statusFilter === "all" && (
                <Button size="sm" className="mt-1" onClick={openCreate} data-testid="button-create-first-client"><Plus className="w-4 h-4" />Add Client</Button>
              )}
            </div>
          </div>
        ) : (
          <div>
            <div className="grid grid-cols-[1fr_100px_1fr_140px_auto] items-center gap-4 px-6 py-2.5 border-b border-border bg-muted/30">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Client</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Primary Contact</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Activity</p>
              <div className="w-6" />
            </div>
            <div className="divide-y divide-border">
              {filtered.map((client) => (
                <div
                  key={client.id}
                  role="button"
                  tabIndex={0}
                  className="grid grid-cols-[1fr_100px_1fr_140px_auto] items-center gap-4 px-6 py-3 hover:bg-muted/20 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  data-testid={`row-client-${client.id}`}
                  onClick={() => openEdit(client)}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openEdit(client); } }}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{client.name}</p>
                  </div>
                  <div>
                    <ClientStatusBadge status={client.status} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm truncate">{client.company || client.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{client.email}</p>
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">Created</p>
                    <p className="text-xs text-muted-foreground">{formatDate(client.createdAt)}</p>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="shrink-0"
                        onClick={(e) => e.stopPropagation()}
                        data-testid={`menu-client-${client.id}`}
                      >
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-40">
                      <DropdownMenuItem onClick={() => openEdit(client)} data-testid={`action-edit-client-${client.id}`}>
                        <Pencil className="w-3.5 h-3.5 mr-2" />Edit
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => setDeleteId(client.id)} data-testid={`action-delete-client-${client.id}`}>
                        <Trash2 className="w-3.5 h-3.5 mr-2" />Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={(open) => { if (!open) closeDialog(); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingClient ? "Edit Client" : "New Client"}</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-2">
            <div className="flex flex-col gap-1.5"><Label>Name *</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full name or company" data-testid="input-client-name" /></div>
            <div className="flex flex-col gap-1.5"><Label>Email *</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="client@example.com" data-testid="input-client-email" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5"><Label>Company</Label><Input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Company name" data-testid="input-client-company" /></div>
              <div className="flex flex-col gap-1.5"><Label>Phone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="(555) 000-0000" data-testid="input-client-phone" /></div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v as ClientStatus })}>
                <SelectTrigger data-testid="select-client-status"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="prospect">Lead</SelectItem>
                  <SelectItem value="client">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5"><Label>Notes</Label><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Any notes about this client..." className="resize-none min-h-[80px]" data-testid="textarea-client-notes" /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog} data-testid="button-cancel-client">Cancel</Button>
            <Button onClick={handleSubmit} disabled={createMutation.isPending || updateMutation.isPending} data-testid="button-save-client">
              {editingClient ? "Save Changes" : "Create Client"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Delete Client</AlertDialogTitle><AlertDialogDescription>This action cannot be undone. The client record will be permanently deleted.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete-client">Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground" onClick={() => deleteId && deleteMutation.mutate(deleteId)} data-testid="button-confirm-delete-client">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
