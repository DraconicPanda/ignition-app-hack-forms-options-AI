import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Search, Pencil, Share2, MoreVertical, Trash2, Copy, FileText } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Form } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

export default function FormsList() {
  const [search, setSearch] = useState("");
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const { data: forms, isLoading } = useQuery<Form[]>({
    queryKey: ["/api/forms"],
  });

  const { data: responseCounts } = useQuery<Record<string, { completed: number; awaiting: number; lastResponse: string | null }>>({
    queryKey: ["/api/forms/response-counts"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/forms/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/forms"] });
      queryClient.invalidateQueries({ queryKey: ["/api/forms/response-counts"] });
      toast({ title: "Form deleted" });
    },
  });

  const duplicateMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("POST", `/api/forms/${id}/duplicate`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/forms"] });
      toast({ title: "Form duplicated" });
    },
  });

  const filtered = forms?.filter(
    (f) =>
      f.name.toLowerCase().includes(search.toLowerCase()) ||
      f.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 max-w-[1200px] mx-auto">
      <div className="flex items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-semibold text-foreground" data-testid="text-page-title">Forms</h1>
        <Button onClick={() => navigate("/forms/new")} data-testid="button-new-form">
          <Plus className="w-4 h-4 mr-2" />
          New form
        </Button>
      </div>

      <div className="flex items-center gap-3 mb-4">
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            data-testid="input-search-forms"
          />
        </div>
        {filtered && (
          <span className="text-sm text-muted-foreground" data-testid="text-result-count">
            {filtered.length} result{filtered.length !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[40%]">Form Name</TableHead>
              <TableHead>Completed</TableHead>
              <TableHead>Awaiting Responses</TableHead>
              <TableHead>Last Response</TableHead>
              <TableHead className="w-[120px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-10" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-10" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                </TableRow>
              ))
            ) : filtered && filtered.length > 0 ? (
              filtered.map((form) => {
                const counts = responseCounts?.[form.id];
                return (
                  <TableRow
                    key={form.id}
                    className="cursor-pointer"
                    onClick={() => navigate(`/forms/${form.id}`)}
                    data-testid={`row-form-${form.id}`}
                  >
                    <TableCell>
                      <div>
                        <div className="font-medium text-foreground" data-testid={`text-form-name-${form.id}`}>{form.name}</div>
                        <div className="text-sm text-muted-foreground">{form.description}</div>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground" data-testid={`text-completed-${form.id}`}>
                      {counts?.completed ?? 0}
                    </TableCell>
                    <TableCell className="text-muted-foreground" data-testid={`text-awaiting-${form.id}`}>
                      {counts?.awaiting ?? 0}
                    </TableCell>
                    <TableCell className="text-muted-foreground" data-testid={`text-last-response-${form.id}`}>
                      {counts?.lastResponse
                        ? formatDistanceToNow(new Date(counts.lastResponse), { addSuffix: true })
                        : "-"}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => navigate(`/forms/${form.id}/edit`)}
                          data-testid={`button-edit-form-${form.id}`}
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => {
                            navigator.clipboard.writeText(`${window.location.origin}/f/${form.id}`);
                            toast({ title: "Link copied to clipboard" });
                          }}
                          data-testid={`button-share-form-${form.id}`}
                        >
                          <Share2 className="w-4 h-4" />
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button size="icon" variant="ghost" data-testid={`button-more-form-${form.id}`}>
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => duplicateMutation.mutate(form.id)}
                              data-testid={`button-duplicate-form-${form.id}`}
                            >
                              <Copy className="w-4 h-4 mr-2" />
                              Duplicate
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => deleteMutation.mutate(form.id)}
                              className="text-destructive"
                              data-testid={`button-delete-form-${form.id}`}
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-12">
                  <div className="flex flex-col items-center gap-3">
                    <FileText className="w-10 h-10 text-muted-foreground/50" />
                    <div>
                      <p className="font-medium text-foreground">No forms yet</p>
                      <p className="text-sm text-muted-foreground">Create your first form to start collecting information</p>
                    </div>
                    <Button onClick={() => navigate("/forms/new")} data-testid="button-new-form-empty">
                      <Plus className="w-4 h-4 mr-2" />
                      New form
                    </Button>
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
