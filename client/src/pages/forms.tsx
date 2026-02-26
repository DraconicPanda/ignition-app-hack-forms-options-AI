import { useState } from "react";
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
import { Search, Plus, Pencil, Share2, MoreVertical, FileText } from "lucide-react";

interface FormItem {
  id: string;
  name: string;
  description: string;
  completed: number;
  awaitingResponses: number;
  lastResponse: string | null;
}

const SEED_FORMS: FormItem[] = [
  {
    id: "f1",
    name: "Client Onboarding",
    description: "Gather essential client details and preferences during onboarding",
    completed: 14,
    awaitingResponses: 3,
    lastResponse: "2 days ago",
  },
  {
    id: "f2",
    name: "Engagement Letter",
    description: "Collect signatures and acknowledgement for engagement terms",
    completed: 22,
    awaitingResponses: 1,
    lastResponse: "1 week ago",
  },
  {
    id: "f3",
    name: "Tax Preparation Questionnaire",
    description: "Detailed tax information collection for annual filing",
    completed: 8,
    awaitingResponses: 5,
    lastResponse: "3 days ago",
  },
  {
    id: "f4",
    name: "New Lead",
    description: "Collect client information with an online form",
    completed: 0,
    awaitingResponses: 0,
    lastResponse: null,
  },
  {
    id: "f5",
    name: "Lead Qualification",
    description: "Questions that help to better understand if a client is a good fit",
    completed: 1,
    awaitingResponses: 0,
    lastResponse: "7 months ago",
  },
  {
    id: "f6",
    name: "Business Advisory Intake",
    description: "Capture business goals, financials, and advisory scope",
    completed: 6,
    awaitingResponses: 2,
    lastResponse: "5 days ago",
  },
  {
    id: "f7",
    name: "KYC Verification",
    description: "Know Your Client identity and compliance verification",
    completed: 31,
    awaitingResponses: 0,
    lastResponse: "1 day ago",
  },
  {
    id: "f8",
    name: "Feedback Survey",
    description: "Post-engagement client satisfaction and feedback form",
    completed: 10,
    awaitingResponses: 4,
    lastResponse: "2 weeks ago",
  },
];

export default function Forms() {
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const filtered = SEED_FORMS.filter(
    (f) => !search || f.name.toLowerCase().includes(search.toLowerCase())
  );

  const allSelected = filtered.length > 0 && filtered.every((f) => selectedIds.has(f.id));

  function toggleAll() {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map((f) => f.id)));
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
        <h1 className="text-xl font-semibold tracking-tight" data-testid="text-forms-title">Forms</h1>
        <Button size="sm" data-testid="button-new-form">
          <Plus className="w-4 h-4" />
          New form
        </Button>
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
              data-testid="input-search-forms"
            />
          </div>
          <span className="text-sm text-muted-foreground" data-testid="text-forms-count">
            {filtered.length} results
          </span>
        </div>
        {selectedIds.size > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">{selectedIds.size} selected</span>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-auto">
        {filtered.length === 0 ? (
          <div className="py-20 text-center">
            <div className="flex flex-col items-center gap-3">
              <div className="p-3 rounded-full bg-muted">
                <FileText className="w-5 h-5 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium" data-testid="text-no-forms">
                {search ? "No forms match your search" : "No forms yet"}
              </p>
              <p className="text-xs text-muted-foreground">
                {search ? "Try adjusting your search term" : "Create your first form to get started"}
              </p>
              {!search && (
                <Button size="sm" className="mt-1" data-testid="button-create-first-form">
                  <Plus className="w-4 h-4" />
                  Create Form
                </Button>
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
                <TableHead className="text-xs font-medium uppercase tracking-wider">Form Name</TableHead>
                <TableHead className="text-xs font-medium uppercase tracking-wider w-[120px]">Completed</TableHead>
                <TableHead className="text-xs font-medium uppercase tracking-wider w-[180px]">Awaiting Responses</TableHead>
                <TableHead className="text-xs font-medium uppercase tracking-wider w-[140px]">Last Response</TableHead>
                <TableHead className="w-[120px]" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((form) => {
                const isSelected = selectedIds.has(form.id);
                return (
                  <TableRow
                    key={form.id}
                    data-state={isSelected ? "selected" : undefined}
                    data-testid={`row-form-${form.id}`}
                  >
                    <TableCell>
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() => toggleOne(form.id)}
                        aria-label={`Select ${form.name}`}
                        data-testid={`checkbox-form-${form.id}`}
                      />
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="text-sm font-medium" data-testid={`text-form-name-${form.id}`}>{form.name}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{form.description}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm" data-testid={`text-form-completed-${form.id}`}>
                      {form.completed}
                    </TableCell>
                    <TableCell
                      className={`text-sm ${form.awaitingResponses > 0 ? "text-foreground" : "text-muted-foreground"}`}
                      data-testid={`text-form-awaiting-${form.id}`}
                    >
                      {form.awaitingResponses}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground" data-testid={`text-form-last-response-${form.id}`}>
                      {form.lastResponse ?? "-"}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 justify-end">
                        <Button variant="ghost" size="icon" className="shrink-0" aria-label="Edit form" data-testid={`button-edit-form-${form.id}`}>
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="shrink-0" aria-label="Share form" data-testid={`button-share-form-${form.id}`}>
                          <Share2 className="w-4 h-4" />
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="shrink-0" aria-label="More actions" data-testid={`button-more-form-${form.id}`}>
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-40">
                            <DropdownMenuItem data-testid={`menu-duplicate-form-${form.id}`}>Duplicate</DropdownMenuItem>
                            <DropdownMenuItem data-testid={`menu-archive-form-${form.id}`}>Archive</DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive focus:text-destructive" data-testid={`menu-delete-form-${form.id}`}>Delete</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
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
