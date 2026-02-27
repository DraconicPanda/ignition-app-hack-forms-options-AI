import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Sparkles, Copy, Check, AlertCircle, Loader2 } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface AiPromptProps {
  defaultPrompt?: string;
  defaultModel?: string;
  placeholder?: string;
  onResponse?: (text: string) => void;
}

export function AiPrompt({
  defaultPrompt = "",
  defaultModel = "gemini-2.5-flash",
  placeholder = "Enter your prompt here...",
  onResponse,
}: AiPromptProps) {
  const [prompt, setPrompt] = useState(defaultPrompt);
  const [model, setModel] = useState(defaultModel);
  const [responseText, setResponseText] = useState("");
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const { data: models } = useQuery<string[]>({
    queryKey: ["/api/gemini/models"],
  });

  const generateMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/gemini/generate", { prompt, model });
      return res.json() as Promise<{ text: string; model: string }>;
    },
    onSuccess: (data) => {
      setResponseText(data.text);
      onResponse?.(data.text);
    },
    onError: (error: Error) => {
      toast({ title: "Generation failed", description: error.message, variant: "destructive" });
    },
  });

  const handleCopy = async () => {
    await navigator.clipboard.writeText(responseText);
    setCopied(true);
    toast({ title: "Copied to clipboard" });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card data-testid="card-ai-prompt">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary" />
          AI Prompt
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="ai-prompt-textarea">Prompt</Label>
          <Textarea
            id="ai-prompt-textarea"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={placeholder}
            className="min-h-[120px]"
            data-testid="textarea-ai-prompt"
            aria-label="AI prompt input"
          />
        </div>

        <div className="flex items-end gap-3 flex-wrap">
          <div className="space-y-2 min-w-[200px]">
            <Label htmlFor="ai-model-select">Model</Label>
            <Select value={model} onValueChange={setModel}>
              <SelectTrigger id="ai-model-select" data-testid="select-ai-model" aria-label="Select AI model">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(models || [defaultModel]).map((m) => (
                  <SelectItem key={m} value={m} data-testid={`option-model-${m}`}>
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button
            onClick={() => generateMutation.mutate()}
            disabled={generateMutation.isPending || !prompt.trim()}
            data-testid="button-generate"
          >
            {generateMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                Generate
              </>
            )}
          </Button>
        </div>

        {generateMutation.isPending && (
          <div className="space-y-2 pt-2" data-testid="loading-ai-response">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-4 w-3/5" />
          </div>
        )}

        {generateMutation.isError && !generateMutation.isPending && (
          <div className="flex items-start gap-2 p-3 rounded-md bg-destructive/10 text-destructive text-sm" data-testid="error-ai-response">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{generateMutation.error?.message || "An error occurred"}</span>
          </div>
        )}

        {responseText && !generateMutation.isPending && (
          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between gap-2">
              <Label>Response</Label>
              <Button
                size="sm"
                variant="ghost"
                onClick={handleCopy}
                data-testid="button-copy-response"
              >
                {copied ? (
                  <Check className="w-4 h-4 mr-1" />
                ) : (
                  <Copy className="w-4 h-4 mr-1" />
                )}
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>
            <div
              className="p-4 rounded-md bg-muted text-sm whitespace-pre-wrap leading-relaxed max-h-[400px] overflow-auto"
              data-testid="text-ai-response"
              role="region"
              aria-label="AI response"
            >
              {responseText}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
