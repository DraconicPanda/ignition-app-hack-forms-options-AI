import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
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
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Save,
  Plus,
  Trash2,
  MoreVertical,
  RefreshCw,
  CreditCard,
  Building2,
  FileText,
  Send,
  Check,
  CircleDot,
  Package,
  Layers,
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Proposal, ProposalService, ProposalDocument, ServiceItem } from "@shared/schema";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Search } from "lucide-react";

function generateId(): string {
  return Math.random().toString(36).substring(2, 15);
}

const STEPS = [
  { number: 1, label: "General" },
  { number: 2, label: "Services" },
  { number: 3, label: "Payments" },
  { number: 4, label: "Terms" },
  { number: 5, label: "Documents" },
  { number: 6, label: "Presentation" },
  { number: 7, label: "Send" },
];

const CLIENT_SUGGESTIONS = [
  "Acme Corp",
  "Globex Industries",
  "Initech LLC",
  "Umbrella Corp",
  "Wayne Enterprises",
  "Stark Industries",
  "Oscorp",
  "LexCorp",
];


interface ProposalState {
  name: string;
  client: string;
  status: string;
  startDate: string | null;
  endDate: string | null;
  value: number;
  autoExpire: boolean;
  autoExpireDays: number;
  contractStartType: string;
  contractStartDate: string | null;
  contractLength: number;
  services: ProposalService[];
  paymentMethods: string[];
  requirePaymentDetails: boolean;
  termsContent: string;
  documents: ProposalDocument[];
  presentationEmail: string;
  presentationIntro: string;
  presentationNextSteps: string;
}

const defaultState: ProposalState = {
  name: "Untitled Proposal",
  client: "",
  status: "draft",
  startDate: null,
  endDate: null,
  value: 0,
  autoExpire: true,
  autoExpireDays: 14,
  contractStartType: "on_acceptance",
  contractStartDate: null,
  contractLength: 12,
  services: [],
  paymentMethods: ["credit_debit"],
  requirePaymentDetails: true,
  termsContent: "",
  documents: [],
  presentationEmail: "",
  presentationIntro: "",
  presentationNextSteps: "",
};

