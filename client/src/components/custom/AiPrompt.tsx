import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sparkles, Copy, Check, Loader2, AlertCircle } from "lucide-react";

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
  const [response, setResponse] = useState("");
  const [copied, setCopied] = useState(false);

  const { data: models } = useQuery<string[]>({
    queryKey: ["/api/gemini/models"],
  });

  const generateMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/gemini/generate", { prompt, model });
      return res.json();
    },
    onSuccess: (data: { text: string }) => {
      setResponse(data.text);
      onResponse?.(data.text);
    },
  });

  const handleCopy = async () => {
    await navigator.clipboard.writeText(response);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col gap-4" data-testid="ai-prompt-container">
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5 block" htmlFor="ai-model-select">
            Model
          </label>
          <Select value={model} onValueChange={setModel}>
            <SelectTrigger id="ai-model-select" data-testid="select-ai-model">
              <SelectValue placeholder="Select model" />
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
      </div>

      <div>
        <label className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5 block" htmlFor="ai-prompt-input">
          Prompt
        </label>
        <Textarea
          id="ai-prompt-input"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={placeholder}
          rows={6}
          className="resize-y font-mono text-sm"
          data-testid="textarea-ai-prompt"
          aria-label="AI prompt input"
        />
      </div>

      <div className="flex items-center gap-2">
        <Button
          onClick={() => generateMutation.mutate()}
          disabled={!prompt.trim() || generateMutation.isPending}
          data-testid="button-generate"
        >
          {generateMutation.isPending ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4 mr-2" />
          )}
          {generateMutation.isPending ? "Generating..." : "Generate"}
        </Button>
        <span className="text-xs text-gray-400">
          Using {model}
        </span>
      </div>

      {generateMutation.isError && (
        <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg" data-testid="error-ai-response">
          <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
          <p className="text-sm text-red-700">
            {generateMutation.error?.message || "Something went wrong. Please try again."}
          </p>
        </div>
      )}

      {response && (
        <div className="relative" data-testid="ai-response-container">
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
              Response
            </label>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCopy}
              className="h-7 text-xs text-gray-500 hover:text-gray-700"
              data-testid="button-copy-response"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 mr-1 text-green-500" />
              ) : (
                <Copy className="w-3.5 h-3.5 mr-1" />
              )}
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
          <div
            className="p-4 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-800 whitespace-pre-wrap font-mono max-h-96 overflow-y-auto"
            data-testid="text-ai-response"
          >
            {response}
          </div>
        </div>
      )}
    </div>
  );
}
