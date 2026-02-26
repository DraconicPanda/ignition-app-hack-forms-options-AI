import { useState } from "react";
import { Link, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import {
  ChevronRight,
  ChevronDown,
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Undo2,
  Redo2,
  Code,
  Info,
  Sparkles,
  Zap,
} from "lucide-react";

interface ServiceData {
  id: string;
  name: string;
  description: string;
  priceType: string;
  price: number;
  taxRate: string;
  billingMode: string;
  activeServices: number;
}

const SERVICES_DB: Record<string, ServiceData> = {
  s1: { id: "s1", name: "1099 Preparation", description: "Preparation of 1099 forms for contractors and vendors.", priceType: "Fixed", price: 200, taxRate: "Exempt (0.00%)", billingMode: "Automatic", activeServices: 1 },
  s2: { id: "s2", name: "1120S S-Corporation Tax Return", description: "Complete preparation and filing of S-Corporation tax returns.", priceType: "Fixed", price: 1500, taxRate: "Exempt (0.00%)", billingMode: "Automatic", activeServices: 6 },
  s3: { id: "s3", name: "Accounting Services - Basic Annual Accounting Services", description: "Based on the information being entered and reconciled in an accounting software package.\n\nThis includes:\n\n• Preparation of Annual Special Purpose Financial Reports including fixed asset schedule\n• Preparation of your Income Tax Return\n• Dividend Statements\n• Access to our email advice line", priceType: "Fixed", price: 500, taxRate: "Exempt (0.00%)", billingMode: "Automatic", activeServices: 5 },
  s4: { id: "s4", name: "Accounting Services - Annual (up to $100K)", description: "Annual accounting services for businesses with revenue up to $100K.", priceType: "Fixed", price: 100, taxRate: "Exempt (0.00%)", billingMode: "Automatic", activeServices: 4 },
  s5: { id: "s5", name: "Accounting Services - Annual (up to $1M)", description: "Annual accounting services for businesses with revenue up to $1M.", priceType: "Fixed", price: 750, taxRate: "Exempt (0.00%)", billingMode: "Automatic", activeServices: 1 },
  s6: { id: "s6", name: "Accounting Services - Annual (up to $500K)", description: "Annual accounting services for businesses with revenue up to $500K.", priceType: "Fixed", price: 250, taxRate: "Exempt (0.00%)", billingMode: "Automatic", activeServices: 3 },
  s7: { id: "s7", name: "Basic Company/Trust Annual Accounting", description: "Annual accounting services for company and trust structures.", priceType: "Fixed", price: 400, taxRate: "Exempt (0.00%)", billingMode: "Manual", activeServices: 1 },
  s8: { id: "s8", name: "Budgeting & Forecasting Services", description: "Comprehensive budgeting and financial forecasting services.", priceType: "Fixed", price: 170, taxRate: "Exempt (0.00%)", billingMode: "Automatic", activeServices: 0 },
  s9: { id: "s9", name: "Initial Budgeting & Cash Flow Forecasting", description: "Initial setup of budgeting and cash flow forecasting models.", priceType: "Fixed", price: 1600, taxRate: "Exempt (0.00%)", billingMode: "Manual", activeServices: 0 },
  s10: { id: "s10", name: "Monthly Bookkeeping", description: "Monthly bookkeeping and reconciliation services.", priceType: "Fixed", price: 550, taxRate: "Exempt (0.00%)", billingMode: "Automatic", activeServices: 7 },
  s11: { id: "s11", name: "Consulting - Unit Cost", description: "Consulting services billed per unit/hour.", priceType: "Unit Price", price: 75, taxRate: "Exempt (0.00%)", billingMode: "Automatic", activeServices: 2 },
  s12: { id: "s12", name: "Premium Annual Accounting Services", description: "Premium tier annual accounting and advisory services.", priceType: "Fixed", price: 800, taxRate: "Exempt (0.00%)", billingMode: "Manual", activeServices: 0 },
};

export default function ServiceEditor() {
  const params = useParams<{ id: string }>();
  const serviceId = params.id;
  const existing = serviceId ? SERVICES_DB[serviceId] : null;
  const isNew = !existing;
  const { toast } = useToast();

  const [name, setName] = useState(existing?.name ?? "");
  const [description, setDescription] = useState(existing?.description ?? "");
  const [priceType, setPriceType] = useState(existing?.priceType ?? "Fixed");
  const [price, setPrice] = useState(existing?.price?.toString() ?? "");
  const [taxRate, setTaxRate] = useState(existing?.taxRate ?? "Exempt (0.00%)");
  const [billingMode, setBillingMode] = useState(existing?.billingMode ?? "Automatic");
  const [activeTab, setActiveTab] = useState<"details" | "apps">("details");
  const [serviceTermsEnabled, setServiceTermsEnabled] = useState(false);

  const handleSave = () => {
    if (!name) {
      toast({ title: "Name is required", variant: "destructive" });
      return;
    }
    toast({ title: isNew ? "Service created" : "Service saved" });
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-border">
        <div className="flex items-center gap-2 text-sm min-w-0">
          <Link href="/services">
            <span className="text-primary hover:underline cursor-pointer" data-testid="link-services-breadcrumb">
              Services
            </span>
          </Link>
          <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
          <span className="font-medium truncate" data-testid="text-service-breadcrumb-name">
            {name || "New Service"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5" data-testid="button-more-actions-service">
            More actions
            <ChevronDown className="w-3.5 h-3.5" />
          </Button>
          <Button size="sm" onClick={handleSave} data-testid="button-save-service">
            Save
          </Button>
        </div>
      </div>

      <div className="border-b border-border">
        <div className="px-6 pt-1">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setActiveTab("details")}
              className={`px-3 py-2 text-sm font-medium transition-colors relative ${
                activeTab === "details" ? "text-primary" : "text-muted-foreground hover:text-foreground"
              }`}
              data-testid="tab-service-details"
            >
              Details
              {activeTab === "details" && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-t" />
              )}
            </button>
            <button
              onClick={() => setActiveTab("apps")}
              className={`px-3 py-2 text-sm font-medium transition-colors relative ${
                activeTab === "apps" ? "text-primary" : "text-muted-foreground hover:text-foreground"
              }`}
              data-testid="tab-service-apps"
            >
              Apps
              {activeTab === "apps" && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-t" />
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        {activeTab === "details" ? (
          <div className="p-6 max-w-5xl">
            <p className="text-sm text-muted-foreground mb-6">
              Set the default service details. You can adjust them in proposals, instant bills, and more.
            </p>

            <div className="flex gap-6">
              <div className="flex-1">
                <Card>
                  <CardContent className="p-6">
                    <h2 className="text-base font-semibold mb-1">Service details</h2>
                    <p className="text-xs text-muted-foreground mb-5">
                      Name your service and outline its scope. Explain what you'll do, exclusions and software used.
                    </p>

                    <div className="flex flex-col gap-5">
                      <div className="flex flex-col gap-1.5">
                        <Label>Name *</Label>
                        <Input
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Service name"
                          data-testid="input-service-name"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between">
                          <Label>Description</Label>
                          <span className="text-xs text-muted-foreground">
                            Describe the work you'll provide. Need inspiration?{" "}
                            <button className="text-primary inline-flex items-center gap-1 hover:underline" data-testid="button-generate-ai">
                              <Sparkles className="w-3 h-3" />
                              Generate description with AI
                            </button>
                          </span>
                        </div>

                        <div className="border border-border rounded-md">
                          <div className="flex items-center gap-0.5 px-2 py-1.5 border-b border-border bg-muted/30 flex-wrap">
                            <Select defaultValue="paragraph">
                              <SelectTrigger className="w-28 h-7 text-xs border-0 bg-transparent shadow-none">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="paragraph">Paragraph</SelectItem>
                                <SelectItem value="heading1">Heading 1</SelectItem>
                                <SelectItem value="heading2">Heading 2</SelectItem>
                              </SelectContent>
                            </Select>
                            <div className="h-4 w-px bg-border mx-1" />
                            <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Bold">
                              <Bold className="w-3.5 h-3.5" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Italic">
                              <Italic className="w-3.5 h-3.5" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Underline">
                              <Underline className="w-3.5 h-3.5" />
                            </Button>
                            <div className="h-4 w-px bg-border mx-1" />
                            <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Align left">
                              <AlignLeft className="w-3.5 h-3.5" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Align center">
                              <AlignCenter className="w-3.5 h-3.5" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Align right">
                              <AlignRight className="w-3.5 h-3.5" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Justify">
                              <AlignJustify className="w-3.5 h-3.5" />
                            </Button>
                            <div className="h-4 w-px bg-border mx-1" />
                            <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Bullet list">
                              <List className="w-3.5 h-3.5" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Numbered list">
                              <ListOrdered className="w-3.5 h-3.5" />
                            </Button>
                            <div className="h-4 w-px bg-border mx-1" />
                            <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Undo">
                              <Undo2 className="w-3.5 h-3.5" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Redo">
                              <Redo2 className="w-3.5 h-3.5" />
                            </Button>
                            <div className="h-4 w-px bg-border mx-1" />
                            <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Source">
                              <Code className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                          <Textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Describe what this service includes..."
                            className="border-0 rounded-t-none min-h-[200px] resize-none focus-visible:ring-0 focus-visible:ring-offset-0"
                            data-testid="textarea-service-description"
                          />
                        </div>
                        <div className="flex justify-end">
                          <button className="text-xs text-primary hover:underline" data-testid="link-formatting-help">
                            Formatting help
                          </button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="mt-6">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-base font-semibold">Service terms</h2>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Add terms and conditions for this service to the proposal.{" "}
                          <button className="text-primary hover:underline" data-testid="link-see-how-it-works">
                            See how it works
                          </button>
                        </p>
                      </div>
                      <Switch
                        checked={serviceTermsEnabled}
                        onCheckedChange={setServiceTermsEnabled}
                        data-testid="switch-service-terms"
                      />
                    </div>
                    {serviceTermsEnabled && (
                      <div className="mt-4">
                        <Textarea
                          placeholder="Enter service terms and conditions..."
                          className="min-h-[100px] resize-none"
                          data-testid="textarea-service-terms"
                        />
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              <div className="w-72 shrink-0 space-y-4">
                <Card>
                  <CardContent className="p-5">
                    <h3 className="text-base font-semibold mb-1">Pricing</h3>
                    <p className="text-xs text-muted-foreground mb-4">What you charge and how you bill.</p>

                    <div className="flex flex-col gap-4">
                      <div className="flex flex-col gap-1.5">
                        <Label className="text-xs">Price type</Label>
                        <Select value={priceType} onValueChange={setPriceType}>
                          <SelectTrigger data-testid="select-price-type">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Fixed">Fixed</SelectItem>
                            <SelectItem value="Unit Price">Unit Price</SelectItem>
                            <SelectItem value="Price range">Price range</SelectItem>
                            <SelectItem value="Minimum Price">Minimum Price</SelectItem>
                            <SelectItem value="Included">Included</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs">Price (excl. tax) *</Label>
                          <span className="text-[10px] text-muted-foreground">Low range</span>
                        </div>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">$</span>
                          <Input
                            type="number"
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                            className="pl-7"
                            data-testid="input-service-price"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <Label className="text-xs">Tax rate</Label>
                        <Select value={taxRate} onValueChange={setTaxRate}>
                          <SelectTrigger data-testid="select-tax-rate">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Exempt (0.00%)">Exempt (0.00%)</SelectItem>
                            <SelectItem value="Standard (10.00%)">Standard (10.00%)</SelectItem>
                            <SelectItem value="Reduced (5.00%)">Reduced (5.00%)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <Label className="text-xs">Billing mode</Label>
                        <div className="flex items-center gap-2">
                          <Zap className="w-4 h-4 text-primary" />
                          <span className="text-sm">{billingMode}</span>
                          <ChevronDown className="w-3.5 h-3.5 text-muted-foreground ml-auto" />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {existing && existing.activeServices > 0 && (
                  <Card className="border-primary/20 bg-primary/5">
                    <CardContent className="p-5">
                      <div className="flex items-start gap-3">
                        <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium">{existing.activeServices} active agreed services</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Adjust prices in one go to save time and stay consistent.
                          </p>
                          <Button
                            size="sm"
                            className="mt-3"
                            data-testid="button-adjust-pricing"
                          >
                            Adjust pricing
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="p-6 max-w-5xl">
            <div className="text-center py-16">
              <p className="text-sm text-muted-foreground">No apps connected to this service yet.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
