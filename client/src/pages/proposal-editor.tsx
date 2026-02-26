import { useEffect, useState } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatusBadge } from "@/components/status-badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import type { Proposal, LineItem, Client } from "@shared/schema";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Send,
  Save,
  Eye,
  Copy,
  Check,
} from "lucide-react";
import { Link } from "wouter";
import { v4 as uuidv4 } from "uuid";

const formSchema = z.object({
  title: z.string().min(1, "Title is required"),
  clientName: z.string().min(1, "Client name is required"),
  clientEmail: z.string().email("Invalid email address"),
  notes: z.string().default(""),
});

type FormValues = z.infer<typeof formSchema>;

function LineItemRow({
  item,
  index,
  onChange,
  onRemove,
}: {
  item: LineItem;
  index: number;
  onChange: (updated: LineItem) => void;
  onRemove: () => void;
}) {
  const handleChange = (field: keyof LineItem, raw: string) => {
    const num = parseFloat(raw) || 0;
    const updated = { ...item, [field]: field === "description" ? raw : num };
    if (field === "quantity" || field === "rate") {
      updated.amount = updated.quantity * updated.rate;
    }
    onChange(updated);
  };

  return (
    <div
      className="grid grid-cols-[1fr_80px_100px_100px_36px] gap-3 items-center"
      data-testid={`line-item-${index}`}
    >
      <Input
        placeholder="Description"
        value={item.description}
        onChange={(e) => handleChange("description", e.target.value)}
        data-testid={`input-description-${index}`}
      />
      <Input
        type="number"
        placeholder="Qty"
        min={0}
        value={item.quantity || ""}
        onChange={(e) => handleChange("quantity", e.target.value)}
        data-testid={`input-quantity-${index}`}
      />
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">$</span>
        <Input
          type="number"
          placeholder="Rate"
          min={0}
          value={item.rate || ""}
          onChange={(e) => handleChange("rate", e.target.value)}
          className="pl-6"
          data-testid={`input-rate-${index}`}
        />
      </div>
      <p className="text-sm font-medium text-right pr-1">{formatCurrency(item.amount)}</p>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={onRemove}
        className="text-muted-foreground"
        data-testid={`button-remove-item-${index}`}
      >
        <Trash2 className="w-4 h-4" />
      </Button>
    </div>
  );
}

