import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Package } from "lucide-react";
import type { ServiceItem } from "@shared/schema";

const CATEGORY_TABS = [
  "All",
  "Accounting",
  "Advisory",
  "Auditing",
  "Bookkeeping",
  "Other",
  "Payroll",
  "Reporting",
  "Software",
  "Taxation",
  "Training",
];

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(cents / 100);
}

export default function ServicesList() {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("All");

  const { data: services, isLoading } = useQuery<ServiceItem[]>({
    queryKey: ["/api/services"],
  });

  const categoryCounts = useMemo(() => {
    if (!services) return {} as Record<string, number>;
    const counts: Record<string, number> = { All: services.length };
    for (const s of services) {
      counts[s.category] = (counts[s.category] || 0) + 1;
    }
    return counts;
  }, [services]);

  const filtered = useMemo(() => {
    if (!services) return undefined;
    let result = services;
    if (activeTab !== "All") {
      result = result.filter((s) => s.category === activeTab);
    }
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((s) => s.name.toLowerCase().includes(q));
    }
    return result;
  }, [services, activeTab, search]);

  return (
    <div className="p-6 max-w-[1200px] mx-auto">
      <div className="flex items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-semibold text-foreground" data-testid="text-page-title">
          Services
        </h1>
      </div>

      <div className="flex items-center gap-1 mb-4 border-b overflow-x-auto flex-wrap">
        {CATEGORY_TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-3 py-2 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
              activeTab === tab
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground"
            }`}
            data-testid={`tab-category-${tab.toLowerCase()}`}
          >
            {tab}
            {categoryCounts[tab] !== undefined && (
              <span className="ml-1.5 text-xs text-muted-foreground">
                ({categoryCounts[tab] || 0})
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search services..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            data-testid="input-search-services"
          />
        </div>
        {filtered && (
          <span className="text-sm text-muted-foreground ml-auto" data-testid="text-result-count">
            {filtered.length} result{filtered.length !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[30%]">SERVICE NAME</TableHead>
              <TableHead>CATEGORY</TableHead>
              <TableHead className="text-right">PRICE</TableHead>
              <TableHead>BILLING MODE</TableHead>
              <TableHead>STATUS</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 8 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-5 w-40" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                </TableRow>
              ))
            ) : filtered && filtered.length > 0 ? (
              filtered.map((service) => (
                <TableRow key={service.id} data-testid={`row-service-${service.id}`}>
                  <TableCell>
                    <div>
                      <div className="font-medium text-foreground" data-testid={`text-service-name-${service.id}`}>
                        {service.name}
                      </div>
                      {service.description && (
                        <div
                          className="text-xs text-muted-foreground truncate max-w-xs mt-0.5"
                          title={service.description}
                          data-testid={`text-service-desc-${service.id}`}
                        >
                          {service.description}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-muted-foreground" data-testid={`text-service-category-${service.id}`}>
                      {service.category}
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-medium text-foreground" data-testid={`text-service-price-${service.id}`}>
                    {formatCurrency(service.price)}
                  </TableCell>
                  <TableCell>
                    <span className="text-muted-foreground capitalize" data-testid={`text-service-billing-${service.id}`}>
                      {service.billingMode}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className="no-default-hover-elevate no-default-active-elevate bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                      data-testid={`badge-service-status-${service.id}`}
                    >
                      {service.state}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-12">
                  <div className="flex flex-col items-center gap-3">
                    <Package className="w-10 h-10 text-muted-foreground/50" />
                    <div>
                      <p className="font-medium text-foreground">No services found</p>
                      <p className="text-sm text-muted-foreground">
                        Try adjusting your search or filter
                      </p>
                    </div>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
