import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Plus, Pencil, Share2, MoreVertical } from "lucide-react";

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
    name: "New Lead",
    description: "Collect client information with an online form",
    completed: 0,
    awaitingResponses: 0,
    lastResponse: null,
  },
  {
    id: "f2",
    name: "Lead Qualification",
    description: "Questions that help to better understand if a client is a good fit",
    completed: 1,
    awaitingResponses: 0,
    lastResponse: "7 months ago",
  },
];

export default function Forms() {
  const [search, setSearch] = useState("");

  const filtered = SEED_FORMS.filter(
    (f) => !search || f.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-border">
        <h1 className="text-xl font-semibold tracking-tight" data-testid="text-forms-title">Forms</h1>
        <Button size="sm" data-testid="button-new-form">
          <Plus className="w-4 h-4" />
          New form
        </Button>
      </div>

      <div className="flex items-center gap-3 px-6 py-3 border-b border-border">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 w-48 h-9"
            data-testid="input-search-forms"
          />
        </div>
        <span className="text-sm text-muted-foreground" data-testid="text-forms-count">
          {filtered.length} results
        </span>
      </div>

      <div className="flex-1 overflow-auto">
        <div>
          <div className="grid grid-cols-[2fr_120px_160px_140px_auto] items-center gap-4 px-6 py-2.5 border-b border-border bg-muted/30">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Form Name</p>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Completed</p>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Awaiting Responses</p>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Last Response</p>
            <div className="w-24" />
          </div>
          <div className="divide-y divide-border">
            {filtered.map((form) => (
              <div
                key={form.id}
                className="grid grid-cols-[2fr_120px_160px_140px_auto] items-center gap-4 px-6 py-3.5 hover:bg-muted/20 transition-colors"
                data-testid={`row-form-${form.id}`}
              >
                <div>
                  <p className="text-sm font-medium">{form.name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{form.description}</p>
                </div>
                <p className={`text-sm ${form.completed > 0 ? "text-foreground" : "text-emerald-600"}`}>
                  {form.completed}
                </p>
                <p className={`text-sm ${form.awaitingResponses > 0 ? "text-foreground" : "text-emerald-600"}`}>
                  {form.awaitingResponses}
                </p>
                <p className="text-sm text-muted-foreground">
                  {form.lastResponse ?? "-"}
                </p>
                <div className="flex items-center gap-1 justify-end">
                  <Button variant="ghost" size="icon" className="shrink-0" aria-label="Edit form" data-testid={`button-edit-form-${form.id}`}>
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="shrink-0" aria-label="Share form" data-testid={`button-share-form-${form.id}`}>
                    <Share2 className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="shrink-0" aria-label="More actions">
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="py-20 text-center">
                <p className="text-sm text-muted-foreground">No forms found</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