function StepIndicator({
  currentStep,
  onStepClick,
}: {
  currentStep: number;
  onStepClick: (step: number) => void;
}) {
  return (
    <div className="flex items-center gap-1 overflow-x-auto px-6 py-3 border-b bg-background" data-testid="step-indicator-bar">
      {STEPS.map((step, index) => {
        const isActive = step.number === currentStep;
        const isPast = step.number < currentStep;
        return (
          <div key={step.number} className="flex items-center gap-1 flex-wrap">
            <button
              onClick={() => onStepClick(step.number)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm whitespace-nowrap transition-colors ${
                isActive
                  ? "bg-primary text-primary-foreground"
                  : isPast
                    ? "text-foreground cursor-pointer"
                    : "text-muted-foreground cursor-pointer"
              }`}
              data-testid={`button-step-${step.number}`}
            >
              <span className={`flex items-center justify-center w-5 h-5 rounded-full text-xs font-medium ${
                isActive
                  ? "bg-primary-foreground text-primary"
                  : isPast
                    ? "bg-primary/20 text-primary"
                    : "bg-muted text-muted-foreground"
              }`}>
                {isPast ? <Check className="w-3 h-3" /> : step.number}
              </span>
              {step.label}
            </button>
            {index < STEPS.length - 1 && (
              <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
            )}
          </div>
        );
      })}
    </div>
  );
}

function StepGeneral({
  state,
  onChange,
}: {
  state: ProposalState;
  onChange: (updates: Partial<ProposalState>) => void;
}) {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const filteredSuggestions = CLIENT_SUGGESTIONS.filter((s) =>
    s.toLowerCase().includes(state.client.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-[700px] mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Proposal</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <Label>Proposal name</Label>
              <span className="text-xs text-muted-foreground" data-testid="text-name-char-count">
                {state.name.length} / 100
              </span>
            </div>
            <Input
              value={state.name}
              onChange={(e) => onChange({ name: e.target.value.slice(0, 100) })}
              placeholder="Untitled Proposal"
              data-testid="input-proposal-name"
            />
          </div>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="space-y-1">
              <Label>Auto-expire</Label>
              <p className="text-sm text-muted-foreground">
                Automatically expire this proposal after a set number of days
              </p>
            </div>
            <Switch
              checked={state.autoExpire}
              onCheckedChange={(checked) => onChange({ autoExpire: checked })}
              data-testid="switch-auto-expire"
            />
          </div>
          {state.autoExpire && (
            <div className="space-y-2">
              <Label>Days until expiry</Label>
              <Input
                type="number"
                value={state.autoExpireDays}
                onChange={(e) => onChange({ autoExpireDays: parseInt(e.target.value) || 14 })}
                min={1}
                max={365}
                data-testid="input-auto-expire-days"
              />
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Client</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Label>Client name</Label>
          <div className="relative">
            <Input
              value={state.client}
              onChange={(e) => {
                onChange({ client: e.target.value });
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
              placeholder="Search or type a client name..."
              data-testid="input-client-name"
            />
            {showSuggestions && state.client && filteredSuggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 z-10 mt-1 border rounded-md bg-popover shadow-md">
                {filteredSuggestions.map((s) => (
                  <button
                    key={s}
                    className="w-full text-left px-3 py-2 text-sm hover-elevate"
                    onMouseDown={() => {
                      onChange({ client: s });
                      setShowSuggestions(false);
                    }}
                    data-testid={`suggestion-client-${s.replace(/\s+/g, "-").toLowerCase()}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Contract</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Contract starts</Label>
            <div className="flex gap-2 flex-wrap">
              <Button
                variant={state.contractStartType === "on_acceptance" ? "default" : "outline"}
                onClick={() => onChange({ contractStartType: "on_acceptance" })}
                data-testid="button-start-on-acceptance"
              >
                On acceptance
              </Button>
              <Button
                variant={state.contractStartType === "specific_date" ? "default" : "outline"}
                onClick={() => onChange({ contractStartType: "specific_date" })}
                data-testid="button-start-specific-date"
              >
                On a specific date
              </Button>
            </div>
          </div>
          {state.contractStartType === "specific_date" && (
            <div className="space-y-2">
              <Label>Start date</Label>
              <Input
                type="date"
                value={state.contractStartDate || ""}
                onChange={(e) => onChange({ contractStartDate: e.target.value || null })}
                data-testid="input-contract-start-date"
              />
            </div>
          )}
          <div className="space-y-2">
            <Label>Minimum contract length</Label>
            <Select
              value={String(state.contractLength)}
              onValueChange={(v) => onChange({ contractLength: parseInt(v) })}
            >
              <SelectTrigger data-testid="select-contract-length">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="3">3 months</SelectItem>
                <SelectItem value="6">6 months</SelectItem>
                <SelectItem value="12">12 months</SelectItem>
                <SelectItem value="24">24 months</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="rounded-md bg-muted/50 p-3 text-sm text-muted-foreground" data-testid="text-contract-term-display">
            Minimum contract term: {state.contractLength} months from{" "}
            {state.contractStartType === "on_acceptance"
              ? "acceptance"
              : state.contractStartDate || "selected date"}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StepServices({
  state,
  onChange,
}: {
  state: ProposalState;
  onChange: (updates: Partial<ProposalState>) => void;
}) {
  const [showTypeDialog, setShowTypeDialog] = useState(false);
  const [showBillingDialog, setShowBillingDialog] = useState(false);
  const [showServicePicker, setShowServicePicker] = useState(false);
  const [selectedType, setSelectedType] = useState<"recurring" | "one_off" | "deposit">("recurring");
  const [pendingLibraryService, setPendingLibraryService] = useState<ServiceItem | null>(null);

  const { data: serviceLibrary = [] } = useQuery<ServiceItem[]>({
    queryKey: ["/api/services"],
  });

  const addService = (type: "recurring" | "one_off" | "deposit", billingType: "on_acceptance" | "on_completion" = "on_acceptance") => {
    const newService: ProposalService = {
      id: generateId(),
      name: pendingLibraryService?.name || "",
      type,
      billingType,
      price: pendingLibraryService?.price || 0,
      quantity: 1,
      billingMode: (pendingLibraryService?.billingMode as "automatic" | "manual") || "automatic",
      optional: false,
    };
    onChange({ services: [...state.services, newService] });
    setPendingLibraryService(null);
  };

  const updateService = (id: string, updates: Partial<ProposalService>) => {
    onChange({
      services: state.services.map((s) =>
        s.id === id ? { ...s, ...updates } : s
      ),
    });
  };

  const removeService = (id: string) => {
    onChange({ services: state.services.filter((s) => s.id !== id) });
  };

  const handleServiceLibrarySelect = (libraryService: ServiceItem) => {
    setPendingLibraryService(libraryService);
    setShowServicePicker(false);
    setShowTypeDialog(true);
  };

  const handleTypeSelect = (type: "recurring" | "one_off" | "deposit") => {
    setSelectedType(type);
    setShowTypeDialog(false);
    if (type === "one_off") {
      setShowBillingDialog(true);
    } else {
      addService(type);
    }
  };

  const recurringServices = state.services.filter((s) => s.type === "recurring");
  const oneTimeServices = state.services.filter((s) => s.type !== "recurring");

  const totalRecurring = recurringServices.reduce((sum, s) => sum + s.price * s.quantity, 0);
  const totalOneTime = oneTimeServices.reduce((sum, s) => sum + s.price * s.quantity, 0);
  const totalValue = totalRecurring + totalOneTime;

  useEffect(() => {
    onChange({ value: totalValue });
  }, [totalValue]);

  if (state.services.length === 0) {
    return (
      <div className="max-w-[700px] mx-auto">
        <Card>
          <CardContent className="py-16 flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
              <Package className="w-8 h-8 text-muted-foreground" />
            </div>
            <div className="text-center space-y-1">
              <h3 className="font-semibold text-lg" data-testid="text-services-empty-title">Add services to your proposal</h3>
              <p className="text-sm text-muted-foreground">
                Services define what you'll deliver and how much you'll charge
              </p>
            </div>
            <Button onClick={() => setShowServicePicker(true)} data-testid="button-add-service-empty">
              <Plus className="w-4 h-4 mr-2" />
              Add service
            </Button>
          </CardContent>
        </Card>

        <ServicePickerDialog
          open={showServicePicker}
          onOpenChange={setShowServicePicker}
          services={serviceLibrary}
          onSelect={handleServiceLibrarySelect}
        />
        <ServiceTypeDialog
          open={showTypeDialog}
          onOpenChange={(open) => {
            setShowTypeDialog(open);
            if (!open) setPendingLibraryService(null);
          }}
          onSelect={handleTypeSelect}
        />
        <BillingTypeDialog
          open={showBillingDialog}
          onOpenChange={(open) => {
            setShowBillingDialog(open);
            if (!open) setPendingLibraryService(null);
          }}
          onSelect={(billingType) => {
            addService("one_off", billingType);
            setShowBillingDialog(false);
          }}
        />
      </div>
    );
  }

  return (
    <div className="max-w-[900px] mx-auto space-y-6">
      {recurringServices.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0">
            <CardTitle className="text-base">Every month</CardTitle>
          </CardHeader>
          <CardContent>
            <ServiceTable
              services={recurringServices}
              serviceLibrary={serviceLibrary}
              onUpdate={updateService}
              onRemove={removeService}
            />
            <div className="flex justify-end mt-4 pt-3 border-t">
              <div className="text-sm font-medium" data-testid="text-subtotal-recurring">
                Subtotal: ${(totalRecurring / 100).toFixed(2)} / month
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {oneTimeServices.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0">
            <CardTitle className="text-base">One time</CardTitle>
          </CardHeader>
          <CardContent>
            <ServiceTable
              services={oneTimeServices}
              serviceLibrary={serviceLibrary}
              onUpdate={updateService}
              onRemove={removeService}
            />
            <div className="flex justify-end mt-4 pt-3 border-t">
              <div className="text-sm font-medium" data-testid="text-subtotal-onetime">
                Subtotal: ${(totalOneTime / 100).toFixed(2)}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex items-center justify-between gap-4 flex-wrap">
        <Button variant="outline" onClick={() => setShowServicePicker(true)} data-testid="button-add-service">
          <Plus className="w-4 h-4 mr-2" />
          Add service
        </Button>
        <div className="text-sm font-semibold" data-testid="text-total-value">
          Minimum value: ${(totalValue / 100).toFixed(2)}
        </div>
      </div>

      <ServicePickerDialog
        open={showServicePicker}
        onOpenChange={setShowServicePicker}
        services={serviceLibrary}
        onSelect={handleServiceLibrarySelect}
      />
      <ServiceTypeDialog
        open={showTypeDialog}
        onOpenChange={(open) => {
          setShowTypeDialog(open);
          if (!open) setPendingLibraryService(null);
        }}
        onSelect={handleTypeSelect}
      />
      <BillingTypeDialog
        open={showBillingDialog}
        onOpenChange={(open) => {
          setShowBillingDialog(open);
          if (!open) setPendingLibraryService(null);
        }}
        onSelect={(billingType) => {
          addService("one_off", billingType);
          setShowBillingDialog(false);
        }}
      />
    </div>
  );
}

function ServicePickerDialog({
  open,
  onOpenChange,
  services,
  onSelect,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  services: ServiceItem[];
  onSelect: (service: ServiceItem) => void;
}) {
  const [search, setSearch] = useState("");

  const filteredServices = useMemo(() => {
    if (!search) return services;
    const lower = search.toLowerCase();
    return services.filter((s) => s.name.toLowerCase().includes(lower));
  }, [services, search]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Select a service</DialogTitle>
          <DialogDescription>Choose a service from your library</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search services..."
              className="pl-9"
              data-testid="input-service-picker-search"
            />
          </div>
          <div className="max-h-[300px] overflow-y-auto space-y-1">
            {filteredServices.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4" data-testid="text-no-services-found">No services found</p>
            )}
            {filteredServices.map((service) => (
              <button
                key={service.id}
                className="w-full text-left px-3 py-2 rounded-md text-sm hover-elevate flex items-center justify-between gap-2"
                onClick={() => {
                  onSelect(service);
                  setSearch("");
                }}
                data-testid={`button-pick-service-${service.id}`}
              >
                <div className="min-w-0">
                  <div className="font-medium truncate">{service.name}</div>
                  <div className="text-xs text-muted-foreground">{service.category}</div>
                </div>
                <span className="text-sm text-muted-foreground shrink-0">
                  ${(service.price / 100).toFixed(2)}
                </span>
              </button>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ServiceTypeDialog({
  open,
  onOpenChange,
  onSelect,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (type: "recurring" | "one_off" | "deposit") => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>What type of service?</DialogTitle>
          <DialogDescription>Choose how this service will be billed</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 py-2">
          <Card className="cursor-pointer hover-elevate" onClick={() => onSelect("recurring")} data-testid="card-service-type-recurring">
            <CardContent className="flex items-start gap-4 p-4">
              <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                <RefreshCw className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h4 className="font-medium">Recurring</h4>
                <p className="text-sm text-muted-foreground">Billed in cycles (monthly, quarterly, etc.)</p>
              </div>
            </CardContent>
          </Card>
          <Card className="cursor-pointer hover-elevate" onClick={() => onSelect("one_off")} data-testid="card-service-type-one-off">
            <CardContent className="flex items-start gap-4 p-4">
              <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                <CircleDot className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h4 className="font-medium">One-off</h4>
                <p className="text-sm text-muted-foreground">Billed once for this service</p>
              </div>
            </CardContent>
          </Card>
          <Card className="cursor-pointer hover-elevate" onClick={() => onSelect("deposit")} data-testid="card-service-type-deposit">
            <CardContent className="flex items-start gap-4 p-4">
              <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                <Layers className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h4 className="font-medium">Deposit</h4>
                <p className="text-sm text-muted-foreground">Billed upfront, remaining balance later</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function BillingTypeDialog({
  open,
  onOpenChange,
  onSelect,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (billingType: "on_acceptance" | "on_completion") => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>How will this one-off service be billed?</DialogTitle>
          <DialogDescription>Choose when you want to bill for this service</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 py-2">
          <Card className="cursor-pointer hover-elevate" onClick={() => onSelect("on_acceptance")} data-testid="card-billing-on-acceptance">
            <CardContent className="flex items-start gap-4 p-4">
              <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                <Check className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h4 className="font-medium">On acceptance</h4>
                <p className="text-sm text-muted-foreground">Bill when the client accepts the proposal</p>
              </div>
            </CardContent>
          </Card>
          <Card className="cursor-pointer hover-elevate" onClick={() => onSelect("on_completion")} data-testid="card-billing-on-completion">
            <CardContent className="flex items-start gap-4 p-4">
              <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h4 className="font-medium">On completion</h4>
                <p className="text-sm text-muted-foreground">Bill when the service is completed</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ServiceNameCombobox({
  value,
  serviceLibrary,
  onChange,
  serviceId,
}: {
  value: string;
  serviceLibrary: ServiceItem[];
  onChange: (name: string, libraryService?: ServiceItem) => void;
  serviceId: string;
}) {
  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState(value);

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  const filtered = useMemo(() => {
    if (!inputValue) return serviceLibrary;
    const lower = inputValue.toLowerCase();
    return serviceLibrary.filter((s) => s.name.toLowerCase().includes(lower));
  }, [serviceLibrary, inputValue]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Input
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            onChange(e.target.value);
            if (!open) setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Service name"
          data-testid={`input-service-name-${serviceId}`}
        />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[280px] p-0" onOpenAutoFocus={(e) => e.preventDefault()}>
        <div className="max-h-[200px] overflow-y-auto">
          {filtered.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-3">No services found</p>
          )}
          {filtered.map((s) => (
            <button
              key={s.id}
              className="w-full text-left px-3 py-2 text-sm hover-elevate flex items-center justify-between gap-2"
              onClick={() => {
                onChange(s.name, s);
                setInputValue(s.name);
                setOpen(false);
              }}
              data-testid={`library-service-${s.id}`}
            >
              <span className="truncate">{s.name}</span>
              <span className="text-xs text-muted-foreground shrink-0">${(s.price / 100).toFixed(2)}</span>
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function ServiceTable({
  services,
  serviceLibrary,
  onUpdate,
  onRemove,
}: {
  services: ProposalService[];
  serviceLibrary: ServiceItem[];
  onUpdate: (id: string, updates: Partial<ProposalService>) => void;
  onRemove: (id: string) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-[1fr_120px_60px_120px_60px_40px] gap-2 text-xs text-muted-foreground font-medium px-1">
        <span>SERVICE</span>
        <span>PRICE</span>
        <span>QTY</span>
        <span>BILLING MODE</span>
        <span>OPT.</span>
        <span></span>
      </div>
      {services.map((service) => (
        <div key={service.id} className="grid grid-cols-[1fr_120px_60px_120px_60px_40px] gap-2 items-center" data-testid={`row-service-${service.id}`}>
          <ServiceNameCombobox
            value={service.name}
            serviceLibrary={serviceLibrary}
            onChange={(name, libraryService) => {
              if (libraryService) {
                onUpdate(service.id, {
                  name: libraryService.name,
                  price: libraryService.price,
                  billingMode: (libraryService.billingMode as "automatic" | "manual"),
                });
              } else {
                onUpdate(service.id, { name });
              }
            }}
            serviceId={service.id}
          />
          <Input
            type="number"
            value={service.price / 100}
            onChange={(e) => onUpdate(service.id, { price: Math.round(parseFloat(e.target.value || "0") * 100) })}
            min={0}
            step={0.01}
            data-testid={`input-service-price-${service.id}`}
          />
          <Input
            type="number"
            value={service.quantity}
            onChange={(e) => onUpdate(service.id, { quantity: parseInt(e.target.value) || 1 })}
            min={1}
            data-testid={`input-service-qty-${service.id}`}
          />
          <Select
            value={service.billingMode}
            onValueChange={(v) => onUpdate(service.id, { billingMode: v as "automatic" | "manual" })}
          >
            <SelectTrigger data-testid={`select-billing-mode-${service.id}`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="automatic">Automatic</SelectItem>
              <SelectItem value="manual">Manual</SelectItem>
            </SelectContent>
          </Select>
          <Switch
            checked={service.optional}
            onCheckedChange={(checked) => onUpdate(service.id, { optional: checked })}
            data-testid={`switch-optional-${service.id}`}
          />
          <Button
            size="icon"
            variant="ghost"
            onClick={() => onRemove(service.id)}
            data-testid={`button-remove-service-${service.id}`}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      ))}
    </div>
  );
}

function StepPayments({
  state,
  onChange,
}: {
  state: ProposalState;
  onChange: (updates: Partial<ProposalState>) => void;
}) {
  const togglePaymentMethod = (method: string) => {
    const methods = state.paymentMethods.includes(method)
      ? state.paymentMethods.filter((m) => m !== method)
      : [...state.paymentMethods, method];
    onChange({ paymentMethods: methods });
  };

  return (
    <div className="max-w-[700px] mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>How the client can pay</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Card
            className={`cursor-pointer hover-elevate ${state.paymentMethods.includes("credit_debit") ? "border-primary" : ""}`}
            onClick={() => togglePaymentMethod("credit_debit")}
            data-testid="card-payment-credit-debit"
          >
            <CardContent className="flex items-center gap-4 p-4">
              <div className="w-10 h-10 rounded-md bg-muted flex items-center justify-center shrink-0">
                <CreditCard className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h4 className="font-medium">Credit / Debit card</h4>
                <p className="text-sm text-muted-foreground">Accept Visa, Mastercard, and other cards</p>
              </div>
              <div className={`w-5 h-5 rounded border flex items-center justify-center ${
                state.paymentMethods.includes("credit_debit") ? "bg-primary border-primary" : "border-muted-foreground/30"
              }`}>
                {state.paymentMethods.includes("credit_debit") && <Check className="w-3 h-3 text-primary-foreground" />}
              </div>
            </CardContent>
          </Card>
          <Card
            className={`cursor-pointer hover-elevate ${state.paymentMethods.includes("ach") ? "border-primary" : ""}`}
            onClick={() => togglePaymentMethod("ach")}
            data-testid="card-payment-ach"
          >
            <CardContent className="flex items-center gap-4 p-4">
              <div className="w-10 h-10 rounded-md bg-muted flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h4 className="font-medium">ACH Transfer</h4>
                <p className="text-sm text-muted-foreground">Accept bank transfers via ACH</p>
              </div>
              <div className={`w-5 h-5 rounded border flex items-center justify-center ${
                state.paymentMethods.includes("ach") ? "bg-primary border-primary" : "border-muted-foreground/30"
              }`}>
                {state.paymentMethods.includes("ach") && <Check className="w-3 h-3 text-primary-foreground" />}
              </div>
            </CardContent>
          </Card>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex items-center justify-between gap-4 p-6 flex-wrap">
          <div className="space-y-1">
            <h4 className="font-medium">Require payment details</h4>
            <p className="text-sm text-muted-foreground">
              Require clients to enter payment details when accepting the proposal
            </p>
          </div>
          <Switch
            checked={state.requirePaymentDetails}
            onCheckedChange={(checked) => onChange({ requirePaymentDetails: checked })}
            data-testid="switch-require-payment-details"
          />
        </CardContent>
      </Card>
    </div>
  );
}

function StepTerms({
  state,
  onChange,
}: {
  state: ProposalState;
  onChange: (updates: Partial<ProposalState>) => void;
}) {
  return (
    <div className="max-w-[700px] mx-auto space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 flex-wrap">
          <CardTitle>Terms & Conditions</CardTitle>
          <Select value="default" onValueChange={() => {}}>
            <SelectTrigger className="w-[200px]" data-testid="select-terms-template">
              <SelectValue placeholder="Select template" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="default">Default Template</SelectItem>
              <SelectItem value="standard">Standard Agreement</SelectItem>
              <SelectItem value="custom">Custom</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            value={state.termsContent}
            onChange={(e) => onChange({ termsContent: e.target.value })}
            placeholder="Enter your terms and conditions here...&#10;&#10;You can use placeholder tokens like {{client_name}}, {{start_date}}, {{contract_length}} which will be replaced when sending."
            className="min-h-[300px] font-mono text-sm"
            data-testid="textarea-terms-content"
          />
          <div className="flex justify-end">
            <Button variant="outline" data-testid="button-save-terms-template">
              Save as template
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StepDocuments({
  state,
  onChange,
}: {
  state: ProposalState;
  onChange: (updates: Partial<ProposalState>) => void;
}) {
  const addDocument = () => {
    const newDoc: ProposalDocument = {
      id: generateId(),
      name: "",
      mustSign: true,
    };
    onChange({ documents: [...state.documents, newDoc] });
  };

  const updateDocument = (id: string, updates: Partial<ProposalDocument>) => {
    onChange({
      documents: state.documents.map((d) =>
        d.id === id ? { ...d, ...updates } : d
      ),
    });
  };

  const removeDocument = (id: string) => {
    onChange({ documents: state.documents.filter((d) => d.id !== id) });
  };

  return (
    <div className="max-w-[700px] mx-auto space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 flex-wrap">
          <CardTitle>Documents to sign</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {state.documents.length > 0 && (
            <div className="space-y-3">
              <div className="grid grid-cols-[1fr_200px_40px] gap-2 text-xs text-muted-foreground font-medium px-1">
                <span>DOCUMENT NAME</span>
                <span>MUST SIGN TO ACCEPT</span>
                <span></span>
              </div>
              {state.documents.map((doc) => (
                <div key={doc.id} className="grid grid-cols-[1fr_200px_40px] gap-2 items-center" data-testid={`row-document-${doc.id}`}>
                  <Input
                    value={doc.name}
                    onChange={(e) => updateDocument(doc.id, { name: e.target.value })}
                    placeholder="Document name"
                    data-testid={`input-document-name-${doc.id}`}
                  />
                  <div className="flex justify-center">
                    <Switch
                      checked={doc.mustSign}
                      onCheckedChange={(checked) => updateDocument(doc.id, { mustSign: checked })}
                      data-testid={`switch-must-sign-${doc.id}`}
                    />
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => removeDocument(doc.id)}
                    data-testid={`button-remove-document-${doc.id}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
          {state.documents.length === 0 && (
            <div className="text-center py-8 text-sm text-muted-foreground" data-testid="text-documents-empty">
              No documents added yet
            </div>
          )}
          <Button variant="outline" onClick={addDocument} data-testid="button-add-document">
            <Plus className="w-4 h-4 mr-2" />
            Add document
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function StepPresentation({
  state,
  onChange,
}: {
  state: ProposalState;
  onChange: (updates: Partial<ProposalState>) => void;
}) {
  return (
    <div className="max-w-[1000px] mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Email</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Email template</Label>
                <Select value="default" onValueChange={() => {}}>
                  <SelectTrigger data-testid="select-email-template">
                    <SelectValue placeholder="Select template" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="default">Default</SelectItem>
                    <SelectItem value="formal">Formal</SelectItem>
                    <SelectItem value="casual">Casual</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Email body</Label>
                <Textarea
                  value={state.presentationEmail}
                  onChange={(e) => onChange({ presentationEmail: e.target.value })}
                  placeholder="Write the email that will accompany your proposal..."
                  className="min-h-[120px]"
                  data-testid="textarea-presentation-email"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Introduction</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Label>Intro message</Label>
              <Textarea
                value={state.presentationIntro}
                onChange={(e) => onChange({ presentationIntro: e.target.value })}
                placeholder="Write an introduction for your proposal landing page..."
                className="min-h-[100px]"
                data-testid="textarea-presentation-intro"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Next steps</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Label>Next steps message</Label>
              <Textarea
                value={state.presentationNextSteps}
                onChange={(e) => onChange({ presentationNextSteps: e.target.value })}
                placeholder="Describe what happens after the client accepts..."
                className="min-h-[100px]"
                data-testid="textarea-presentation-next-steps"
              />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <div className="text-sm font-medium text-muted-foreground">Preview</div>
          <Card>
            <CardContent className="p-6">
              <div className="rounded-md border bg-muted/30 p-4 space-y-4">
                <div className="flex gap-2 border-b pb-2">
                  <button className="text-xs font-medium px-3 py-1 rounded-md bg-primary text-primary-foreground">
                    Email
                  </button>
                  <button className="text-xs font-medium px-3 py-1 rounded-md text-muted-foreground">
                    Proposal
                  </button>
                </div>
                <div className="space-y-3">
                  <div className="text-sm font-medium" data-testid="text-preview-proposal-name">
                    {state.name || "Untitled Proposal"}
                  </div>
                  <div className="text-xs text-muted-foreground" data-testid="text-preview-client">
                    To: {state.client || "Client"}
                  </div>
                  <Separator />
                  <div className="text-sm whitespace-pre-wrap" data-testid="text-preview-email-body">
                    {state.presentationEmail || "Your email content will appear here..."}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function StepSend({
  state,
  onSend,
  isPending,
}: {
  state: ProposalState;
  onSend: () => void;
  isPending: boolean;
}) {
  const totalValue = state.services.reduce((sum, s) => sum + s.price * s.quantity, 0);

  return (
    <div className="max-w-[600px] mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Review proposal</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-muted-foreground">Proposal name</div>
              <div className="text-sm font-medium" data-testid="text-review-name">{state.name}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Client</div>
              <div className="text-sm font-medium" data-testid="text-review-client">{state.client || "Not specified"}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Contract length</div>
              <div className="text-sm font-medium" data-testid="text-review-contract-length">{state.contractLength} months</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Total value</div>
              <div className="text-sm font-medium" data-testid="text-review-value">${(totalValue / 100).toFixed(2)}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Services</div>
              <div className="text-sm font-medium" data-testid="text-review-services-count">{state.services.length} service(s)</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Documents</div>
              <div className="text-sm font-medium" data-testid="text-review-documents-count">{state.documents.length} document(s)</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Payment methods</div>
              <div className="text-sm font-medium" data-testid="text-review-payment-methods">
                {state.paymentMethods.map((m) => m === "credit_debit" ? "Credit/Debit" : "ACH").join(", ") || "None"}
              </div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Contract starts</div>
              <div className="text-sm font-medium" data-testid="text-review-start-type">
                {state.contractStartType === "on_acceptance" ? "On acceptance" : state.contractStartDate || "Specific date"}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-center">
        <Button onClick={onSend} disabled={isPending} data-testid="button-send-proposal">
          <Send className="w-4 h-4 mr-2" />
          {isPending ? "Sending..." : "Send proposal"}
        </Button>
      </div>
    </div>
  );
}

export default function ProposalEditor() {
  const params = useParams<{ id?: string }>();
  const [location] = useLocation();
  const isEditing = !location.endsWith("/new") && !!params.id;
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const [currentStep, setCurrentStep] = useState(1);
  const [state, setState] = useState<ProposalState>(defaultState);

  const { data: proposal, isLoading } = useQuery<Proposal>({
    queryKey: ["/api/proposals", params.id],
    enabled: isEditing,
  });

  useEffect(() => {
    if (proposal) {
      setState({
        name: proposal.name,
        client: proposal.client,
        status: proposal.status,
        startDate: proposal.startDate,
        endDate: proposal.endDate,
        value: proposal.value,
        autoExpire: proposal.autoExpire,
        autoExpireDays: proposal.autoExpireDays,
        contractStartType: proposal.contractStartType,
        contractStartDate: proposal.contractStartDate,
        contractLength: proposal.contractLength,
        services: proposal.services || [],
        paymentMethods: proposal.paymentMethods || ["credit_debit"],
        requirePaymentDetails: proposal.requirePaymentDetails,
        termsContent: proposal.termsContent,
        documents: proposal.documents || [],
        presentationEmail: proposal.presentationEmail,
        presentationIntro: proposal.presentationIntro,
        presentationNextSteps: proposal.presentationNextSteps,
      });
    }
  }, [proposal]);

  const handleChange = (updates: Partial<ProposalState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const data = { ...state };
      if (isEditing) {
        await apiRequest("PATCH", `/api/proposals/${params.id}`, data);
      } else {
        await apiRequest("POST", "/api/proposals", data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/proposals"] });
      toast({ title: isEditing ? "Proposal updated" : "Proposal created" });
      navigate("/proposals");
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const goNext = () => {
    if (currentStep < 7) setCurrentStep(currentStep + 1);
  };

  const goPrev = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  if (isEditing && isLoading) {
    return (
      <div className="p-6 max-w-[800px] mx-auto space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  return (
    <div className="min-h-full flex flex-col bg-muted/30">
      <div className="sticky top-0 z-20 bg-background border-b px-6 py-3 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2 text-sm flex-wrap">
          <button
            onClick={() => navigate("/proposals")}
            className="text-muted-foreground hover:text-foreground transition-colors"
            data-testid="link-back-proposals"
          >
            Proposals
          </button>
          <span className="text-muted-foreground">/</span>
          <span className="text-foreground font-medium" data-testid="text-editor-title">
            {state.name || "Untitled Proposal"}
          </span>
          <Badge variant="secondary" className="text-xs" data-testid="badge-status">
            {isEditing ? state.status.replace(/_/g, " ") : "New"}
          </Badge>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-muted-foreground" data-testid="text-save-status">
            {saveMutation.isPending ? "Saving..." : "Not saved"}
          </span>
          <Button variant="outline" onClick={() => {}} data-testid="button-preview">
            <Eye className="w-4 h-4 mr-2" />
            Preview
          </Button>
          <Button variant="outline" onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} data-testid="button-save-close">
            <Save className="w-4 h-4 mr-2" />
            Save & close
          </Button>
          {currentStep < 7 ? (
            <Button onClick={goNext} data-testid="button-next">
              Next
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          ) : (
            <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} data-testid="button-finish">
              {saveMutation.isPending ? "Saving..." : "Finish"}
            </Button>
          )}
        </div>
      </div>

      <StepIndicator currentStep={currentStep} onStepClick={setCurrentStep} />

      <div className="flex items-center justify-between gap-4 px-6 py-2 border-b bg-background">
        <Button
          variant="ghost"
          size="sm"
          onClick={goPrev}
          disabled={currentStep === 1}
          data-testid="button-prev-step"
        >
          <ChevronLeft className="w-4 h-4 mr-1" />
          Previous
        </Button>
        <span className="text-sm text-muted-foreground" data-testid="text-step-label">
          Step {currentStep} of 7: {STEPS[currentStep - 1].label}
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={goNext}
          disabled={currentStep === 7}
          data-testid="button-next-step"
        >
          Next
          <ChevronRight className="w-4 h-4 ml-1" />
        </Button>
      </div>

      <div className="flex-1 overflow-auto p-6">
        {currentStep === 1 && <StepGeneral state={state} onChange={handleChange} />}
        {currentStep === 2 && <StepServices state={state} onChange={handleChange} />}
        {currentStep === 3 && <StepPayments state={state} onChange={handleChange} />}
        {currentStep === 4 && <StepTerms state={state} onChange={handleChange} />}
        {currentStep === 5 && <StepDocuments state={state} onChange={handleChange} />}
        {currentStep === 6 && <StepPresentation state={state} onChange={handleChange} />}
        {currentStep === 7 && <StepSend state={state} onSend={() => saveMutation.mutate()} isPending={saveMutation.isPending} />}
      </div>
    </div>
  );
}
