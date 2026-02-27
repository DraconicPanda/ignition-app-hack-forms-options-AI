import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Share2, Pencil, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { FormPreview } from "@/components/form-preview";
import type { Form, FormResponse } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

export default function FormDetail() {
  const params = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const [mainTab, setMainTab] = useState("responses");
  const { toast } = useToast();

  const { data: form, isLoading } = useQuery<Form>({
    queryKey: ["/api/forms", params.id],
  });

  const { data: responses } = useQuery<FormResponse[]>({
    queryKey: ["/api/forms", params.id, "responses"],
  });

  if (isLoading) {
    return (
      <div className="p-6 max-w-[1000px] mx-auto space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-[400px] w-full" />
      </div>
    );
  }

  if (!form) {
    return (
      <div className="p-6 text-center">
        <p className="text-muted-foreground">Form not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-full">
      <div className="border-b px-6 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm">
          <button
            onClick={() => navigate("/forms")}
            className="text-muted-foreground hover:text-foreground transition-colors"
            data-testid="link-back-forms"
          >
            Forms
          </button>
          <span className="text-muted-foreground">›</span>
          <span className="text-foreground font-medium" data-testid="text-form-title">{form.name}</span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => {
              navigator.clipboard.writeText(`${window.location.origin}/f/${form.id}`);
              toast({ title: "Link copied to clipboard" });
            }}
            data-testid="button-share"
          >
            <Share2 className="w-4 h-4 mr-2" />
            Share
          </Button>
          <Button
            onClick={() => navigate(`/forms/${form.id}/edit`)}
            data-testid="button-edit"
          >
            <Pencil className="w-4 h-4 mr-2" />
            Edit
          </Button>
        </div>
      </div>

      <div className="px-6 pt-2">
        <Tabs value={mainTab} onValueChange={setMainTab}>
          <TabsList variant="underline">
            <TabsTrigger value="responses" variant="underline" data-testid="tab-responses">Responses</TabsTrigger>
            <TabsTrigger value="preview" variant="underline" data-testid="tab-preview">Preview</TabsTrigger>
          </TabsList>

          <TabsContent value="responses" className="mt-4">
            <ResponsesTab form={form} responses={responses || []} />
          </TabsContent>

          <TabsContent value="preview" className="mt-4">
            <FormPreview form={form} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function ResponsesTab({ form, responses }: { form: Form; responses: FormResponse[] }) {
  const [, navigate] = useLocation();
  if (responses.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground mb-1">No responses yet</p>
        <p className="text-sm text-muted-foreground">Share the form link to start collecting responses</p>
      </div>
    );
  }

  return (
    <div className="border rounded-md">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Status</TableHead>
            {form.questions.map((q) => (
              <TableHead key={q.id}>{q.question || "Untitled"}</TableHead>
            ))}
            <TableHead>Submitted</TableHead>
            <TableHead className="w-[120px]">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {responses.map((response) => (
            <TableRow key={response.id} data-testid={`row-response-${response.id}`}>
              <TableCell>
                <Badge variant={response.completed ? "default" : "secondary"}>
                  {response.completed ? "Completed" : "Partial"}
                </Badge>
              </TableCell>
              {form.questions.map((q) => {
                const answer = response.answers?.[q.id];
                return (
                  <TableCell key={q.id} className="max-w-[200px] truncate text-muted-foreground">
                    {Array.isArray(answer) ? answer.join(", ") : answer || "-"}
                  </TableCell>
                );
              })}
              <TableCell className="text-muted-foreground">
                {formatDistanceToNow(new Date(response.submittedAt), { addSuffix: true })}
              </TableCell>
              <TableCell>
                {response.completed && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(`/proposals/new?fromResponse=${response.id}`)}
                    data-testid={`button-create-proposal-${response.id}`}
                  >
                    <FileText className="w-3.5 h-3.5 mr-1.5" />
                    Create Proposal
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}