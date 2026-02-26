import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, Plus, Download, Upload, Trash2, Star, MoreVertical } from "lucide-react";

interface Service {
  id: string;
  name: string;
  priceType: string;
  billingMode: string;
  activeServices: number;
  adjustPricing: boolean;
  price: number;
  priceInsightRating: number;
}

const SEED_SERVICES: Service[] = [
  { id: "s1", name: "1099 Preparation", priceType: "Fixed", billingMode: "Automatic", activeServices: 1, adjustPricing: true, price: 200, priceInsightRating: 4 },
  { id: "s2", name: "1120S S-Corporation Tax Return", priceType: "Fixed", billingMode: "Automatic", activeServices: 6, adjustPricing: true, price: 1500, priceInsightRating: 5 },
  { id: "s3", name: "Accounting Services - Basic Annual", priceType: "Fixed", billingMode: "Automatic", activeServices: 5, adjustPricing: true, price: 500, priceInsightRating: 3 },
  { id: "s4", name: "Accounting Services - Annual (up to $100K)", priceType: "Fixed", billingMode: "Automatic", activeServices: 4, adjustPricing: true, price: 100, priceInsightRating: 4 },
  { id: "s5", name: "Accounting Services - Annual (up to $1M)", priceType: "Fixed", billingMode: "Automatic", activeServices: 1, adjustPricing: true, price: 750, priceInsightRating: 5 },
  { id: "s6", name: "Accounting Services - Annual (up to $500K)", priceType: "Fixed", billingMode: "Automatic", activeServices: 3, adjustPricing: true, price: 250, priceInsightRating: 4 },
  { id: "s7", name: "Basic Company/Trust Annual Accounting", priceType: "Fixed", billingMode: "Manual", activeServices: 1, adjustPricing: true, price: 400, priceInsightRating: 4 },
  { id: "s8", name: "Budgeting & Forecasting Services", priceType: "Fixed", billingMode: "Automatic", activeServices: 0, adjustPricing: false, price: 170, priceInsightRating: 5 },
  { id: "s9", name: "Initial Budgeting & Cash Flow Forecasting", priceType: "Fixed", billingMode: "Manual", activeServices: 0, adjustPricing: false, price: 1600, priceInsightRating: 3 },
  { id: "s10", name: "Monthly Bookkeeping", priceType: "Fixed", billingMode: "Automatic", activeServices: 7, adjustPricing: true, price: 550, priceInsightRating: 5 },
  { id: "s11", name: "Consulting - Unit Cost", priceType: "Unit Price", billingMode: "Automatic", activeServices: 2, adjustPricing: false, price: 75, priceInsightRating: 4 },
  { id: "s12", name: "Premium Annual Accounting Services", priceType: "Fixed", billingMode: "Manual", activeServices: 0, adjustPricing: false, price: 800, priceInsightRating: 5 },
];

export default function Services() {
  const [search, setSearch] = useState("");

  const filtered = SEED_SERVICES.filter(
    (s) => !search || s.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-border">
        <h1 className="text-xl font-semibold tracking-tight" data-testid="text-services-title">Services</h1>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5" data-testid="button-export-services">
            <Download className="w-3.5 h-3.5" />
            Export
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5" data-testid="button-import-services">
            <Upload className="w-3.5 h-3.5" />
            Import
          </Button>
          <Button size="sm" data-testid="button-new-service">
            <Plus className="w-4 h-4" />
            New service
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-3 px-6 py-3 border-b border-border">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 w-48 h-9"
            data-testid="input-search-services"
          />
        </div>
        <Button variant="outline" size="sm" className="gap-1.5 text-muted-foreground">
          <Filter className="w-3.5 h-3.5" />
          Filters
        </Button>
        <span className="text-sm text-muted-foreground" data-testid="text-services-count">
          {filtered.length} results
        </span>
        <div className="ml-auto">
          <Button variant="outline" size="sm" className="gap-1.5 text-muted-foreground" data-testid="button-delete-services">
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <div>
          <div className="grid grid-cols-[2fr_100px_100px_120px_80px_140px_auto] items-center gap-4 px-6 py-2.5 border-b border-border bg-muted/30">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Name</p>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Price Type</p>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Billing Mode</p>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Active Services</p>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider text-right">Price</p>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Price Insights</p>
            <div className="w-6" />
          </div>
          <div className="divide-y divide-border">
            {filtered.map((service) => (
              <div
                key={service.id}
                className="grid grid-cols-[2fr_100px_100px_120px_80px_140px_auto] items-center gap-4 px-6 py-3 hover:bg-muted/20 transition-colors"
                data-testid={`row-service-${service.id}`}
              >
                <p className="text-sm truncate">{service.name}</p>
                <p className="text-sm text-muted-foreground">{service.priceType}</p>
                <p className="text-sm text-muted-foreground">{service.billingMode}</p>
                <div>
                  {service.activeServices > 0 ? (
                    <span className="text-sm text-primary cursor-pointer hover:underline">
                      {service.activeServices} {service.adjustPricing ? "Adjust pricing" : ""}
                    </span>
                  ) : (
                    <span className="text-sm text-muted-foreground">0</span>
                  )}
                </div>
                <p className="text-sm font-medium text-right">${service.price.toLocaleString()}.00</p>
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i < service.priceInsightRating
                          ? "text-violet-500 fill-violet-500"
                          : "text-muted-foreground/30"
                      }`}
                    />
                  ))}
                </div>
                <Button variant="ghost" size="icon" className="shrink-0" aria-label="More actions">
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
