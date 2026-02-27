import { useEffect, useState, useMemo } from "react";
import { useRoute, useLocation, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import { SERVICES_DATA } from "@/data/services-data";
import type { Proposal, Client } from "@shared/schema";
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Pencil,
  ExternalLink,
  Check,
  X,
  Plus,
  MoreVertical,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Link as LinkIcon,
  Image,
  Undo2,
  Redo2,
  CreditCard,
  Building2,
  RefreshCw,
  FileText,
  Zap,
  Star,
  Save,
  Send,
  Eye,
  Copy,
  Paperclip,
  Sparkles,
  Loader2,
} from "lucide-react";

const STEPS = [
  { num: 1, label: "General" },
  { num: 2, label: "Services" },
  { num: 3, label: "Payments" },
  { num: 4, label: "Terms" },
  { num: 5, label: "Documents" },
  { num: 6, label: "Presentation" },
  { num: 7, label: "Send" },
];

interface ProposalService {
  id: string;
  name: string;
  priceType: string;
  price: number;
  quantity: number;
  billingMode: string;
  billingFrequency: string;
  optional: boolean;
}

interface DocumentItem {
  id: string;
  name: string;
  mustSign: boolean;
}

function stripHtml(html: string): string {
  if (!html) return "";
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>\s*/gi, "\n\n")
    .replace(/<p>/gi, "")
    .replace(/<\/ul>\s*/gi, "\n")
    .replace(/<ul>/gi, "")
    .replace(/<\/li>/gi, "\n")
    .replace(/<li>/gi, "  • ")
    .replace(/<[^>]+>/g, "")
    .replace(/\t/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export default function ProposalEditor() {
  const [, setLocation] = useLocation();
  const [matchEdit, paramsEdit] = useRoute("/proposals/:id/edit");
  const isNew = !matchEdit;
  const proposalId = paramsEdit?.id;
  const { toast } = useToast();

  const searchParams = new URLSearchParams(window.location.search);
  const fromResponseId = searchParams.get("fromResponse");

  const [currentStep, setCurrentStep] = useState(1);
  const [proposalName, setProposalName] = useState("Untitled Proposal");
  const [isEditingName, setIsEditingName] = useState(false);
  const [autoExpires, setAutoExpires] = useState(true);
  const [expiryDays, setExpiryDays] = useState("14");
  const [selectedClientId, setSelectedClientId] = useState("");
  const [clientSearch, setClientSearch] = useState("");
  const [startDateMode, setStartDateMode] = useState<"acceptance" | "specific">("acceptance");
  const [contractLength, setContractLength] = useState("12 months");
  const [services, setServices] = useState<ProposalService[]>([]);
  const [showServiceDropdown, setShowServiceDropdown] = useState(false);
  const [showServiceTypeModal, setShowServiceTypeModal] = useState(false);
  const [showProposalOptions, setShowProposalOptions] = useState(false);
  const [priceInsightsEnabled, setPriceInsightsEnabled] = useState(true);
  const [taxRatesEnabled, setTaxRatesEnabled] = useState(false);
  const [creditCardEnabled, setCreditCardEnabled] = useState(true);
  const [achEnabled, setAchEnabled] = useState(true);
  const [requirePayment, setRequirePayment] = useState(true);
  const [termsTemplate, setTermsTemplate] = useState("Industry Standard Engagement Terms");
  const [documents, setDocuments] = useState<DocumentItem[]>([
    { id: "1", name: "Sample Doc", mustSign: true },
  ]);
  const [emailExpanded, setEmailExpanded] = useState(false);
  const [landingExpanded, setLandingExpanded] = useState(false);
  const [introExpanded, setIntroExpanded] = useState(false);
  const [pricingExpanded, setPricingExpanded] = useState(false);
  const [nextStepsExpanded, setNextStepsExpanded] = useState(false);
  const [presentationTab, setPresentationTab] = useState<"email" | "proposal">("email");
  const [copied, setCopied] = useState(false);
  const [formResponseContext, setFormResponseContext] = useState<string>("");

  const { data: proposal, isLoading } = useQuery<Proposal>({
    queryKey: ["/api/proposals", proposalId],
    enabled: !!proposalId,
  });

  const { data: clientsList } = useQuery<Client[]>({
    queryKey: ["/api/clients"],
  });

  const { data: formResponseData } = useQuery<{ response: any; form: any }>({
    queryKey: ["/api/forms/responses", fromResponseId],
    enabled: !!fromResponseId,
  });

  useEffect(() => {
    if (formResponseData && fromResponseId) {
      const { response, form } = formResponseData;
      if (form && response) {
        if (!response.completed) {
          toast({
            title: "Incomplete response",
            description: "This form response is not yet completed. AI suggestions may be less accurate.",
            variant: "destructive",
          });
        }

        const clientName = response.answers?.tx2 || response.answers?.q1 || "";
        if (clientName) {
          setProposalName(`${form.name} — ${clientName}`);
        } else {
          setProposalName(`${form.name} Proposal`);
        }

        const contextParts: string[] = [];
        contextParts.push(`Form: ${form.name}`);
        if (form.description) contextParts.push(`Description: ${form.description}`);
        contextParts.push("Client responses:");
        for (const q of form.questions || []) {
          const answer = response.answers?.[q.id];
          if (answer) {
            const displayAnswer = Array.isArray(answer) ? answer.join(", ") : answer;
            contextParts.push(`  Q: ${q.question}`);
            contextParts.push(`  A: ${displayAnswer}`);
          }
        }
        setFormResponseContext(contextParts.join("\n"));

        toast({
          title: "Form response loaded",
          description: `Creating proposal from "${form.name}" response. Use AI Suggest in the Services step to auto-populate services based on their answers.`,
        });
      }
    }
  }, [formResponseData, fromResponseId]);

  useEffect(() => {
    if (proposal) {
      setProposalName(proposal.title);
      setSelectedClientId(proposal.clientId || "");
      if (proposal.lineItems && proposal.lineItems.length > 0) {
        const hydratedServices: ProposalService[] = proposal.lineItems.map((li: any) => ({
          id: li.id,
          name: li.description,
          priceType: "Fixed",
          price: li.rate || li.amount,
          quantity: li.quantity || 1,
          billingMode: "Automatic",
          billingFrequency: li.quantity > 1 ? "monthly" : "one_time",
          optional: false,
        }));
        setServices(hydratedServices);
      }
    }
  }, [proposal]);

  const activeClients = (clientsList ?? []).filter((c) => c.status !== "inactive");

  const total = useMemo(() => {
    return services.reduce((sum, s) => sum + s.price * s.quantity, 0);
  }, [services]);

  const monthlyServices = services.filter((s) => s.billingFrequency === "monthly");
  const oneTimeServices = services.filter((s) => s.billingFrequency === "one_time");

  const monthlyTotal = monthlyServices.reduce((sum, s) => sum + s.price * s.quantity, 0);
  const oneTimeTotal = oneTimeServices.reduce((sum, s) => sum + s.price * s.quantity, 0);

  const today = new Date();
  const contractStart = today.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const contractEnd = new Date(today.getFullYear() + 1, today.getMonth(), today.getDate()).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/proposals"] });
      queryClient.invalidateQueries({ queryKey: ["/api/proposals", proposalId] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
      toast({ title: "Proposal sent!", description: "Client link is now active." });
    },
    onError: () => {
      toast({ title: "Failed to send", variant: "destructive" });
    },
  });

  const buildPayload = () => {
    const client = activeClients.find((c: Client) => c.id === selectedClientId);
    return {
      title: proposalName,
      clientId: selectedClientId || undefined,
      clientName: client?.name || "Unknown Client",
      clientEmail: client?.email || "",
      lineItems: services.map((s) => ({
        id: s.id,
        description: s.name,
        quantity: s.quantity,
        rate: s.price,
        amount: s.price * s.quantity,
      })),
      total,
      notes: "",
    };
  };

  const handleSave = () => {
    const payload = buildPayload();
    if (isNew) {
      createMutation.mutate(payload);
    } else {
      updateMutation.mutate(payload);
    }
  };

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

  const handleCreateAndSend = () => {
    const payload = buildPayload();
    createAndSendMutation.mutate(payload);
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
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gray-50" data-testid="proposal-editor">
      <div className="flex items-center justify-between px-6 py-2.5 bg-white border-b border-gray-200 min-h-[48px]">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">New proposal</span>
          <span className="text-sm text-gray-300">·</span>
          {isEditingName ? (
            <Input
              value={proposalName}
              onChange={(e) => setProposalName(e.target.value)}
              onBlur={() => setIsEditingName(false)}
              onKeyDown={(e) => e.key === "Enter" && setIsEditingName(false)}
              className="h-7 w-64 text-sm font-medium"
              autoFocus
              data-testid="input-proposal-name-edit"
            />
          ) : (
            <button
              onClick={() => setIsEditingName(true)}
              className="flex items-center gap-1.5 text-sm font-medium text-gray-900 hover:text-gray-700"
              data-testid="button-edit-name"
            >
              {proposalName}
              <Pencil className="w-3 h-3 text-gray-400" />
            </button>
          )}
          <Badge className="bg-green-500 text-white text-[10px] px-1.5 py-0 font-medium rounded" data-testid="badge-new">
            {proposal?.status === "draft" ? "Draft" : proposal?.status === "sent" ? "Sent" : "New"}
          </Badge>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            No attached deal
            <button className="text-indigo-600 font-medium hover:underline" data-testid="button-attach-deal">Attach</button>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            Not saved
          </div>
          {proposal?.clientToken && (
            <Link href={`/view/${proposal.clientToken}`}>
              <Button variant="outline" size="sm" className="h-7 text-xs gap-1" data-testid="button-preview">
                Preview <ExternalLink className="w-3 h-3" />
              </Button>
            </Link>
          )}
          {!proposal?.clientToken && (
            <Button variant="outline" size="sm" className="h-7 text-xs gap-1" data-testid="button-preview">
              Preview <ExternalLink className="w-3 h-3" />
            </Button>
          )}
          <Button variant="outline" size="sm" className="h-7 text-xs" data-testid="button-templates">
            Templates
            <ChevronDown className="w-3 h-3 ml-1" />
          </Button>
          <div className="flex items-center">
            <Button
              variant="outline"
              size="sm"
              className="h-7 text-xs rounded-r-none border-r-0"
              onClick={handleSave}
              disabled={createMutation.isPending || updateMutation.isPending}
              data-testid="button-save-close"
            >
              Save & close
            </Button>
            <Button variant="outline" size="sm" className="h-7 px-1.5 rounded-l-none" data-testid="button-save-dropdown">
              <ChevronDown className="w-3 h-3" />
            </Button>
          </div>
        </div>
      </div>

      {formResponseContext && (
        <div className="px-6 py-3 bg-blue-50 border-b border-blue-200 flex items-center gap-3" data-testid="banner-form-response">
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100">
            <Zap className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-blue-900">Proposal created from form response</p>
            <p className="text-xs text-blue-700">Navigate to the Services step and click "AI Suggest Services" to auto-populate services based on the client's inquiry answers.</p>
          </div>
        </div>
      )}

      <div className="flex items-center px-6 py-2 bg-white border-b border-gray-200 gap-0">
        {STEPS.map((step, i) => (
          <button
            key={step.num}
            onClick={() => setCurrentStep(step.num)}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors ${
              currentStep === step.num
                ? "text-indigo-600"
                : "text-gray-400 hover:text-gray-600"
            }`}
            data-testid={`step-${step.label.toLowerCase()}`}
          >
            <span
              className={`flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-bold ${
                currentStep === step.num
                  ? "bg-indigo-600 text-white"
                  : "bg-gray-200 text-gray-500"
              }`}
            >
              {step.num}
            </span>
            {step.label}
            {i < STEPS.length - 1 && (
              <div className="w-16 h-px bg-gray-200 ml-2" />
            )}
          </button>
        ))}

        <div className="ml-auto flex items-center gap-2">
          {currentStep > 1 && (
            <Button
              variant="outline"
              size="sm"
              className="h-8 px-3 text-xs"
              onClick={() => setCurrentStep(currentStep - 1)}
              data-testid="button-prev-step"
            >
              <ChevronLeft className="w-3 h-3" />
            </Button>
          )}
          <Button
            size="sm"
            className="h-8 px-4 text-xs bg-green-600 hover:bg-green-700 text-white"
            onClick={() => {
              if (currentStep < 7) setCurrentStep(currentStep + 1);
            }}
            data-testid="button-next-step"
          >
            {currentStep === 7 ? "Send" : "Next"}
            {currentStep < 7 && <ChevronRight className="w-3 h-3 ml-1" />}
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {currentStep === 1 && (
          <GeneralStep
            proposalName={proposalName}
            setProposalName={setProposalName}
            autoExpires={autoExpires}
            setAutoExpires={setAutoExpires}
            expiryDays={expiryDays}
            setExpiryDays={setExpiryDays}
            clientSearch={clientSearch}
            setClientSearch={setClientSearch}
            selectedClientId={selectedClientId}
            setSelectedClientId={setSelectedClientId}
            activeClients={activeClients}
            startDateMode={startDateMode}
            setStartDateMode={setStartDateMode}
            contractLength={contractLength}
            setContractLength={setContractLength}
            contractStart={contractStart}
            contractEnd={contractEnd}
          />
        )}
        {currentStep === 2 && (
          <ServicesStep
            services={services}
            setServices={setServices}
            showServiceDropdown={showServiceDropdown}
            setShowServiceDropdown={setShowServiceDropdown}
            showServiceTypeModal={showServiceTypeModal}
            setShowServiceTypeModal={setShowServiceTypeModal}
            showProposalOptions={showProposalOptions}
            setShowProposalOptions={setShowProposalOptions}
            priceInsightsEnabled={priceInsightsEnabled}
            setPriceInsightsEnabled={setPriceInsightsEnabled}
            taxRatesEnabled={taxRatesEnabled}
            setTaxRatesEnabled={setTaxRatesEnabled}
            proposalName={proposalName}
            clientName={clientsList?.find((c: Client) => c.id === selectedClientId)?.name || ""}
            formResponseContext={formResponseContext}
          />
        )}
        {currentStep === 3 && (
          <PaymentsStep
            creditCardEnabled={creditCardEnabled}
            setCreditCardEnabled={setCreditCardEnabled}
            achEnabled={achEnabled}
            setAchEnabled={setAchEnabled}
            requirePayment={requirePayment}
            setRequirePayment={setRequirePayment}
          />
        )}
        {currentStep === 4 && (
          <TermsStep
            termsTemplate={termsTemplate}
            setTermsTemplate={setTermsTemplate}
          />
        )}
        {currentStep === 5 && (
          <DocumentsStep
            documents={documents}
            setDocuments={setDocuments}
          />
        )}
        {currentStep === 6 && (
          <PresentationStep
            emailExpanded={emailExpanded}
            setEmailExpanded={setEmailExpanded}
            landingExpanded={landingExpanded}
            setLandingExpanded={setLandingExpanded}
            introExpanded={introExpanded}
            setIntroExpanded={setIntroExpanded}
            pricingExpanded={pricingExpanded}
            setPricingExpanded={setPricingExpanded}
            nextStepsExpanded={nextStepsExpanded}
            setNextStepsExpanded={setNextStepsExpanded}
            presentationTab={presentationTab}
            setPresentationTab={setPresentationTab}
            monthlyServices={monthlyServices}
            oneTimeServices={oneTimeServices}
            monthlyTotal={monthlyTotal}
            oneTimeTotal={oneTimeTotal}
          />
        )}
        {currentStep === 7 && (
          <SendStep
            proposalName={proposalName}
            isNew={isNew}
            proposalId={proposalId}
            proposal={proposal}
            handleSave={handleSave}
            handleCreateAndSend={handleCreateAndSend}
            sendMutation={sendMutation}
            createAndSendMutation={createAndSendMutation}
          />
        )}
      </div>

    </div>
  );
}

function GeneralStep({
  proposalName, setProposalName,
  autoExpires, setAutoExpires,
  expiryDays, setExpiryDays,
  clientSearch, setClientSearch,
  selectedClientId, setSelectedClientId,
  activeClients,
  startDateMode, setStartDateMode,
  contractLength, setContractLength,
  contractStart, contractEnd,
}: any) {
  const filteredClients = activeClients.filter((c: Client) =>
    c.name.toLowerCase().includes(clientSearch.toLowerCase()) ||
    c.email.toLowerCase().includes(clientSearch.toLowerCase())
  );
  const [showClientDropdown, setShowClientDropdown] = useState(false);

  const today = new Date();
  const startFormatted = today.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const endDate = new Date(today);
  endDate.setFullYear(endDate.getFullYear() + 1);
  const endFormatted = endDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  const startBold = today.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const endBold = endDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6" data-testid="section-proposal">
        <h2 className="text-base font-semibold text-gray-900 mb-1">Proposal</h2>
        <Separator className="mb-5" />

        <div className="mb-5">
          <label className="text-sm font-semibold text-gray-900 block mb-1">Proposal name</label>
          <p className="text-xs text-gray-500 mb-2">This name won't be shown to clients</p>
          <div className="relative">
            <Input
              value={proposalName}
              onChange={(e) => setProposalName(e.target.value)}
              maxLength={100}
              className="pr-10"
              data-testid="input-proposal-name"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">
              {proposalName.length}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Switch
            checked={autoExpires}
            onCheckedChange={setAutoExpires}
            className="data-[state=checked]:bg-indigo-600"
            data-testid="switch-auto-expires"
          />
          <span className="text-sm text-gray-700">Proposal auto-expires</span>
          <Input
            type="number"
            value={expiryDays}
            onChange={(e) => setExpiryDays(e.target.value)}
            className="w-16 h-8 text-center text-sm"
            data-testid="input-expiry-days"
          />
          <span className="text-sm text-gray-500">days</span>
          <span className="text-sm text-gray-500">after sending</span>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6" data-testid="section-client">
        <h2 className="text-base font-semibold text-gray-900 mb-1">Client</h2>
        <Separator className="mb-5" />

        <label className="text-sm font-semibold text-gray-900 block mb-1">Client</label>
        <p className="text-xs text-gray-500 mb-2">Who this proposal is for</p>
        <div className="relative">
          <Select value={selectedClientId} onValueChange={setSelectedClientId}>
            <SelectTrigger data-testid="select-client-trigger">
              <SelectValue placeholder="Start typing to search clients..." />
            </SelectTrigger>
            <SelectContent>
              {activeClients.map((c: Client) => (
                <SelectItem key={c.id} value={c.id} data-testid={`option-client-${c.id}`}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6" data-testid="section-contract">
        <h2 className="text-base font-semibold text-gray-900 mb-1">Contract</h2>
        <Separator className="mb-5" />

        <div className="mb-5">
          <label className="text-sm font-semibold text-gray-900 block mb-1">Start date</label>
          <p className="text-xs text-gray-500 mb-3">When this contract comes into effect</p>
          <div className="flex gap-0">
            <button
              onClick={() => setStartDateMode("acceptance")}
              className={`px-4 py-2 text-sm font-medium border rounded-l-md ${
                startDateMode === "acceptance"
                  ? "bg-indigo-50 text-indigo-700 border-indigo-300"
                  : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
              }`}
              data-testid="button-start-on-acceptance"
            >
              On acceptance
            </button>
            <button
              onClick={() => setStartDateMode("specific")}
              className={`px-4 py-2 text-sm font-medium border-t border-b border-r rounded-r-md ${
                startDateMode === "specific"
                  ? "bg-indigo-50 text-indigo-700 border-indigo-300"
                  : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
              }`}
              data-testid="button-start-specific"
            >
              On a specific date
            </button>
          </div>
        </div>

        <div className="mb-5">
          <label className="text-sm font-semibold text-gray-900 block mb-1">Minimum contract length</label>
          <p className="text-xs text-gray-500 mb-2">How long this contract will be in effect for</p>
          <Select value={contractLength} onValueChange={setContractLength}>
            <SelectTrigger className="w-48" data-testid="select-contract-length">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="3 months">3 months</SelectItem>
              <SelectItem value="6 months">6 months</SelectItem>
              <SelectItem value="12 months">12 months</SelectItem>
              <SelectItem value="24 months">24 months</SelectItem>
              <SelectItem value="36 months">36 months</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <label className="text-sm font-semibold text-gray-900 block mb-1">Minimum contract term</label>
          <p className="text-xs text-gray-500 mb-1">{startFormatted} - {endFormatted}</p>
          <p className="text-xs text-gray-500">
            If accepted today, this contract will <strong className="text-gray-900">start {startBold}</strong> and <strong className="text-gray-900">end {endBold}</strong>.
          </p>
        </div>
      </div>
    </div>
  );
}

function OptionTabPopover({
  option,
  onUpdate,
  onDuplicate,
  onRemove,
}: {
  option: { name: string; description: string; recommended: boolean };
  onUpdate: (updates: Partial<typeof option>) => void;
  onDuplicate: () => void;
  onRemove: () => void;
}) {
  return (
    <PopoverContent align="start" className="w-72 p-3" data-testid="popover-option-edit">
      <Input
        value={option.name}
        onChange={(e) => onUpdate({ name: e.target.value })}
        className="h-8 text-sm mb-2"
        data-testid="input-option-name"
      />
      <textarea
        value={option.description}
        onChange={(e) => onUpdate({ description: e.target.value })}
        className="w-full border border-gray-200 rounded-md p-2 text-sm h-16 resize-none mb-3"
        data-testid="textarea-option-description"
      />
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-gray-700 flex items-center gap-1.5">
          <Star className="w-3.5 h-3.5 text-gray-500" />
          Mark as recommended option
        </span>
        <Switch
          checked={option.recommended}
          onCheckedChange={(v) => onUpdate({ recommended: v })}
          className="scale-75"
          data-testid="switch-recommended-option"
        />
      </div>
      <button
        onClick={onDuplicate}
        className="w-full text-left text-sm text-gray-600 py-1.5 hover:text-gray-900 flex items-center gap-1.5"
        data-testid="button-duplicate-option"
      >
        <Copy className="w-3.5 h-3.5" />
        Duplicate option
      </button>
      <button
        onClick={onRemove}
        className="w-full text-left text-sm text-red-500 py-1.5 hover:text-red-700 flex items-center gap-1.5"
        data-testid="button-remove-option"
      >
        <X className="w-3.5 h-3.5" />
        Remove option
      </button>
    </PopoverContent>
  );
}

function BillingFrequencyPopover({
  frequency,
  interval,
  onSave,
}: {
  frequency: string;
  interval: number;
  onSave: (freq: string, interval: number) => void;
}) {
  const [localFreq, setLocalFreq] = useState(frequency);
  const [localInterval, setLocalInterval] = useState(interval);
  return (
    <PopoverContent align="start" className="w-80 p-4" data-testid="popover-billing-frequency">
      <p className="text-sm font-semibold text-gray-900 mb-3">How often do you want to bill?</p>
      <div className="flex gap-0 mb-4">
        {["Recurring", "One time", "Deposit"].map((opt) => (
          <button
            key={opt}
            onClick={() => setLocalFreq(opt.toLowerCase().replace(" ", "_"))}
            className={`flex-1 px-3 py-2 text-sm font-medium border ${
              localFreq === opt.toLowerCase().replace(" ", "_")
                ? "bg-indigo-50 text-indigo-700 border-indigo-300 z-10"
                : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
            } ${opt === "Recurring" ? "rounded-l-md" : opt === "Deposit" ? "rounded-r-md border-l-0" : "border-l-0"}`}
            data-testid={`button-freq-${opt.toLowerCase().replace(" ", "-")}`}
          >
            {opt}
          </button>
        ))}
      </div>
      {localFreq === "recurring" && (
        <div className="flex items-center gap-2 mb-4">
          <span className="text-sm text-gray-700">Bill every</span>
          <Input
            type="number"
            min={1}
            value={localInterval}
            onChange={(e) => setLocalInterval(parseInt(e.target.value) || 1)}
            className="w-14 h-8 text-center text-sm"
            data-testid="input-bill-interval"
          />
          <Select defaultValue="months">
            <SelectTrigger className="w-24 h-8 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="months">months</SelectItem>
              <SelectItem value="weeks">weeks</SelectItem>
              <SelectItem value="years">years</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}
      <div className="flex items-center justify-end gap-2">
        <PopoverTrigger asChild>
          <Button variant="ghost" size="sm" className="text-sm h-8" data-testid="button-freq-cancel">Cancel</Button>
        </PopoverTrigger>
        <PopoverTrigger asChild>
          <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm h-8" onClick={() => onSave(localFreq, localInterval)} data-testid="button-freq-save">Save</Button>
        </PopoverTrigger>
      </div>
    </PopoverContent>
  );
}

function BillingStartPopover({
  billOn,
  delay,
  onSave,
  showProposalEnd,
}: {
  billOn: string;
  delay: number;
  onSave: (billOn: string, delay: number) => void;
  showProposalEnd?: boolean;
}) {
  const [localBillOn, setLocalBillOn] = useState(billOn);
  const [localDelay, setLocalDelay] = useState(delay);
  const [specificDate, setSpecificDate] = useState("");

  const today = new Date();
  const contractEnd = new Date(today);
  contractEnd.setFullYear(contractEnd.getFullYear() + 1);

  const tabs = showProposalEnd
    ? ["Acceptance", "Proposal start", "Proposal end", "Specific date"]
    : ["Acceptance", "Proposal start", "Specific date"];

  return (
    <PopoverContent align="start" className="w-80 p-4" data-testid="popover-billing-start">
      <p className="text-sm font-semibold text-gray-900 mb-3">Bill on</p>
      <div className="flex gap-0 mb-4">
        {tabs.map((opt, i) => (
          <button
            key={opt}
            onClick={() => setLocalBillOn(opt.toLowerCase().replace(/ /g, "_"))}
            className={`flex-1 px-2 py-2 text-xs font-medium border ${
              localBillOn === opt.toLowerCase().replace(/ /g, "_")
                ? "bg-indigo-50 text-indigo-700 border-indigo-300 z-10"
                : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
            } ${i === 0 ? "rounded-l-md" : i === tabs.length - 1 ? "rounded-r-md border-l-0" : "border-l-0"}`}
            data-testid={`button-bill-${opt.toLowerCase().replace(/ /g, "-")}`}
          >
            {opt}
          </button>
        ))}
      </div>
      {localBillOn === "specific_date" ? (
        <div className="mb-4">
          <Input
            type="date"
            value={specificDate}
            onChange={(e) => setSpecificDate(e.target.value)}
            className="h-8 text-sm mb-2"
            data-testid="input-specific-date"
          />
          <p className="text-xs text-gray-500">
            Minimum contract term of proposal:
          </p>
          <p className="text-xs text-gray-600 font-medium">
            {today.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })} - {contractEnd.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
          </p>
        </div>
      ) : (
        <div className="flex items-center gap-2 mb-4">
          <span className="text-sm text-gray-700">With a delay of</span>
          <Input
            type="number"
            min={0}
            value={localDelay}
            onChange={(e) => setLocalDelay(parseInt(e.target.value) || 0)}
            className="w-14 h-8 text-center text-sm"
            data-testid="input-bill-delay"
          />
          <Select defaultValue="months">
            <SelectTrigger className="w-24 h-8 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="months">months</SelectItem>
              <SelectItem value="weeks">weeks</SelectItem>
              <SelectItem value="days">days</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}
      <div className="flex items-center justify-end gap-2">
        <PopoverTrigger asChild>
          <Button variant="ghost" size="sm" className="text-sm h-8" data-testid="button-bill-start-cancel">Cancel</Button>
        </PopoverTrigger>
        <PopoverTrigger asChild>
          <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm h-8" onClick={() => onSave(localBillOn, localDelay)} data-testid="button-bill-start-save">Save</Button>
        </PopoverTrigger>
      </div>
    </PopoverContent>
  );
}

function EndBillingPopover({
  endType,
  onSave,
}: {
  endType: string;
  onSave: (endType: string) => void;
}) {
  const [localEndType, setLocalEndType] = useState(endType);
  return (
    <PopoverContent align="start" className="w-72 p-4" data-testid="popover-end-billing">
      <p className="text-sm font-semibold text-gray-900 mb-3">End billing</p>
      <div className="flex gap-0 mb-4">
        {["No end", "After a number of times"].map((opt, i) => (
          <button
            key={opt}
            onClick={() => setLocalEndType(opt.toLowerCase().replace(/ /g, "_"))}
            className={`flex-1 px-3 py-2 text-sm font-medium border ${
              localEndType === opt.toLowerCase().replace(/ /g, "_")
                ? "bg-indigo-50 text-indigo-700 border-indigo-300 z-10"
                : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
            } ${i === 0 ? "rounded-l-md" : "rounded-r-md border-l-0"}`}
            data-testid={`button-end-${opt.toLowerCase().replace(/ /g, "-")}`}
          >
            {opt}
          </button>
        ))}
      </div>
      <div className="flex items-center justify-end gap-2">
        <PopoverTrigger asChild>
          <Button variant="ghost" size="sm" className="text-sm h-8" data-testid="button-end-cancel">Cancel</Button>
        </PopoverTrigger>
        <PopoverTrigger asChild>
          <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm h-8" onClick={() => onSave(localEndType)} data-testid="button-end-save">Save</Button>
        </PopoverTrigger>
      </div>
    </PopoverContent>
  );
}

interface ProposalOption {
  id: string;
  name: string;
  description: string;
  recommended: boolean;
}

function ServicesStep({
  services, setServices,
  showServiceDropdown, setShowServiceDropdown,
  showServiceTypeModal, setShowServiceTypeModal,
  showProposalOptions, setShowProposalOptions,
  priceInsightsEnabled, setPriceInsightsEnabled,
  taxRatesEnabled, setTaxRatesEnabled,
  proposalName, clientName, formResponseContext,
}: any) {
  const [serviceSearch, setServiceSearch] = useState("");
  const [addServiceContext, setAddServiceContext] = useState<"monthly" | "one_time" | "other">("monthly");
  const [aiSuggesting, setAiSuggesting] = useState(false);
  const [options, setOptions] = useState<ProposalOption[]>([
    { id: "opt1", name: "Option 1", description: "Accounting", recommended: false },
    { id: "opt2", name: "Option 2", description: "Accounting and tax", recommended: false },
    { id: "opt3", name: "Option 3", description: "Accounting, tax and consulting", recommended: false },
  ]);
  const [activeOptionId, setActiveOptionId] = useState("opt1");
  const [optionServicesMap, setOptionServicesMap] = useState<Record<string, ProposalService[]>>(() => {
    const initial: Record<string, ProposalService[]> = {};
    initial["opt1"] = services as ProposalService[];
    initial["opt2"] = [];
    initial["opt3"] = [];
    return initial;
  });
  const [billingFreq, setBillingFreq] = useState("recurring");
  const [billingInterval, setBillingInterval] = useState(1);
  const [billingStart, setBillingStart] = useState("acceptance");
  const [billingDelay, setBillingDelay] = useState(0);
  const [endBilling, setEndBilling] = useState("no_end");
  const [onetimeBillOn, setOnetimeBillOn] = useState("acceptance");
  const [onetimeDelay, setOnetimeDelay] = useState(0);

  const activeServices = optionServicesMap[activeOptionId] || [];

  useEffect(() => {
    const allServices = Object.values(optionServicesMap).flat();
    const uniqueMap = new Map<string, ProposalService>();
    allServices.forEach((s) => uniqueMap.set(s.id, s));
    setServices(Array.from(uniqueMap.values()));
  }, [optionServicesMap, setServices]);

  const filteredServices = SERVICES_DATA.filter((s) =>
    s.name.toLowerCase().includes(serviceSearch.toLowerCase())
  );

  const addServiceToOption = (serviceId: string) => {
    const svc = SERVICES_DATA.find((s) => s.id === serviceId);
    if (!svc) return;
    const newService: ProposalService = {
      id: `${svc.id}-${Date.now()}`,
      name: svc.name,
      priceType: svc.priceType,
      price: svc.price,
      quantity: 1,
      billingMode: svc.billingMode,
      billingFrequency: addServiceContext,
      optional: false,
    };
    setOptionServicesMap((prev: Record<string, ProposalService[]>) => ({
      ...prev,
      [activeOptionId]: [...(prev[activeOptionId] || []), newService],
    }));
    setShowServiceDropdown(false);
  };

  const addNewServiceToOption = (type: string) => {
    const freq = type === "recurring" ? "monthly" : type === "one-off" ? "one_time" : addServiceContext;
    const newService: ProposalService = {
      id: `new-${Date.now()}`,
      name: type === "recurring" ? "New Recurring Service" : type === "one-off" ? "New One-off Service" : "New Deposit Service",
      priceType: "Fixed",
      price: 0,
      quantity: 1,
      billingMode: "Automatic",
      billingFrequency: freq,
      optional: false,
    };
    setOptionServicesMap((prev: Record<string, ProposalService[]>) => ({
      ...prev,
      [activeOptionId]: [...(prev[activeOptionId] || []), newService],
    }));
    setShowServiceTypeModal(false);
  };

  const removeServiceFromOption = (serviceId: string) => {
    setOptionServicesMap((prev: Record<string, ProposalService[]>) => ({
      ...prev,
      [activeOptionId]: (prev[activeOptionId] || []).filter((s) => s.id !== serviceId),
    }));
  };

  const duplicateServiceInOption = (serviceId: string) => {
    const svc = activeServices.find((s) => s.id === serviceId);
    if (!svc) return;
    const dup: ProposalService = { ...svc, id: `${svc.id}-dup-${Date.now()}` };
    setOptionServicesMap((prev: Record<string, ProposalService[]>) => {
      const list = prev[activeOptionId] || [];
      const idx = list.findIndex((s) => s.id === serviceId);
      const updated = [...list];
      updated.splice(idx + 1, 0, dup);
      return { ...prev, [activeOptionId]: updated };
    });
  };

  const toggleServiceOptional = (serviceId: string) => {
    setOptionServicesMap((prev: Record<string, ProposalService[]>) => ({
      ...prev,
      [activeOptionId]: (prev[activeOptionId] || []).map((s) =>
        s.id === serviceId ? { ...s, optional: !s.optional } : s
      ),
    }));
  };

  const updateOption = (id: string, updates: Partial<ProposalOption>) => {
    setOptions((prev) => prev.map((o) => (o.id === id ? { ...o, ...updates } : o)));
  };

  const duplicateOption = (id: string) => {
    const src = options.find((o) => o.id === id);
    if (!src) return;
    const newId = `opt-${Date.now()}`;
    const newOpt: ProposalOption = {
      id: newId,
      name: `${src.name} (copy)`,
      description: src.description,
      recommended: false,
    };
    setOptions((prev) => [...prev, newOpt]);
    setOptionServicesMap((prev: Record<string, ProposalService[]>) => ({
      ...prev,
      [newId]: (prev[id] || []).map((s) => ({ ...s, id: `${s.id}-dup-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` })),
    }));
    setActiveOptionId(newId);
  };

  const removeOption = (id: string) => {
    if (options.length <= 1) return;
    setOptions((prev) => prev.filter((o) => o.id !== id));
    setOptionServicesMap((prev: Record<string, ProposalService[]>) => {
      const updated = { ...prev };
      delete updated[id];
      return updated;
    });
    if (activeOptionId === id) {
      setActiveOptionId(options.find((o) => o.id !== id)!.id);
    }
  };

  const addOption = () => {
    const newId = `opt-${Date.now()}`;
    const newOpt: ProposalOption = {
      id: newId,
      name: `Option ${options.length + 1}`,
      description: "",
      recommended: false,
    };
    setOptions((prev) => [...prev, newOpt]);
    setOptionServicesMap((prev: Record<string, ProposalService[]>) => ({
      ...prev,
      [newId]: [],
    }));
    setActiveOptionId(newId);
  };

  const aiSuggestServices = async () => {
    setAiSuggesting(true);
    try {
      const opt1Services = optionServicesMap["opt1"] || [];
      const catalogSummary = SERVICES_DATA.map((s) => `${s.id}|${s.name}|${s.price}|${s.priceType}|${s.billingMode}`).join("\n");
      const opt1Summary = opt1Services.map((s) => `${s.name} ($${s.price})`).join(", ") || "No services yet";

      const formContext = formResponseContext ? `

IMPORTANT — The client filled out an inquiry form. Use their answers below to tailor your service recommendations:
${formResponseContext}

Based on the client's answers, prioritize services that match their stated needs and business type.
` : "";

      const prompt = `You are a business proposal assistant. A proposal called "${proposalName || "Untitled"}" is being created${clientName ? ` for client "${clientName}"` : ""}.${formContext}

Option 1 currently has these services: ${opt1Summary}

Here is the full services catalog (format: id|name|price|priceType|billingMode):
${catalogSummary}

Please do the following:
1. OPTION 1: Give Option 1 a descriptive name and short description based on its current services (e.g. "Core Accounting & Compliance"). Also suggest 2-4 additional services from the catalog that complement it. Mark each as "optional": true (add-on the client can opt into) or "optional": false (required/included by default).
2. OPTION 2: Create a mid-tier package. Pick services from the catalog that make sense as a step-up from Option 1. Include 3-6 services with a good name and description. Mark 1-2 services as optional add-ons.
3. OPTION 3: Create a premium/comprehensive package. Pick services from the catalog for a top-tier offering. Include 4-8 services with a good name and description. Mark 1-3 services as optional add-ons.

Respond in this exact JSON format (no markdown, no code fences):
{
  "option1": {
    "name": "Descriptive name for Option 1",
    "description": "Short description",
    "recommendations": [{"serviceId": "catalog_id_here", "optional": false}]
  },
  "option2": {
    "name": "Option 2 name",
    "description": "Short description",
    "services": [{"serviceId": "catalog_id_here", "optional": false}]
  },
  "option3": {
    "name": "Option 3 name",
    "description": "Short description",
    "services": [{"serviceId": "catalog_id_here", "optional": false}]
  }
}

Only use service IDs from the catalog. Return valid JSON only.`;

      const res = await apiRequest("POST", "/api/gemini/generate", { prompt, model: "gemini-2.5-flash" });
      const data = await res.json();
      const text = (data.text || "").replace(/```json\s*/g, "").replace(/```\s*/g, "").trim();
      const parsed = JSON.parse(text);

      const makeServiceFromCatalog = (serviceId: string, freq: string, isOptional: boolean = false): ProposalService | null => {
        const svc = SERVICES_DATA.find((s) => s.id === serviceId);
        if (!svc) return null;
        return {
          id: `${svc.id}-ai-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: svc.name,
          priceType: svc.priceType,
          price: svc.price,
          quantity: 1,
          billingMode: svc.billingMode,
          billingFrequency: freq,
          optional: isOptional,
        };
      };

      if (parsed.option1) {
        if (parsed.option1.name) {
          setOptions((prev) =>
            prev.map((o) =>
              o.id === "opt1"
                ? { ...o, name: parsed.option1.name, description: parsed.option1.description || o.description }
                : o
            )
          );
        }
        const recs = parsed.option1.recommendations || parsed.recommendations || [];
        if (recs.length > 0) {
          const newServices = recs
            .map((r: { serviceId: string; optional?: boolean }) => makeServiceFromCatalog(r.serviceId, "monthly", r.optional === true))
            .filter(Boolean) as ProposalService[];

          if (newServices.length > 0) {
            setOptionServicesMap((prev: Record<string, ProposalService[]>) => ({
              ...prev,
              opt1: [...(prev["opt1"] || []), ...newServices],
            }));
          }
        }
      } else if (parsed.recommendations?.length > 0) {
        const newServices = parsed.recommendations
          .map((r: { serviceId: string; optional?: boolean }) => makeServiceFromCatalog(r.serviceId, "monthly", r.optional === true))
          .filter(Boolean) as ProposalService[];

        if (newServices.length > 0) {
          setOptionServicesMap((prev: Record<string, ProposalService[]>) => ({
            ...prev,
            opt1: [...(prev["opt1"] || []), ...newServices],
          }));
        }
      }

      if (parsed.option2?.services?.length > 0) {
        const opt2Services = parsed.option2.services
          .map((r: { serviceId: string; optional?: boolean }) => makeServiceFromCatalog(r.serviceId, "monthly", r.optional === true))
          .filter(Boolean) as ProposalService[];

        setOptionServicesMap((prev: Record<string, ProposalService[]>) => ({
          ...prev,
          opt2: opt2Services,
        }));
        setOptions((prev) =>
          prev.map((o) =>
            o.id === "opt2"
              ? { ...o, name: parsed.option2.name || "Option 2", description: parsed.option2.description || o.description }
              : o
          )
        );
      }

      if (parsed.option3?.services?.length > 0) {
        const opt3Services = parsed.option3.services
          .map((r: { serviceId: string; optional?: boolean }) => makeServiceFromCatalog(r.serviceId, "monthly", r.optional === true))
          .filter(Boolean) as ProposalService[];

        setOptionServicesMap((prev: Record<string, ProposalService[]>) => ({
          ...prev,
          opt3: opt3Services,
        }));
        setOptions((prev) =>
          prev.map((o) =>
            o.id === "opt3"
              ? { ...o, name: parsed.option3.name || "Option 3", description: parsed.option3.description || o.description }
              : o
          )
        );
      }

      if (!showProposalOptions) {
        setShowProposalOptions(true);
      }
    } catch (e) {
      console.error("AI suggestion failed:", e);
    } finally {
      setAiSuggesting(false);
    }
  };

  const monthlyServices = activeServices.filter((s) => s.billingFrequency === "monthly");
  const oneTimeServices = activeServices.filter((s) => s.billingFrequency === "one_time");
  const otherServices = activeServices.filter((s) => s.billingFrequency !== "monthly" && s.billingFrequency !== "one_time");
  const monthlyTotal = monthlyServices.filter((s) => !s.optional).reduce((sum, s) => sum + s.price * s.quantity, 0);
  const oneTimeTotal = oneTimeServices.filter((s) => !s.optional).reduce((sum, s) => sum + s.price * s.quantity, 0);
  const otherTotal = otherServices.filter((s) => !s.optional).reduce((sum, s) => sum + s.price * s.quantity, 0);
  const total = activeServices.filter((s) => !s.optional).reduce((sum, s) => sum + s.price * s.quantity, 0);

  const billingFreqLabel = billingFreq === "recurring"
    ? `every ${billingInterval === 1 ? "" : billingInterval + " "}month${billingInterval > 1 ? "s" : ""}`
    : billingFreq === "one_time" ? "one time" : "deposit";
  const billingStartLabel = billingStart === "acceptance" ? "on acceptance"
    : billingStart === "proposal_start" ? "on proposal start"
    : billingStart === "specific_date" ? "on specific date" : "on acceptance";
  const endBillingLabel = endBilling === "no_end" ? "No end" : "After a number of times";
  const onetimeBillLabel = onetimeBillOn === "acceptance" ? "on acceptance"
    : onetimeBillOn === "proposal_start" ? "on proposal start"
    : onetimeBillOn === "proposal_end" ? "on proposal end"
    : "on specific date";

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      {!showProposalOptions && (
        <div className="text-center mb-4">
          <button
            onClick={() => setShowProposalOptions(true)}
            className="text-sm text-gray-500 hover:text-gray-700 inline-flex items-center gap-1"
            data-testid="button-show-proposal-options"
          >
            Show proposal options <ChevronDown className="w-3 h-3" />
          </button>
        </div>
      )}

      {showProposalOptions && (
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6" data-testid="section-proposal-options">
          <h2 className="text-base font-semibold text-gray-900 mb-1">Proposal options</h2>
          <p className="text-xs text-gray-500 mb-4">Create service packages, tiers, or pricing options for clients to choose from. <a href="#" className="text-indigo-600 hover:underline">Learn more</a></p>
          <div className="flex items-center gap-0 border-b border-gray-200">
            {options.map((opt) => (
              <Popover key={opt.id}>
                <div className="flex items-center gap-0">
                  <button
                    onClick={() => setActiveOptionId(opt.id)}
                    className={`text-sm font-medium px-3 pb-2 pt-1 transition-colors ${
                      activeOptionId === opt.id
                        ? "text-gray-900 border-b-2 border-indigo-600"
                        : "text-gray-400 hover:text-gray-600"
                    }`}
                    data-testid={`tab-option-${opt.id}`}
                  >
                    {opt.name}
                  </button>
                  <PopoverTrigger asChild>
                    <button className="text-gray-400 hover:text-gray-600 pb-2 px-0.5" data-testid={`button-option-menu-${opt.id}`}>
                      <MoreVertical className="w-3.5 h-3.5" />
                    </button>
                  </PopoverTrigger>
                </div>
                <OptionTabPopover
                  option={opt}
                  onUpdate={(updates) => updateOption(opt.id, updates)}
                  onDuplicate={() => duplicateOption(opt.id)}
                  onRemove={() => removeOption(opt.id)}
                />
              </Popover>
            ))}
            <button
              onClick={addOption}
              className="text-sm text-gray-400 hover:text-gray-600 px-3 pb-2"
              data-testid="button-add-option"
            >
              + Add option
            </button>
          </div>
        </div>
      )}

      {activeServices.length === 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6" data-testid="section-services-empty">
          <h2 className="text-base font-semibold text-gray-900 mb-1">Services</h2>
          <Separator className="mb-5" />
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 bg-indigo-50 rounded-lg flex items-center justify-center flex-shrink-0">
              <Zap className="w-8 h-8 text-indigo-400" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-900 mb-1">Add services to your proposal</h3>
              <p className="text-xs text-gray-500 mb-3">Select services from your Services library and customize it for the client.</p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="text-indigo-600 border-indigo-200 hover:bg-indigo-50 text-xs"
                  onClick={() => setShowServiceDropdown(true)}
                  data-testid="button-add-service"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" />
                  Add service
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs"
                  onClick={aiSuggestServices}
                  disabled={aiSuggesting}
                  data-testid="button-ai-suggest-empty"
                >
                  {aiSuggesting ? <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 mr-1" />}
                  {aiSuggesting ? "AI is thinking..." : "AI Suggest"}
                </Button>
              </div>
              {showServiceDropdown && (
                <div className="mt-3 border border-gray-200 rounded-lg bg-white shadow-lg w-full max-w-md" data-testid="dropdown-services">
                  <div className="p-2">
                    <Input
                      placeholder="Select..."
                      value={serviceSearch}
                      onChange={(e) => setServiceSearch(e.target.value)}
                      className="h-8 text-sm"
                      autoFocus
                      data-testid="input-service-search"
                    />
                  </div>
                  <div className="max-h-48 overflow-y-auto border-t border-gray-100">
                    {filteredServices.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => addServiceToOption(s.id)}
                        className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
                        data-testid={`option-service-${s.id}`}
                      >
                        {s.name}
                      </button>
                    ))}
                  </div>
                  <div className="border-t border-gray-100 p-2">
                    <button
                      onClick={() => {
                        setShowServiceDropdown(false);
                        setShowServiceTypeModal(true);
                      }}
                      className="w-full text-left px-3 py-2 text-sm text-indigo-600 font-medium hover:bg-indigo-50 rounded"
                      data-testid="button-create-new-service"
                    >
                      + Create new service
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeServices.length > 0 && (
        <>
          <div className="flex items-center justify-between mb-4">
            <Button
              variant="outline"
              size="sm"
              className="text-xs"
              onClick={aiSuggestServices}
              disabled={aiSuggesting}
              data-testid="button-ai-suggest"
            >
              {aiSuggesting ? <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 mr-1" />}
              {aiSuggesting ? "AI is thinking..." : "AI Suggest Services"}
            </Button>
            <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <span>Price insights</span>
          <Switch
            checked={priceInsightsEnabled}
            onCheckedChange={setPriceInsightsEnabled}
            className="data-[state=checked]:bg-green-500"
            data-testid="switch-price-insights"
          />
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <span>Tax rates</span>
          <Switch
            checked={taxRatesEnabled}
            onCheckedChange={setTaxRatesEnabled}
            data-testid="switch-tax-rates"
          />
        </div>
            </div>
      </div>

      <button className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4 flex items-center gap-1 hover:text-gray-700" data-testid="button-add-project">
        + ADD PROJECT
      </button>

      {monthlyServices.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 mb-6 overflow-hidden" data-testid="section-monthly-services">
          <div className="p-4 pb-2 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-gray-900">
                Services billed{" "}
                <Popover>
                  <PopoverTrigger asChild>
                    <button className="text-indigo-600 underline decoration-dotted inline-flex items-center gap-0.5" data-testid="button-billing-freq">
                      {billingFreqLabel} <ChevronDown className="w-3 h-3" />
                    </button>
                  </PopoverTrigger>
                  <BillingFrequencyPopover
                    frequency={billingFreq}
                    interval={billingInterval}
                    onSave={(freq, interval) => { setBillingFreq(freq); setBillingInterval(interval); }}
                  />
                </Popover>
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Billing starts{" "}
                <Popover>
                  <PopoverTrigger asChild>
                    <button className="text-indigo-600 underline decoration-dotted inline-flex items-center gap-0.5" data-testid="button-billing-start">
                      {billingStartLabel} <ChevronDown className="w-3 h-3" />
                    </button>
                  </PopoverTrigger>
                  <BillingStartPopover
                    billOn={billingStart}
                    delay={billingDelay}
                    onSave={(b, d) => { setBillingStart(b); setBillingDelay(d); }}
                  />
                </Popover>
                {" "}and ends{" "}
                <Popover>
                  <PopoverTrigger asChild>
                    <button className="text-indigo-600 underline decoration-dotted inline-flex items-center gap-0.5" data-testid="button-billing-end">
                      {endBillingLabel} <ChevronDown className="w-3 h-3" />
                    </button>
                  </PopoverTrigger>
                  <EndBillingPopover
                    endType={endBilling}
                    onSave={(e) => setEndBilling(e)}
                  />
                </Popover>
              </p>
            </div>
            <button className="text-gray-400 hover:text-gray-600" data-testid="button-monthly-more">
              <MoreVertical className="w-4 h-4" />
            </button>
          </div>

          <div className="px-4">
            <div className="grid grid-cols-[minmax(0,1fr)_140px_100px_100px_70px_32px] gap-2 py-2 border-b border-gray-100">
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Service</span>
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Price</span>
              {priceInsightsEnabled && <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Price insights</span>}
              {!priceInsightsEnabled && <span />}
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Billing mode</span>
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Optional</span>
              <span />
            </div>

            {monthlyServices.map((svc: ProposalService) => (
              <ServiceRow key={svc.id} service={svc} onRemove={() => removeServiceFromOption(svc.id)} onDuplicate={() => duplicateServiceInOption(svc.id)} onToggleOptional={() => toggleServiceOptional(svc.id)} priceInsightsEnabled={priceInsightsEnabled} />
            ))}
          </div>

          <div className="px-4 py-3 flex items-center justify-between border-t border-gray-100">
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                className="text-indigo-600 border-indigo-200 hover:bg-indigo-50 text-xs h-7"
                onClick={() => { setAddServiceContext("monthly"); setShowServiceDropdown(true); }}
                data-testid="button-add-another-monthly"
              >
                <Plus className="w-3 h-3 mr-1" />
                Add another service
              </Button>
              <span className="text-xs text-gray-400">Billed every month</span>
            </div>
            <div className="text-sm text-gray-600">
              <span className="text-xs text-gray-400 mr-2">Subtotal excl. unit prices and tax</span>
              <span className="font-semibold text-gray-900">${monthlyTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>
      )}

      {oneTimeServices.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 mb-6 overflow-hidden" data-testid="section-onetime-services">
          <div className="p-4 pb-2 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-gray-900">
                Services billed{" "}
                <Popover>
                  <PopoverTrigger asChild>
                    <button className="text-indigo-600 underline decoration-dotted inline-flex items-center gap-0.5" data-testid="button-onetime-freq">
                      one time <ChevronDown className="w-3 h-3" />
                    </button>
                  </PopoverTrigger>
                  <BillingFrequencyPopover
                    frequency="one_time"
                    interval={1}
                    onSave={() => {}}
                  />
                </Popover>
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Bill{" "}
                <Popover>
                  <PopoverTrigger asChild>
                    <button className="text-indigo-600 underline decoration-dotted inline-flex items-center gap-0.5" data-testid="button-onetime-bill">
                      {onetimeBillLabel} <ChevronDown className="w-3 h-3" />
                    </button>
                  </PopoverTrigger>
                  <BillingStartPopover
                    billOn={onetimeBillOn}
                    delay={onetimeDelay}
                    onSave={(b, d) => { setOnetimeBillOn(b); setOnetimeDelay(d); }}
                    showProposalEnd
                  />
                </Popover>
              </p>
            </div>
            <button className="text-gray-400 hover:text-gray-600" data-testid="button-onetime-more">
              <MoreVertical className="w-4 h-4" />
            </button>
          </div>

          <div className="px-4">
            <div className="grid grid-cols-[minmax(0,1fr)_140px_100px_100px_70px_32px] gap-2 py-2 border-b border-gray-100">
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Service</span>
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Price</span>
              {priceInsightsEnabled && <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Price insights</span>}
              {!priceInsightsEnabled && <span />}
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Billing mode</span>
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Optional</span>
              <span />
            </div>

            {oneTimeServices.map((svc: ProposalService) => (
              <ServiceRow key={svc.id} service={svc} onRemove={() => removeServiceFromOption(svc.id)} onDuplicate={() => duplicateServiceInOption(svc.id)} onToggleOptional={() => toggleServiceOptional(svc.id)} priceInsightsEnabled={priceInsightsEnabled} />
            ))}
          </div>

          <div className="px-4 py-3 flex items-center justify-between border-t border-gray-100">
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                className="text-indigo-600 border-indigo-200 hover:bg-indigo-50 text-xs h-7"
                onClick={() => { setAddServiceContext("one_time"); setShowServiceDropdown(true); }}
                data-testid="button-add-another-onetime"
              >
                <Plus className="w-3 h-3 mr-1" />
                Add another service
              </Button>
              <span className="text-xs text-gray-400">Billed one time</span>
            </div>
            <div className="text-sm text-gray-600">
              <span className="text-xs text-gray-400 mr-2">Subtotal excl. unit prices and tax</span>
              <span className="font-semibold text-gray-900">${oneTimeTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg border border-gray-200 mb-6 overflow-hidden" data-testid="section-other-services">
        <div className="p-4 pb-2">
          <h3 className="text-sm font-semibold text-gray-900 mb-1">Services billed at other times</h3>
          <p className="text-xs text-gray-500">Services billed upfront, on completion, quarterly or with a deposit.</p>
        </div>

        {otherServices.length > 0 && (
          <div className="px-4">
            <div className="grid grid-cols-[minmax(0,1fr)_140px_100px_100px_70px_32px] gap-2 py-2 border-b border-gray-100">
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Service</span>
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Price</span>
              {priceInsightsEnabled && <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Price insights</span>}
              {!priceInsightsEnabled && <span />}
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Billing mode</span>
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Optional</span>
              <span />
            </div>

            {otherServices.map((svc: ProposalService) => (
              <ServiceRow key={svc.id} service={svc} onRemove={() => removeServiceFromOption(svc.id)} onDuplicate={() => duplicateServiceInOption(svc.id)} onToggleOptional={() => toggleServiceOptional(svc.id)} priceInsightsEnabled={priceInsightsEnabled} />
            ))}
          </div>
        )}

        <div className="px-4 py-3 flex items-center justify-between border-t border-gray-100">
          <Button
            variant="outline"
            size="sm"
            className="text-indigo-600 border-indigo-200 hover:bg-indigo-50 text-xs h-7"
            onClick={() => { setAddServiceContext("other"); setShowServiceDropdown(true); }}
            data-testid="button-add-other-service"
          >
            <Plus className="w-3 h-3 mr-1" />
            Add service
          </Button>
          {otherServices.length > 0 && (
            <div className="text-sm text-gray-600">
              <span className="text-xs text-gray-400 mr-2">Subtotal excl. unit prices and tax</span>
              <span className="font-semibold text-gray-900">${otherTotal.toFixed(2)}</span>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <button className="text-xs font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-1 hover:text-gray-700" data-testid="button-add-project-bottom">
          + ADD PROJECT
        </button>
        <div className="text-right">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Minimum value</span>
            <span className="text-2xl font-bold text-gray-900">${total.toFixed(2)}</span>
          </div>
          <div className="flex items-center gap-3 mt-1 justify-end">
            <span className="text-xs text-gray-400">Renewing?</span>
            <button className="text-xs text-indigo-600 font-medium hover:underline flex items-center gap-1" data-testid="button-apply-price-increase">
              <Zap className="w-3 h-3" />
              Apply price increase
            </button>
          </div>
        </div>
      </div>

      {showServiceDropdown && activeServices.length > 0 && (
        <div className="fixed inset-0 z-50" onClick={() => setShowServiceDropdown(false)}>
          <div className="absolute left-1/2 top-1/3 -translate-x-1/2 border border-gray-200 rounded-lg bg-white shadow-lg w-full max-w-md" onClick={(e) => e.stopPropagation()} data-testid="dropdown-services-populated">
            <div className="p-2">
              <Input
                placeholder="Select..."
                value={serviceSearch}
                onChange={(e: any) => setServiceSearch(e.target.value)}
                className="h-8 text-sm"
                autoFocus
                data-testid="input-service-search-populated"
              />
            </div>
            <div className="max-h-48 overflow-y-auto border-t border-gray-100">
              {SERVICES_DATA.filter((s) => s.name.toLowerCase().includes(serviceSearch.toLowerCase())).map((s) => (
                <button
                  key={s.id}
                  onClick={() => addServiceToOption(s.id)}
                  className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
                  data-testid={`option-service-pop-${s.id}`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      </>
      )}

      <Dialog open={showServiceTypeModal} onOpenChange={setShowServiceTypeModal}>
        <DialogContent className="sm:max-w-md" data-testid="dialog-service-type">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold">What type of service?</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-3 gap-3 mt-2">
            <button
              onClick={() => addNewServiceToOption("recurring")}
              className="flex flex-col items-start p-4 border border-gray-200 rounded-lg hover:border-indigo-400 hover:bg-indigo-50 transition-colors text-left"
              data-testid="button-service-recurring"
            >
              <RefreshCw className="w-6 h-6 text-gray-600 mb-2" />
              <span className="text-sm font-semibold text-gray-900">Recurring</span>
              <span className="text-xs text-gray-500">Billed in cycles</span>
            </button>
            <button
              onClick={() => addNewServiceToOption("one-off")}
              className="flex flex-col items-start p-4 border border-gray-200 rounded-lg hover:border-indigo-400 hover:bg-indigo-50 transition-colors text-left"
              data-testid="button-service-oneoff"
            >
              <FileText className="w-6 h-6 text-gray-600 mb-2" />
              <span className="text-sm font-semibold text-gray-900">One-off</span>
              <span className="text-xs text-gray-500">Billed once</span>
            </button>
            <button
              onClick={() => addNewServiceToOption("deposit")}
              className="flex flex-col items-start p-4 border border-gray-200 rounded-lg hover:border-indigo-400 hover:bg-indigo-50 transition-colors text-left"
              data-testid="button-service-deposit"
            >
              <Building2 className="w-6 h-6 text-gray-600 mb-2" />
              <span className="text-sm font-semibold text-gray-900">Deposit</span>
              <span className="text-xs text-gray-500">Billed upfront, balance later</span>
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ServiceRow({ service, onRemove, onDuplicate, onToggleOptional, priceInsightsEnabled }: { service: ProposalService; onRemove: () => void; onDuplicate: () => void; onToggleOptional: () => void; priceInsightsEnabled: boolean }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_140px_100px_100px_70px_32px] gap-2 py-3 items-center border-b border-gray-50" data-testid={`service-row-${service.id}`}>
      <div className="flex items-start gap-1.5 min-w-0">
        <span className="text-sm text-gray-900 break-words" data-testid={`text-service-name-${service.id}`}>{service.name}</span>
        <Pencil className="w-3 h-3 text-gray-400 flex-shrink-0 cursor-pointer hover:text-gray-600 mt-1" />
      </div>
      <div className="flex items-center gap-1 text-sm text-gray-600">
        <span className="text-xs text-gray-400">Fixed ..</span>
        <span className="text-gray-300">$</span>
        <span>{service.price}</span>
        <span className="text-gray-300 mx-0.5">×</span>
        <span className="text-xs text-gray-400">Qty.</span>
        <span>{service.quantity}</span>
      </div>
      {priceInsightsEnabled && (
        <div className="flex items-center gap-1">
          <div className="flex gap-0.5">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className={`w-2 h-4 rounded-sm ${i <= 3 ? "bg-green-500" : "bg-gray-200"}`} />
            ))}
          </div>
        </div>
      )}
      {!priceInsightsEnabled && <span />}
      <div className="flex items-center gap-1">
        <Zap className="w-3 h-3 text-green-500" />
        <span className="text-xs text-gray-600">{service.billingMode}</span>
      </div>
      <Switch checked={service.optional} onCheckedChange={onToggleOptional} className="scale-75" data-testid={`switch-optional-${service.id}`} />
      <Popover>
        <PopoverTrigger asChild>
          <button className="text-gray-400 hover:text-gray-600" data-testid={`button-service-menu-${service.id}`}>
            <MoreVertical className="w-4 h-4" />
          </button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-48 p-1" data-testid={`popover-service-actions-${service.id}`}>
          <button
            onClick={onDuplicate}
            className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-sm flex items-center gap-2"
            data-testid={`button-duplicate-service-${service.id}`}
          >
            <Copy className="w-3.5 h-3.5" />
            Duplicate service
          </button>
          <button
            onClick={onRemove}
            className="w-full text-left px-3 py-2 text-sm text-red-500 hover:bg-gray-100 rounded-sm flex items-center gap-2"
            data-testid={`button-remove-service-${service.id}`}
          >
            <X className="w-3.5 h-3.5" />
            Remove service
          </button>
        </PopoverContent>
      </Popover>
    </div>
  );
}

function PaymentsStep({
  creditCardEnabled, setCreditCardEnabled,
  achEnabled, setAchEnabled,
  requirePayment, setRequirePayment,
}: any) {
  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      <div className="bg-white rounded-lg border border-gray-200 p-6" data-testid="section-payments">
        <h2 className="text-base font-semibold text-gray-900 mb-1">Payments</h2>
        <Separator className="mb-5" />

        <div className="mb-6">
          <h3 className="text-sm font-semibold text-gray-900 mb-1">How the client can pay</h3>
          <p className="text-xs text-gray-500 mb-4">Only available payment methods will be shown to the client.</p>

          <div className="flex gap-4">
            <div
              className={`flex-1 p-4 border rounded-lg cursor-pointer transition-colors ${
                creditCardEnabled ? "border-indigo-300 bg-indigo-50" : "border-gray-200"
              }`}
              onClick={() => setCreditCardEnabled(!creditCardEnabled)}
              data-testid="payment-credit-card"
            >
              <div className="flex items-start justify-between mb-3">
                <CreditCard className="w-8 h-8 text-indigo-600" />
                {creditCardEnabled && (
                  <div className="w-5 h-5 bg-indigo-600 rounded flex items-center justify-center">
                    <Check className="w-3 h-3 text-white" />
                  </div>
                )}
              </div>
              <h4 className="text-sm font-semibold text-gray-900 mb-0.5">Credit/Debit card</h4>
              <p className="text-xs text-gray-500">Confirmed instantly then paid in 1-2 business days.</p>
            </div>

            <div
              className={`flex-1 p-4 border rounded-lg cursor-pointer transition-colors ${
                achEnabled ? "border-indigo-300 bg-indigo-50" : "border-gray-200"
              }`}
              onClick={() => setAchEnabled(!achEnabled)}
              data-testid="payment-ach"
            >
              <div className="flex items-start justify-between mb-3">
                <Building2 className="w-8 h-8 text-amber-600" />
                {achEnabled && (
                  <div className="w-5 h-5 bg-indigo-600 rounded flex items-center justify-center">
                    <Check className="w-3 h-3 text-white" />
                  </div>
                )}
              </div>
              <h4 className="text-sm font-semibold text-gray-900 mb-0.5">ACH Transfer</h4>
              <p className="text-xs text-gray-500">Confirmed and paid in 3-5 business days.</p>
            </div>
          </div>
        </div>

        <Separator className="mb-5" />

        <div className="flex items-start gap-3">
          <h3 className="text-sm font-semibold text-gray-900 mb-1">Require payment details</h3>
        </div>
        <div className="flex items-center gap-3 mt-2">
          <Switch
            checked={requirePayment}
            onCheckedChange={setRequirePayment}
            className="data-[state=checked]:bg-indigo-600"
            data-testid="switch-require-payment"
          />
          <span className="text-sm text-gray-600">Client must provide payment details to accept</span>
        </div>
      </div>
    </div>
  );
}

function TermsStep({ termsTemplate, setTermsTemplate }: any) {
  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      <div className="bg-white rounded-lg border border-gray-200 p-6" data-testid="section-terms">
        <h2 className="text-base font-semibold text-gray-900 mb-1">Terms</h2>
        <p className="text-xs text-gray-500 mb-4">Terms outline the agreement with your client. You can add dynamic content using placeholders.</p>
        <Separator className="mb-5" />

        <div className="flex items-center justify-between mb-3">
          <label className="text-sm font-semibold text-gray-900">Terms template</label>
          <button className="text-xs text-indigo-600 font-medium hover:underline flex items-center gap-1" data-testid="button-edit-template">
            <Pencil className="w-3 h-3" />
            Edit template
          </button>
        </div>

        <Select value={termsTemplate} onValueChange={setTermsTemplate}>
          <SelectTrigger className="mb-5" data-testid="select-terms-template">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Industry Standard Engagement Terms">Industry Standard Engagement Terms</SelectItem>
            <SelectItem value="Custom Terms">Custom Terms</SelectItem>
            <SelectItem value="Simple Agreement">Simple Agreement</SelectItem>
          </SelectContent>
        </Select>

        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <div className="flex items-center gap-1 px-3 py-2 bg-gray-50 border-b border-gray-200 flex-wrap">
            <Select defaultValue="paragraph">
              <SelectTrigger className="w-24 h-7 text-xs border-0 bg-transparent">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="paragraph">Paragraph</SelectItem>
                <SelectItem value="heading1">Heading 1</SelectItem>
                <SelectItem value="heading2">Heading 2</SelectItem>
              </SelectContent>
            </Select>
            <Separator orientation="vertical" className="h-5 mx-1" />
            <button className="p-1 hover:bg-gray-200 rounded"><Bold className="w-3.5 h-3.5 text-gray-600" /></button>
            <button className="p-1 hover:bg-gray-200 rounded"><Italic className="w-3.5 h-3.5 text-gray-600" /></button>
            <button className="p-1 hover:bg-gray-200 rounded"><Underline className="w-3.5 h-3.5 text-gray-600" /></button>
            <button className="p-1 hover:bg-gray-200 rounded"><Strikethrough className="w-3.5 h-3.5 text-gray-600" /></button>
            <Separator orientation="vertical" className="h-5 mx-1" />
            <button className="p-1 hover:bg-gray-200 rounded"><LinkIcon className="w-3.5 h-3.5 text-gray-600" /></button>
            <button className="p-1 hover:bg-gray-200 rounded"><Image className="w-3.5 h-3.5 text-gray-600" /></button>
            <Separator orientation="vertical" className="h-5 mx-1" />
            <button className="p-1 hover:bg-gray-200 rounded"><AlignLeft className="w-3.5 h-3.5 text-gray-600" /></button>
            <button className="p-1 hover:bg-gray-200 rounded"><AlignCenter className="w-3.5 h-3.5 text-gray-600" /></button>
            <button className="p-1 hover:bg-gray-200 rounded"><AlignRight className="w-3.5 h-3.5 text-gray-600" /></button>
            <button className="p-1 hover:bg-gray-200 rounded"><AlignJustify className="w-3.5 h-3.5 text-gray-600" /></button>
            <Separator orientation="vertical" className="h-5 mx-1" />
            <button className="p-1 hover:bg-gray-200 rounded"><List className="w-3.5 h-3.5 text-gray-600" /></button>
            <button className="p-1 hover:bg-gray-200 rounded"><ListOrdered className="w-3.5 h-3.5 text-gray-600" /></button>
            <Separator orientation="vertical" className="h-5 mx-1" />
            <button className="p-1 hover:bg-gray-200 rounded"><Undo2 className="w-3.5 h-3.5 text-gray-600" /></button>
            <button className="p-1 hover:bg-gray-200 rounded"><Redo2 className="w-3.5 h-3.5 text-gray-600" /></button>
          </div>

          <div className="p-3 border-b border-gray-200">
            <div className="flex items-center gap-1">
              <span className="text-xs text-gray-500">Placeholders</span>
              <ChevronDown className="w-3 h-3 text-gray-400" />
            </div>
          </div>

          <div className="p-4 min-h-[300px]">
            <div className="mb-4">
              <Badge className="bg-amber-100 text-amber-700 text-xs font-normal border-amber-200">
                Proposal sent date: No data available
              </Badge>
            </div>
            <p className="text-sm text-gray-600 mb-2">(% if client.name == contact.name %)</p>
            <Badge className="bg-amber-100 text-amber-700 text-xs font-normal border-amber-200 mb-2">
              Client name: No data available
            </Badge>
            <p className="text-sm text-gray-600 mb-2">(% else %)</p>
            <Badge className="bg-amber-100 text-amber-700 text-xs font-normal border-amber-200 mb-1">
              Contact name: No data available
            </Badge>
            <br />
            <Badge className="bg-amber-100 text-amber-700 text-xs font-normal border-amber-200 mb-2">
              Client name: No data available
            </Badge>
            <p className="text-sm text-gray-600 mb-4">(% endif %)</p>
            <p className="text-sm text-gray-600 mb-2">
              Dear <Badge className="bg-indigo-100 text-indigo-700 text-xs font-normal border-indigo-200">contact.addressee | default:contact.name</Badge>,
            </p>
            <p className="text-sm text-gray-900 font-semibold mb-3">
              ENGAGEMENT LETTER — <Badge className="bg-indigo-100 text-indigo-700 text-xs font-normal border-indigo-200">Practice name: Panda Accounting LLC</Badge> and <Badge className="bg-amber-100 text-amber-700 text-xs font-normal border-amber-200">Client name: No data available</Badge>
            </p>
            <p className="text-sm text-gray-600">
              This is to confirm our understanding of the terms and objectives of our engagement and the nature and limitations of the services <Badge className="bg-indigo-100 text-indigo-700 text-xs font-normal border-indigo-200">Practice name: Panda Accounting LLC</Badge> will provide.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between mt-4">
          <p className="text-xs text-gray-500">Changes to the terms above apply to this proposal only. Save it as a template to reuse.</p>
          <Button variant="outline" size="sm" className="text-xs h-7" data-testid="button-save-template">
            <Save className="w-3 h-3 mr-1" />
            Save as template
          </Button>
        </div>
      </div>
    </div>
  );
}

function DocumentsStep({ documents, setDocuments }: any) {
  const toggleMustSign = (id: string) => {
    setDocuments((prev: DocumentItem[]) =>
      prev.map((d) => (d.id === id ? { ...d, mustSign: !d.mustSign } : d))
    );
  };

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      <div className="bg-white rounded-lg border border-gray-200 p-6" data-testid="section-documents">
        <h2 className="text-base font-semibold text-gray-900 mb-1">Documents to sign</h2>
        <p className="text-xs text-gray-500 mb-4">Additional documents for your client to sign with the proposal.</p>
        <Separator className="mb-4" />

        <div className="grid grid-cols-[1fr_200px_30px] gap-2 py-2 mb-1">
          <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Document name</span>
          <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Must sign to accept proposal</span>
          <span />
        </div>

        {documents.map((doc: DocumentItem) => (
          <div key={doc.id} className="grid grid-cols-[1fr_200px_30px] gap-2 py-3 items-center border-b border-gray-100" data-testid={`document-row-${doc.id}`}>
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-indigo-500" />
              <div>
                <span className="text-sm text-gray-900">{doc.name}</span>
                <p className="text-xs text-gray-400">Signatories:</p>
              </div>
            </div>
            <div className="flex justify-center">
              <Switch
                checked={doc.mustSign}
                onCheckedChange={() => toggleMustSign(doc.id)}
                className="data-[state=checked]:bg-green-500"
                data-testid={`switch-must-sign-${doc.id}`}
              />
            </div>
            <button className="text-gray-400 hover:text-gray-600" data-testid={`button-doc-more-${doc.id}`}>
              <MoreVertical className="w-4 h-4" />
            </button>
          </div>
        ))}

        <Button
          variant="outline"
          size="sm"
          className="text-indigo-600 border-indigo-200 hover:bg-indigo-50 text-xs h-7 mt-4"
          onClick={() =>
            setDocuments((prev: DocumentItem[]) => [
              ...prev,
              { id: `doc-${Date.now()}`, name: "New Document", mustSign: false },
            ])
          }
          data-testid="button-add-document"
        >
          <Plus className="w-3 h-3 mr-1" />
          Add document
        </Button>
      </div>
    </div>
  );
}

function PresentationStep({
  emailExpanded, setEmailExpanded,
  landingExpanded, setLandingExpanded,
  introExpanded, setIntroExpanded,
  pricingExpanded, setPricingExpanded,
  nextStepsExpanded, setNextStepsExpanded,
  presentationTab, setPresentationTab,
  monthlyServices, oneTimeServices,
  monthlyTotal, oneTimeTotal,
}: any) {
  return (
    <div className="flex h-full">
      <div className="w-1/2 overflow-y-auto p-6 border-r border-gray-200">
        <CollapsibleSection
          title="Email"
          subtitle="What your client receives when you send this proposal"
          expanded={emailExpanded}
          onToggle={() => setEmailExpanded(!emailExpanded)}
          testId="section-email"
        >
          <div className="space-y-4">
            <div>
              <label className="text-sm font-semibold text-gray-900 block mb-1">Email template</label>
              <p className="text-xs text-gray-500 mb-2">Select a New Proposal email template</p>
              <div className="flex items-center gap-2">
                <Select defaultValue="new-proposal">
                  <SelectTrigger className="flex-1" data-testid="select-email-template">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new-proposal">New proposal email</SelectItem>
                    <SelectItem value="follow-up">Follow-up email</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" size="sm" className="text-xs h-9" data-testid="button-preview-email">Preview</Button>
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-900 block mb-1">Email a copy</label>
              <p className="text-xs text-gray-500 mb-2">Read-only access</p>
              <div className="flex items-center gap-2">
                <Input placeholder="Enter recipient's email address" className="flex-1" data-testid="input-email-copy" />
                <Button variant="outline" size="sm" className="text-xs h-9" data-testid="button-add-email">+ Add</Button>
              </div>
            </div>
          </div>
        </CollapsibleSection>

        <CollapsibleSection
          title="Landing page"
          subtitle="Optional web content to include with your proposal"
          expanded={landingExpanded}
          onToggle={() => setLandingExpanded(!landingExpanded)}
          testId="section-landing"
        />

        <h3 className="text-base font-semibold text-gray-900 mt-6 mb-3">Proposal pages</h3>

        <CollapsibleSection
          title="Introduction"
          subtitle="Optional page to introduce yourself and your proposal"
          expanded={introExpanded}
          onToggle={() => setIntroExpanded(!introExpanded)}
          testId="section-introduction"
        >
          <div className="space-y-4">
            <div>
              <label className="text-sm font-semibold text-gray-900 block mb-1">Display message from</label>
              <Select defaultValue="panda">
                <SelectTrigger data-testid="select-message-from">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="panda">Panda Accounting LLC &lt;chris.ivanov+pan...</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-900 block mb-1">Introduction message</label>
              <Select defaultValue="intro">
                <SelectTrigger data-testid="select-intro-message">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="intro">Intro Message</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <div className="flex items-center gap-1 px-3 py-2 bg-gray-50 border-b border-gray-200 flex-wrap">
                <Select defaultValue="paragraph">
                  <SelectTrigger className="w-24 h-7 text-xs border-0 bg-transparent">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="paragraph">Paragraph</SelectItem>
                    <SelectItem value="heading1">Heading 1</SelectItem>
                    <SelectItem value="heading2">Heading 2</SelectItem>
                  </SelectContent>
                </Select>
                <Separator orientation="vertical" className="h-5 mx-1" />
                <button className="p-1 hover:bg-gray-200 rounded"><Bold className="w-3.5 h-3.5 text-gray-600" /></button>
                <button className="p-1 hover:bg-gray-200 rounded"><Italic className="w-3.5 h-3.5 text-gray-600" /></button>
                <button className="p-1 hover:bg-gray-200 rounded"><Underline className="w-3.5 h-3.5 text-gray-600" /></button>
                <button className="p-1 hover:bg-gray-200 rounded"><Strikethrough className="w-3.5 h-3.5 text-gray-600" /></button>
                <Separator orientation="vertical" className="h-5 mx-1" />
                <button className="p-1 hover:bg-gray-200 rounded"><LinkIcon className="w-3.5 h-3.5 text-gray-600" /></button>
                <button className="p-1 hover:bg-gray-200 rounded"><Image className="w-3.5 h-3.5 text-gray-600" /></button>
              </div>
              <div className="p-3 border-b border-gray-200">
                <span className="text-xs text-gray-500">Placeholders</span>
                <ChevronDown className="w-3 h-3 text-gray-400 inline ml-1" />
              </div>
              <div className="p-4 min-h-[150px]">
                <p className="text-sm text-gray-600 mb-2">
                  Hi <Badge className="bg-indigo-100 text-indigo-700 text-xs font-normal border-indigo-200">contact.addressee | default:contact.name</Badge>,
                </p>
                <p className="text-sm text-gray-600 mb-3">Here's our proposal for you to review and sign based on an assessment of your current wants and needs.</p>
                <p className="text-sm text-gray-600">The review acceptance flow is very intuitive and will allow you to step through the services proposed, the scope, and an outline of when those services will be provided. We would also draw your attention to any included service terms as any fixed prices quoted will be conditional on these terms being met.</p>
              </div>
            </div>

            <Button variant="outline" size="sm" className="text-xs h-7" data-testid="button-save-intro-template">
              <Save className="w-3 h-3 mr-1" />
              Save as template
            </Button>

            <div className="mt-4">
              <h4 className="text-sm font-semibold text-gray-900 mb-1">More content</h4>
              <p className="text-xs text-gray-500 mb-3">Embed an introductory video or marketing brochure</p>

              <div className="border border-gray-200 rounded-lg p-3 flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-indigo-50 rounded flex items-center justify-center">
                  <FileText className="w-5 h-5 text-indigo-500" />
                </div>
                <div className="flex-1">
                  <span className="text-sm font-medium text-gray-900">Video</span>
                  <p className="text-xs text-gray-500">Add a Loom, YouTube or Vimeo video. <a href="#" className="text-indigo-600">Learn more</a></p>
                </div>
                <Button variant="outline" size="sm" className="text-xs h-7" data-testid="button-add-video">Add</Button>
              </div>
            </div>
          </div>
        </CollapsibleSection>

        <CollapsibleSection
          title="Pricing"
          subtitle="Service pricing and payment schedule"
          expanded={pricingExpanded}
          onToggle={() => setPricingExpanded(!pricingExpanded)}
          testId="section-pricing"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Switch data-testid="switch-per-service-pricing" />
              <div>
                <span className="text-sm font-semibold text-gray-900">Per service pricing</span>
                <p className="text-xs text-gray-500">Show the price for each service</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Switch defaultChecked className="data-[state=checked]:bg-green-500" data-testid="switch-billed-completion" />
              <div>
                <span className="text-sm font-semibold text-gray-900">Billed on completion</span>
                <p className="text-xs text-gray-500">Show one-off services and deposit balances as billed on completion</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Switch data-testid="switch-min-contract-price" />
              <div>
                <span className="text-sm font-semibold text-gray-900">Minimum contract price</span>
                <p className="text-xs text-gray-500">Show the minimum price to pay over the contract period</p>
              </div>
            </div>
            <a href="#" className="text-xs text-indigo-600 hover:underline">Learn more about Pricing page settings</a>
          </div>
        </CollapsibleSection>

        <CollapsibleSection
          title="Next steps"
          subtitle="The last page of the proposal after the client signs"
          expanded={nextStepsExpanded}
          onToggle={() => setNextStepsExpanded(!nextStepsExpanded)}
          testId="section-next-steps"
        >
          <div className="space-y-4">
            <div>
              <label className="text-sm font-semibold text-gray-900 block mb-1">Next steps message</label>
              <Select defaultValue="accepted">
                <SelectTrigger data-testid="select-next-steps-message">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="accepted">Proposal accepted on screen message</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <div className="flex items-center gap-1 px-3 py-2 bg-gray-50 border-b border-gray-200 flex-wrap">
                <Select defaultValue="heading2">
                  <SelectTrigger className="w-24 h-7 text-xs border-0 bg-transparent">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="paragraph">Paragraph</SelectItem>
                    <SelectItem value="heading1">Heading 1</SelectItem>
                    <SelectItem value="heading2">Heading 2</SelectItem>
                  </SelectContent>
                </Select>
                <Separator orientation="vertical" className="h-5 mx-1" />
                <button className="p-1 hover:bg-gray-200 rounded"><Bold className="w-3.5 h-3.5 text-gray-600" /></button>
                <button className="p-1 hover:bg-gray-200 rounded"><Italic className="w-3.5 h-3.5 text-gray-600" /></button>
                <button className="p-1 hover:bg-gray-200 rounded"><Underline className="w-3.5 h-3.5 text-gray-600" /></button>
                <button className="p-1 hover:bg-gray-200 rounded"><Strikethrough className="w-3.5 h-3.5 text-gray-600" /></button>
                <Separator orientation="vertical" className="h-5 mx-1" />
                <button className="p-1 hover:bg-gray-200 rounded"><LinkIcon className="w-3.5 h-3.5 text-gray-600" /></button>
                <button className="p-1 hover:bg-gray-200 rounded"><Image className="w-3.5 h-3.5 text-gray-600" /></button>
              </div>
              <div className="p-3 border-b border-gray-200">
                <span className="text-xs text-gray-500">Placeholders</span>
                <ChevronDown className="w-3 h-3 text-gray-400 inline ml-1" />
              </div>
              <div className="p-4 min-h-[200px]">
                <h3 className="text-lg font-bold text-gray-900 mb-3">Your proposal was successfully accepted.</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Thank you again for choosing <Badge className="bg-indigo-100 text-indigo-700 text-xs font-normal border-indigo-200">Practice name: Panda Accounting LLC</Badge>. We seek to act in the best interests of our clients at all times and provide the highest level of professional services. Please read the next steps below and check your confirmation email.
                </p>
                <h4 className="text-sm font-bold text-gray-900 mb-2">Billing Information</h4>
                <p className="text-sm text-gray-600">
                  For your specific schedule of billings related to your service(s), please refer to the Payment Schedule within your signed engagement letter.
                </p>
              </div>
            </div>

            <Button variant="outline" size="sm" className="text-xs h-7" data-testid="button-save-next-steps-template">
              <Save className="w-3 h-3 mr-1" />
              Save as template
            </Button>

            <div className="mt-4">
              <h4 className="text-sm font-semibold text-gray-900 mb-1">More content</h4>
              <p className="text-xs text-gray-500 mb-3">Embed a video outlining what happens next</p>
              <div className="border border-gray-200 rounded-lg p-3 flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-50 rounded flex items-center justify-center">
                  <FileText className="w-5 h-5 text-indigo-500" />
                </div>
                <div className="flex-1">
                  <span className="text-sm font-medium text-gray-900">Video</span>
                  <p className="text-xs text-gray-500">Add a Loom, YouTube or Vimeo video. <a href="#" className="text-indigo-600">Learn more</a></p>
                </div>
                <Button variant="outline" size="sm" className="text-xs h-7" data-testid="button-add-next-steps-video">Add</Button>
              </div>
            </div>
          </div>
        </CollapsibleSection>
      </div>

      <div className="w-1/2 overflow-y-auto bg-gray-50 p-6">
        <div className="flex justify-center mb-4">
          <div className="inline-flex rounded-lg border border-gray-200 bg-white p-0.5">
            <button
              onClick={() => setPresentationTab("email")}
              className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
                presentationTab === "email" ? "bg-indigo-600 text-white" : "text-gray-600 hover:bg-gray-100"
              }`}
              data-testid="tab-email-preview"
            >
              Email
            </button>
            <button
              onClick={() => setPresentationTab("proposal")}
              className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
                presentationTab === "proposal" ? "bg-indigo-600 text-white" : "text-gray-600 hover:bg-gray-100"
              }`}
              data-testid="tab-proposal-preview"
            >
              Proposal
            </button>
          </div>
        </div>

        {presentationTab === "email" && (
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm" data-testid="preview-email">
            <div className="bg-gray-800 px-4 py-2 flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              <div className="w-3 h-3 rounded-full bg-yellow-500" />
              <div className="w-3 h-3 rounded-full bg-green-500" />
            </div>
            <div className="px-4 py-3 border-b border-gray-100 text-xs text-gray-500 space-y-1">
              <p><span className="font-medium text-gray-700">From:</span> Panda Accounting LLC &lt;chris.ivanov+pandaaccounting@ignitionapp.com&gt;</p>
              <p><span className="font-medium text-gray-700">Subject:</span> Panda Accounting LLC has sent you a proposal for (#PROP-2142)</p>
            </div>
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">Signature requested from <strong>Panda Accounting LLC</strong></h3>
              <p className="text-sm text-gray-600 mb-4">Panda Accounting LLC has sent you a proposal. Please review the proposal and sign it digitally via the following link.</p>
              <Button className="bg-red-500 hover:bg-red-600 text-white text-sm px-6 mb-4" data-testid="button-review-sign">Review and sign</Button>
              <p className="text-sm text-gray-600">This proposal expires on <strong>March 12, 2026</strong>. Please sign before this date as it can no longer be signed afterwards.</p>
            </div>
            <div className="border-t border-gray-200 p-4">
              <p className="text-sm text-gray-900 font-semibold mb-1">Message from Panda Accounting LLC</p>
              <p className="text-xs text-gray-500">(chris.ivanov+pandaaccounting@ignitionapp.com):</p>
              <p className="text-sm text-gray-600 mt-2">Dear [Contact Addressee],</p>
            </div>
          </div>
        )}

        {presentationTab === "proposal" && (
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm" data-testid="preview-proposal">
            <div className="flex items-center gap-1 px-4 py-2 border-b border-gray-100 text-xs text-gray-500">
              {["Introduction", "Brochure", "Options", "Services", "Pricing", "Terms", "Documents", "Next steps"].map((tab) => (
                <button key={tab} className="px-2 py-1 hover:text-gray-700">{tab}</button>
              ))}
            </div>

            <div className="border-t-4 border-green-500" />

            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <span className="text-sm text-gray-600">Panda Accounting LLC</span>
                <span className="text-xs text-gray-400">Starting on acceptance</span>
              </div>

              <h2 className="text-xl font-bold text-gray-900 mb-6">Pricing</h2>

              {monthlyServices.length > 0 && (
                <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-semibold text-gray-900">Billed every month</span>
                    <span className="text-sm font-semibold text-gray-900">${monthlyTotal.toFixed(2)}</span>
                  </div>
                  <p className="text-xs text-gray-500 mb-2">From acceptance, until change required</p>
                  {monthlyServices.map((s: ProposalService) => (
                    <div key={s.id} className="flex items-center gap-2 text-sm text-gray-600 py-1">
                      <Check className="w-3.5 h-3.5 text-green-600" />
                      {s.name}
                    </div>
                  ))}
                </div>
              )}

              {oneTimeServices.length > 0 && (
                <div className="p-4 bg-green-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-semibold text-gray-900">Billed on acceptance</span>
                    <span className="text-sm font-semibold text-gray-900">${oneTimeTotal.toFixed(2)}</span>
                  </div>
                  {oneTimeServices.map((s: ProposalService) => (
                    <div key={s.id} className="flex items-center gap-2 text-sm text-gray-600 py-1">
                      <Check className="w-3.5 h-3.5 text-green-600" />
                      {s.name}
                    </div>
                  ))}
                </div>
              )}

              {monthlyServices.length === 0 && oneTimeServices.length === 0 && (
                <p className="text-sm text-gray-400 text-center py-8">Add services to see pricing preview</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function CollapsibleSection({
  title,
  subtitle,
  expanded,
  onToggle,
  children,
  testId,
}: {
  title: string;
  subtitle: string;
  expanded: boolean;
  onToggle: () => void;
  children?: React.ReactNode;
  testId: string;
}) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 mb-3" data-testid={testId}>
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-4 text-left"
        data-testid={`toggle-${testId}`}
      >
        <div>
          <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
          <p className="text-xs text-gray-500">{subtitle}</p>
        </div>
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-gray-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-gray-400" />
        )}
      </button>
      {expanded && children && (
        <div className="px-4 pb-4 border-t border-gray-100 pt-4">{children}</div>
      )}
    </div>
  );
}

function SendStep({
  proposalName, isNew, proposalId, proposal, handleSave, handleCreateAndSend, sendMutation, createAndSendMutation,
}: any) {
  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      <div className="bg-white rounded-lg border border-gray-200 p-6 text-center" data-testid="section-send">
        <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <Send className="w-8 h-8 text-indigo-600" />
        </div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Ready to send?</h2>
        <p className="text-sm text-gray-500 mb-6 max-w-md mx-auto">
          Review your proposal one last time before sending it to the client. Once sent, the client will receive an email with a link to view and accept the proposal.
        </p>

        <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left max-w-md mx-auto">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">Summary</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Proposal name</span>
              <span className="text-gray-900 font-medium">{proposalName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Status</span>
              <Badge className="bg-green-100 text-green-700 text-xs">
                {proposal?.status || "Draft"}
              </Badge>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3">
          {isNew && (
            <Button
              onClick={handleSave}
              variant="outline"
              className="text-sm"
              data-testid="button-save-draft"
            >
              <Save className="w-4 h-4 mr-1" />
              Save as draft
            </Button>
          )}
          {!isNew && proposal?.status === "draft" && (
            <Button
              onClick={() => sendMutation.mutate()}
              disabled={sendMutation.isPending}
              className="bg-green-600 hover:bg-green-700 text-white text-sm px-6"
              data-testid="button-send-proposal"
            >
              <Send className="w-4 h-4 mr-1" />
              {sendMutation.isPending ? "Sending..." : "Send proposal"}
            </Button>
          )}
          {isNew && (
            <Button
              onClick={handleCreateAndSend}
              disabled={createAndSendMutation?.isPending}
              className="bg-green-600 hover:bg-green-700 text-white text-sm px-6"
              data-testid="button-create-send"
            >
              <Send className="w-4 h-4 mr-1" />
              {createAndSendMutation?.isPending ? "Creating..." : "Create & send"}
            </Button>
          )}
        </div>

        {proposal?.clientToken && (
          <div className="mt-6 pt-4 border-t border-gray-200">
            <p className="text-xs text-gray-500 mb-2">Or share the client link directly:</p>
            <div className="flex items-center justify-center gap-2">
              <code className="text-xs bg-gray-100 px-3 py-1.5 rounded border border-gray-200 text-gray-600">
                {window.location.origin}/view/{proposal.clientToken}
              </code>
              <Button
                variant="outline"
                size="sm"
                className="text-xs h-7"
                onClick={() => {
                  navigator.clipboard.writeText(`${window.location.origin}/view/${proposal.clientToken}`);
                }}
                data-testid="button-copy-link"
              >
                <Copy className="w-3 h-3 mr-1" />
                Copy
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
