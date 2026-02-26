import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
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
import { Plus, Search, Users, MoreHorizontal, Pencil, Trash2, Mail, Phone } from "lucide-react";

const STATUS_FILTERS: { label: string; value: ClientStatus | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Prospect", value: "prospect" },
  { label: "Client", value: "client" },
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
    <div className="flex flex-col gap-6 p-6 max-w-5xl mx-auto w-full">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight" data-testid="text-clients-title">Clients</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{isLoading ? "Loading..." : `${clients?.length ?? 0} total clients`}</p>
        </div>
        <Button size="sm" onClick={openCreate} data-testid="button-new-client">
          <Plus className="w-4 h-4" />
          New Client
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <Input placeholder="Search clients..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" data-testid="input-search-clients" />
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {STATUS_FILTERS.map((f) => (
            <Button key={f.value} variant={statusFilter === f.value ? "secondary" : "ghost"} size="sm" onClick={() => setStatusFilter(f.value)} data-testid={`filter-client-${f.value}`} className="text-xs">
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
                <div className="flex-1 min-w-0"><Skeleton className="h-4 w-40 mb-1.5" /><Skeleton className="h-3 w-32" /></div>
                <Skeleton className="h-5 w-16 shrink-0" /><Skeleton className="h-4 w-24 shrink-0 hidden sm:block" /><Skeleton className="h-8 w-8 rounded-md shrink-0" />
              </div>
            ))}
          </CardContent>
        ) : filtered.length === 0 ? (
          <CardContent className="py-20 text-center">
            <div className="flex flex-col items-center gap-3">
              <div className="p-3 rounded-full bg-muted"><Users className="w-5 h-5 text-muted-foreground" /></div>
              <p className="text-sm font-medium">{search || statusFilter !== "all" ? "No clients match your filters" : "No clients yet"}</p>
              <p className="text-xs text-muted-foreground">{search || statusFilter !== "all" ? "Try adjusting your search or filter" : "Add your first client to get started"}</p>
              {!search && statusFilter === "all" && (
                <Button size="sm" className="mt-1" onClick={openCreate} data-testid="button-create-first-client"><Plus className="w-4 h-4" />Add Client</Button>
              )}
            </div>
          </CardContent>
        ) : (
          <>
            <div className="hidden sm:flex items-center gap-4 px-5 py-2.5 border-b border-border bg-muted/40">
              <p className="flex-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">Client</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide w-20">Status</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide w-36">Contact</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide w-28">Added</p>
              <div className="w-8" />
            </div>
            <CardContent className="p-0 divide-y divide-border">
              {filtered.map((client) => (
                <div key={client.id} className="flex items-center gap-4 px-5 py-4 hover-elevate" data-testid={`row-client-${client.id}`}>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{client.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{client.company || client.email}</p>
                  </div>
                  <div className="shrink-0 w-20"><ClientStatusBadge status={client.status} /></div>
                  <div className="shrink-0 w-36 hidden sm:flex flex-col gap-0.5">
                    <p className="text-xs text-muted-foreground flex items-center gap-1"><Mail className="w-3 h-3" />{client.email}</p>
                    {client.phone && <p className="text-xs text-muted-foreground flex items-center gap-1"><Phone className="w-3 h-3" />{client.phone}</p>}
                  </div>
                  <p className="text-xs text-muted-foreground shrink-0 w-28 hidden sm:block">{formatDate(client.createdAt)}</p>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="shrink-0" data-testid={`menu-client-${client.id}`}><MoreHorizontal className="w-4 h-4" /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-40">
                      <DropdownMenuItem onClick={() => openEdit(client)} data-testid={`action-edit-client-${client.id}`}><Pencil className="w-3.5 h-3.5 mr-2" />Edit</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => setDeleteId(client.id)} data-testid={`action-delete-client-${client.id}`}><Trash2 className="w-3.5 h-3.5 mr-2" />Delete</DropdownMenuItem>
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
                  <SelectItem value="prospect">Prospect</SelectItem>
                  <SelectItem value="client">Client</SelectItem>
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
