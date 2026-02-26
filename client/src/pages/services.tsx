import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Search, Filter, Plus, Download, Upload, Trash2, Star, MoreVertical, Package } from "lucide-react";
import { SERVICES_DATA } from "@/data/services-data";
import { formatCurrency } from "@/lib/utils";

export default function Services() {
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const filtered = SERVICES_DATA.filter(
    (s) => !search || s.name.toLowerCase().includes(search.toLowerCase())
  );

  const allSelected = filtered.length > 0 && filtered.every((s) => selectedIds.has(s.id));
  const someSelected = filtered.some((s) => selectedIds.has(s.id));

  function toggleAll() {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map((s) => s.id)));
    }
  }

  function toggleOne(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function getRating(service: typeof SERVICES_DATA[0]): number {
    return Math.floor((service.name.length + service.price) % 5) + 1;
  }

  const gridCols = "grid-cols-[36px_1fr_100px_110px_120px_100px_130px_36px]";

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-4 flex-wrap px-6 py-4 border-b border-border">
        <h1 className="text-xl font-semibold tracking-tight" data-testid="text-services-title">Services</h1>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="sm" className="gap-1.5" data-testid="button-export-services">
            <Download className="w-3.5 h-3.5" />
            Export
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5" data-testid="button-import-services">
            <Upload className="w-3.5 h-3.5" />
            Import
          </Button>
          <Link href="/services/new">
            <Button size="sm" data-testid="button-new-service">
              <Plus className="w-4 h-4 mr-1" />
              New service
            </Button>
          </Link>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 flex-wrap px-6 py-3 border-b border-border">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 w-48"
              data-testid="input-search-services"
            />
          </div>
          <Button variant="outline" size="sm" className="gap-1.5 text-muted-foreground" data-testid="button-filters-services">
            <Filter className="w-3.5 h-3.5" />
            Filters
          </Button>
          <span className="text-sm text-muted-foreground" data-testid="text-services-count">
            {filtered.length} result{filtered.length !== 1 ? "s" : ""}
          </span>
        </div>
        {selectedIds.size > 0 && (
          <Button variant="outline" size="sm" className="gap-1.5 text-muted-foreground" data-testid="button-delete-services">
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </Button>
        )}
      </div>

      <div className="flex-1 overflow-auto">
        {filtered.length === 0 ? (
          <div className="py-20 text-center">
            <div className="flex flex-col items-center gap-3">
              <div className="p-3 rounded-full bg-muted">
                <Package className="w-5 h-5 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium" data-testid="text-services-empty">
                {search ? "No services match your search" : "No services yet"}
              </p>
              <p className="text-xs text-muted-foreground">
                {search ? "Try adjusting your search term" : "Create your first service to get started"}
              </p>
              {!search && (
                <Link href="/services/new">
                  <Button size="sm" className="mt-1" data-testid="button-create-first-service">
                    <Plus className="w-4 h-4 mr-1" />
                    Create Service
                  </Button>
                </Link>
              )}
            </div>
          </div>
        ) : (
          <div>
            <div className={`grid ${gridCols} items-center gap-4 px-6 py-2.5 border-b border-border bg-muted/30`}>
              <Checkbox
                checked={allSelected}
                onCheckedChange={toggleAll}
                aria-label="Select all"
                data-testid="checkbox-select-all"
                className={someSelected && !allSelected ? "data-[state=checked]:bg-primary" : ""}
              />
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Name</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Price Type</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Billing Mode</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Active Services</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider text-right">Price</p>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Price Insights</p>
              <div className="w-6" />
            </div>
            <div className="divide-y divide-border">
              {filtered.map((service) => {
                const rating = getRating(service);
                const isSelected = selectedIds.has(service.id);
                return (
                  <div
                    key={service.id}
                    className={`grid ${gridCols} items-center gap-4 px-6 py-3 hover-elevate transition-colors cursor-default ${
                      isSelected ? "bg-muted/40" : ""
                    }`}
                    data-testid={`row-service-${service.id}`}
                  >
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={() => toggleOne(service.id)}
                      aria-label={`Select ${service.name}`}
                      data-testid={`checkbox-service-${service.id}`}
                    />
                    <Link href={`/services/${service.id}`}>
                      <span className="text-sm font-medium hover:underline cursor-pointer truncate block" data-testid={`link-service-${service.id}`}>
                        {service.name}
                      </span>
                    </Link>
                    <p className="text-sm text-muted-foreground" data-testid={`text-price-type-${service.id}`}>{service.priceType}</p>
                    <p className="text-sm text-muted-foreground" data-testid={`text-billing-mode-${service.id}`}>{service.billingMode}</p>
                    <div data-testid={`text-active-services-${service.id}`}>
                      {service.activeServices > 0 ? (
                        <span className="text-sm cursor-pointer hover:underline" data-testid={`link-adjust-pricing-${service.id}`}>
                          {service.activeServices} Adjust pricing
                        </span>
                      ) : (
                        <span className="text-sm text-muted-foreground">0</span>
                      )}
                    </div>
                    <p className="text-sm font-medium text-right" data-testid={`text-price-${service.id}`}>{formatCurrency(service.price)}</p>
                    <div className="flex items-center gap-0.5" data-testid={`rating-service-${service.id}`}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < rating
                              ? "text-violet-500 fill-violet-500"
                              : "text-muted-foreground/30"
                          }`}
                        />
                      ))}
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="shrink-0" aria-label="More actions" data-testid={`menu-service-${service.id}`}>
                          <MoreVertical className="w-4 h-4 text-muted-foreground" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-40">
                        <DropdownMenuItem asChild data-testid={`menu-edit-service-${service.id}`}>
                          <Link href={`/services/${service.id}`}>Edit</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem data-testid={`menu-duplicate-service-${service.id}`}>Duplicate</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive focus:text-destructive" data-testid={`menu-delete-service-${service.id}`}>Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