export default function ProposalEditor() {
  const [, setLocation] = useLocation();
  const [matchEdit, paramsEdit] = useRoute("/proposals/:id/edit");
  const isNew = !matchEdit;
  const proposalId = paramsEdit?.id;

  const [lineItems, setLineItems] = useState<LineItem[]>([]);
  const [copied, setCopied] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  const { toast } = useToast();

  const { data: proposal, isLoading } = useQuery<Proposal>({
    queryKey: ["/api/proposals", proposalId],
    enabled: !!proposalId,
  });

  const { data: clientsList } = useQuery<Client[]>({
    queryKey: ["/api/clients"],
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      clientName: "",
      clientEmail: "",
      notes: "",
    },
  });

  useEffect(() => {
    if (proposal) {
      form.reset({
        title: proposal.title,
        clientName: proposal.clientName,
        clientEmail: proposal.clientEmail,
        notes: proposal.notes ?? "",
      });
      setLineItems((proposal.lineItems as LineItem[]) ?? []);
      if (proposal.clientId) setSelectedClientId(proposal.clientId);
    }
  }, [proposal]);

  const activeClients = (clientsList ?? []).filter((c) => c.status !== "inactive");

  const handleClientSelect = (clientId: string) => {
    setSelectedClientId(clientId);
    if (clientId === "__manual__") return;
    const client = activeClients.find((c) => c.id === clientId);
    if (client) {
      form.setValue("clientName", client.name, { shouldValidate: true });
      form.setValue("clientEmail", client.email, { shouldValidate: true });
    }
  };

  const total = lineItems.reduce((sum, item) => sum + (item.amount || 0), 0);

  const createMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/proposals", data),
    onSuccess: async (res: any) => {
      const created = await res.json();
      queryClient.invalidateQueries({ queryKey: ["/api/proposals"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
      toast({ title: "Proposal created" });
      setLocation(`/proposals/${created.id}/edit`);
    },
    onError: () => {
      toast({ title: "Failed to create proposal", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: any) => apiRequest("PATCH", `/api/proposals/${proposalId}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/proposals"] });
      queryClient.invalidateQueries({ queryKey: ["/api/proposals", proposalId] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
      toast({ title: "Proposal saved" });
    },
    onError: () => {
      toast({ title: "Failed to save proposal", variant: "destructive" });
    },
  });

  const sendMutation = useMutation({
    mutationFn: () => apiRequest("POST", `/api/proposals/${proposalId}/send`),
    onSuccess: async (res: any) => {
      const updated = await res.json();
      queryClient.invalidateQueries({ queryKey: ["/api/proposals"] });
      queryClient.invalidateQueries({ queryKey: ["/api/proposals", proposalId] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
      toast({ title: "Proposal sent!", description: "Client link is now active." });
    },
    onError: () => {
      toast({ title: "Failed to send", variant: "destructive" });
    },
  });

  const createAndSendMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/proposals", data);
      const created = await res.json();
      await apiRequest("POST", `/api/proposals/${created.id}/send`);
      return created;
    },
    onSuccess: (created: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/proposals"] });
      queryClient.invalidateQueries({ queryKey: ["/api/invoices"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
      toast({ title: "Proposal sent!", description: "Client link is now active and invoice created." });
      setLocation(`/proposals/${created.id}/edit`);
    },
    onError: () => {
      toast({ title: "Failed to create & send proposal", variant: "destructive" });
    },
  });

  const buildPayload = (values: FormValues) => {
    const clientId = selectedClientId && selectedClientId !== "__manual__" ? selectedClientId : undefined;
    return { ...values, clientId, lineItems, total };
  };

  const onSubmit = (values: FormValues) => {
    const payload = buildPayload(values);
    if (isNew) {
      createMutation.mutate(payload);
    } else {
      updateMutation.mutate(payload);
    }
  };

  const onCreateAndSend = () => {
    form.handleSubmit((values) => {
      const payload = buildPayload(values);
      createAndSendMutation.mutate(payload);
    })();
  };

  const addLineItem = () => {
    setLineItems((prev) => [
      ...prev,
      { id: uuidv4(), description: "", quantity: 1, rate: 0, amount: 0 },
    ]);
  };

  const removeLineItem = (index: number) => {
    setLineItems((prev) => prev.filter((_, i) => i !== index));
  };

  const updateLineItem = (index: number, updated: LineItem) => {
    setLineItems((prev) => prev.map((item, i) => (i === index ? updated : item)));
  };

  const copyClientLink = () => {
    if (!proposal?.clientToken) return;
    const url = `${window.location.origin}/view/${proposal.clientToken}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast({ title: "Link copied to clipboard" });
  };

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6 p-6 max-w-3xl mx-auto w-full">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full rounded-lg" />
      </div>
    );
  }

  const isReadOnly = proposal?.status === "accepted" || proposal?.status === "declined";

  return (
    <div className="flex flex-col gap-6 p-6 max-w-3xl mx-auto w-full">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <Link href="/proposals">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-semibold tracking-tight" data-testid="text-editor-title">
                {isNew ? "New Proposal" : (proposal?.title || "Edit Proposal")}
              </h1>
              {proposal && <StatusBadge status={proposal.status} />}
            </div>
            {proposal && (
              <p className="text-xs text-muted-foreground mt-0.5">
                Created {formatDate(proposal.createdAt)}
                {proposal.sentAt && ` · Sent ${formatDate(proposal.sentAt)}`}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {proposal?.clientToken && (
            <>
              <Link href={`/view/${proposal.clientToken}`}>
                <Button variant="outline" size="sm" data-testid="button-preview-client">
                  <Eye className="w-4 h-4" />
                  Preview
                </Button>
              </Link>
              <Button variant="outline" size="sm" onClick={copyClientLink} data-testid="button-copy-link">
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? "Copied!" : "Copy Link"}
              </Button>
            </>
          )}
          {!isNew && proposal?.status === "draft" && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => sendMutation.mutate()}
              disabled={sendMutation.isPending}
              data-testid="button-send-proposal"
            >
              <Send className="w-4 h-4" />
              Send to Client
            </Button>
          )}
          {isNew && (
            <Button
              variant="outline"
              size="sm"
              onClick={onCreateAndSend}
              disabled={createAndSendMutation.isPending}
              data-testid="button-create-and-send"
            >
              <Send className="w-4 h-4" />
              Create & Send
            </Button>
          )}
          {!isReadOnly && (
            <Button
              size="sm"
              onClick={form.handleSubmit(onSubmit)}
              disabled={createMutation.isPending || updateMutation.isPending}
              data-testid="button-save-proposal"
            >
              <Save className="w-4 h-4" />
              {isNew ? "Create" : "Save"}
            </Button>
          )}
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-5">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                Proposal Details
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Proposal Title</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g. Website Redesign for Acme Corp"
                        {...field}
                        disabled={isReadOnly}
                        data-testid="input-title"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {!isReadOnly && activeClients.length > 0 && (
                <div>
                  <label className="text-sm font-medium leading-none mb-2 block">Client</label>
                  <Select
                    value={selectedClientId}
                    onValueChange={handleClientSelect}
                    data-testid="select-client"
                  >
                    <SelectTrigger data-testid="select-client-trigger">
                      <SelectValue placeholder="Select a client or enter manually" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__manual__">Enter manually</SelectItem>
                      {activeClients.map((c) => (
                        <SelectItem key={c.id} value={c.id} data-testid={`option-client-${c.id}`}>
                          {c.name} ({c.email})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="clientName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Client Name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Acme Corporation"
                          {...field}
                          disabled={isReadOnly}
                          data-testid="input-client-name"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="clientEmail"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Client Email</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="client@example.com"
                          type="email"
                          {...field}
                          disabled={isReadOnly}
                          data-testid="input-client-email"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                Line Items
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {lineItems.length > 0 && (
                <div className="grid grid-cols-[1fr_80px_100px_100px_36px] gap-3 mb-1">
                  {["Description", "Qty", "Rate", "Amount", ""].map((h) => (
                    <p key={h} className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      {h}
                    </p>
                  ))}
                </div>
              )}

              {lineItems.map((item, index) => (
                <LineItemRow
                  key={item.id}
                  item={item}
                  index={index}
                  onChange={(updated) => !isReadOnly && updateLineItem(index, updated)}
                  onRemove={() => !isReadOnly && removeLineItem(index)}
                />
              ))}

              {lineItems.length === 0 && (
                <div className="py-8 text-center">
                  <p className="text-sm text-muted-foreground">No line items yet</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Add items to build your proposal</p>
                </div>
              )}

              {!isReadOnly && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addLineItem}
                  className="mt-1 self-start"
                  data-testid="button-add-line-item"
                >
                  <Plus className="w-4 h-4" />
                  Add Line Item
                </Button>
              )}

              {lineItems.length > 0 && (
                <>
                  <Separator className="my-2" />
                  <div className="flex justify-end">
                    <div className="flex flex-col gap-1 text-right min-w-[180px]">
                      <div className="flex justify-between gap-8">
                        <span className="text-sm text-muted-foreground">Subtotal</span>
                        <span className="text-sm">{formatCurrency(total)}</span>
                      </div>
                      <div className="flex justify-between gap-8 font-semibold text-base mt-1">
                        <span>Total</span>
                        <span data-testid="text-total">{formatCurrency(total)}</span>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                Notes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Textarea
                        placeholder="Any additional terms, conditions, or notes for the client..."
                        className="min-h-[100px] resize-none"
                        {...field}
                        disabled={isReadOnly}
                        data-testid="textarea-notes"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {!isReadOnly && (
            <div className="flex justify-end gap-2">
              <Link href="/proposals">
                <Button type="button" variant="outline" size="sm" data-testid="button-cancel">
                  Cancel
                </Button>
              </Link>
              <Button
                type="submit"
                size="sm"
                disabled={createMutation.isPending || updateMutation.isPending}
                data-testid="button-submit-proposal"
              >
                <Save className="w-4 h-4" />
                {isNew ? "Create Proposal" : "Save Changes"}
              </Button>
            </div>
          )}
        </form>
      </Form>
    </div>
  );
}
