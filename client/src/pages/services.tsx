import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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

  function toggleAll() {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map((s) => s.id)));
    }
  }

  function toggleOne(id: string) {
    const next = new Set(selectedIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setSelectedIds(next);
  }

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
          <Link href="/services/new">
            <Button size="sm" data-testid="button-new-service">
              <Plus className="w-4 h-4" />
              New service
            </Button>
          </Link>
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
              className="pl-9 w-48"
              data-testid="input-search-services"
            />
          </div>
          <Button variant="outline" size="sm" className="gap-1.5 text-muted-foreground" data-testid="button-filters-services">
            <Filter className="w-3.5 h-3.5" />
            Filters
          </Button>
          <span className="text-sm text-muted-foreground" data-testid="text-services-count">
            {filtered.length} results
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
                    <Plus className="w-4 h-4" />
                    Create Service
                  </Button>
                </Link>
              )}
            </div>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30 hover:bg-muted/30">
                <TableHead className="w-10">
                  <Checkbox
                    checked={allSelected}
                    onCheckedChange={toggleAll}
                    aria-label="Select all"
                    data-testid="checkbox-select-all"
                  />
                </TableHead>
                <TableHead className="text-xs font-medium uppercase tracking-wider">Name</TableHead>
                <TableHead className="text-xs font-medium uppercase tracking-wider w-[100px]">Price Type</TableHead>
                <TableHead className="text-xs font-medium uppercase tracking-wider w-[110px]">Billing Mode</TableHead>
                <TableHead className="text-xs font-medium uppercase tracking-wider w-[120px]">Active Services</TableHead>
                <TableHead className="text-xs font-medium uppercase tracking-wider w-[90px] text-right">Price</TableHead>
                <TableHead className="text-xs font-medium uppercase tracking-wider w-[130px]">Price Insights</TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((service) => {
                const rating = Math.floor((service.name.length + service.price) % 5) + 1;
                const isSelected = selectedIds.has(service.id);
                return (
                  <TableRow
                    key={service.id}
                    data-state={isSelected ? "selected" : undefined}
                    data-testid={`row-service-${service.id}`}
                  >
                    <TableCell>
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() => toggleOne(service.id)}
                        aria-label={`Select ${service.name}`}
                        data-testid={`checkbox-service-${service.id}`}
                      />
                    </TableCell>
                    <TableCell>
                      <Link href={`/services/${service.id}`}>
                        <span className="text-sm font-medium hover:underline cursor-pointer truncate block" data-testid={`link-service-${service.id}`}>
                          {service.name}
                        </span>
                      </Link>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{service.priceType}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{service.billingMode}</TableCell>
                    <TableCell>
                      {service.activeServices > 0 ? (
                        <span className="text-sm cursor-pointer hover:underline" data-testid={`link-adjust-pricing-${service.id}`}>
                          {service.activeServices} Adjust pricing
                        </span>
                      ) : (
                        <span className="text-sm text-muted-foreground">0</span>
                      )}
                    </TableCell>
                    <TableCell className="text-sm font-medium text-right">{formatCurrency(service.price)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-0.5">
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
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="shrink-0" aria-label="More actions" data-testid={`menu-service-${service.id}`}>
                            <MoreVertical className="w-4 h-4" />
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
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
