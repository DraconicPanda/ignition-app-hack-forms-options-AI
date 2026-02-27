import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Trash2, MoreVertical, X, Type, AlignLeft, CircleDot, CheckSquare, Sparkles, Loader2 } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Form, Question, QuestionType } from "@shared/schema";

function generateId(): string {
  return Math.random().toString(36).substring(2, 15);
}

const questionTypeOptions: { value: QuestionType; label: string; description: string; icon: typeof Type }[] = [
  { value: "short_text", label: "Short Text", description: "For short answers like names or phone numbers", icon: Type },
  { value: "long_text", label: "Long Text", description: "For detailed or paragraph-style responses", icon: AlignLeft },
  { value: "single_choice", label: "Single Choice", description: "Choose one option from a predefined list", icon: CircleDot },
  { value: "multiple_choice", label: "Multiple Choice", description: "Choose multiple options from a predefined list", icon: CheckSquare },
];

function QuestionEditor({
  question,
  index,
  onUpdate,
  onDelete,
}: {
  question: Question;
  index: number;
  onUpdate: (q: Question) => void;
  onDelete: () => void;
}) {
  const addOption = () => {
    onUpdate({
      ...question,
      options: [...(question.options || []), ""],
    });
  };

  const updateOption = (optIndex: number, value: string) => {
    const opts = [...(question.options || [])];
    opts[optIndex] = value;
    onUpdate({ ...question, options: opts });
  };

  const removeOption = (optIndex: number) => {
    const opts = [...(question.options || [])];
    opts.splice(optIndex, 1);
    onUpdate({ ...question, options: opts });
  };

  return (
    <Card data-testid={`card-question-${index}`}>
      <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-4">
        <CardTitle className="text-base">Question {index + 1}</CardTitle>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Required</span>
            <Switch
              checked={question.required}
              onCheckedChange={(checked) => onUpdate({ ...question, required: checked })}
              data-testid={`switch-required-${index}`}
            />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="icon" variant="ghost" data-testid={`button-question-menu-${index}`}>
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onDelete} className="text-destructive" data-testid={`button-delete-question-${index}`}>
                <Trash2 className="w-4 h-4 mr-2" />
                Delete question
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Question *</Label>
          <Input
            value={question.question}
            onChange={(e) => onUpdate({ ...question, question: e.target.value })}
            placeholder="Enter your question"
            data-testid={`input-question-text-${index}`}
          />
        </div>

        <div className="space-y-2">
          <Label>Answer type *</Label>
          <Select
            value={question.type}
            onValueChange={(value: QuestionType) => {
              const update: Partial<Question> = { type: value };
              if ((value === "single_choice" || value === "multiple_choice") && !question.options?.length) {
                update.options = ["Option 1", "Option 2"];
              }
              onUpdate({ ...question, ...update });
            }}
          >
            <SelectTrigger data-testid={`select-question-type-${index}`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {questionTypeOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value} data-testid={`option-type-${opt.value}-${index}`}>
                  <div className="flex items-center gap-2">
                    <opt.icon className="w-4 h-4 text-muted-foreground" />
                    <div>
                      <div className="font-medium">{opt.label}</div>
                      <div className="text-xs text-muted-foreground">{opt.description}</div>
                    </div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {(question.type === "single_choice" || question.type === "multiple_choice") && (
          <div className="space-y-2">
            <Label>Options</Label>
            <div className="space-y-2">
              {(question.options || []).map((opt, optIdx) => (
                <div key={optIdx} className="flex items-center gap-2">
                  <Input
                    value={opt}
                    onChange={(e) => updateOption(optIdx, e.target.value)}
                    placeholder={`Option ${optIdx + 1}`}
                    data-testid={`input-option-${index}-${optIdx}`}
                  />
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => removeOption(optIdx)}
                    disabled={(question.options || []).length <= 1}
                    data-testid={`button-remove-option-${index}-${optIdx}`}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={addOption}
              className="mt-1"
              data-testid={`button-add-option-${index}`}
            >
              <Plus className="w-4 h-4 mr-1" />
              Add option
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function AiGenerateDialog({
  onGenerate,
}: {
  onGenerate: (data: { name: string; description: string; introMessage: string; completionMessage: string; questions: Question[] }) => void;
}) {
  const [open, setOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const { toast } = useToast();

  const generateMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/gemini/generate-form", { prompt: aiPrompt });
      return res.json();
    },
    onSuccess: (data) => {
      onGenerate(data);
      setOpen(false);
      setAiPrompt("");
      toast({ title: "Form generated by AI", description: "Review and edit the generated form below." });
    },
    onError: (error: Error) => {
      toast({ title: "Generation failed", description: error.message, variant: "destructive" });
    },
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" data-testid="button-ai-generate">
          <Sparkles className="w-4 h-4 mr-2" />
          Generate with AI
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            Generate Form with AI
          </DialogTitle>
          <DialogDescription>
            Describe the form you need and AI will generate the name, description, questions, and appropriate answer types for you.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-2">
          <Textarea
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            placeholder="e.g. Create a client onboarding form for a marketing agency that asks about their business, target audience, budget, and goals"
            className="min-h-[120px]"
            data-testid="textarea-ai-form-prompt"
          />
          {generateMutation.isPending && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin" />
              Generating your form...
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)} disabled={generateMutation.isPending}>
            Cancel
          </Button>
          <Button
            onClick={() => generateMutation.mutate()}
            disabled={generateMutation.isPending || !aiPrompt.trim()}
            data-testid="button-ai-generate-submit"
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
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function FormEditor() {
  const params = useParams<{ id?: string }>();
  const [location] = useLocation();
  const isEditing = !location.endsWith("/new") && !!params.id;
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [introMessage, setIntroMessage] = useState("");
  const [completionMessage, setCompletionMessage] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);

  const { data: form, isLoading } = useQuery<Form>({
    queryKey: ["/api/forms", params.id],
    enabled: isEditing,
  });

  useEffect(() => {
    if (form) {
      setName(form.name);
      setDescription(form.description);
      setIntroMessage(form.introMessage);
      setCompletionMessage(form.completionMessage);
      setQuestions(form.questions || []);
    }
  }, [form]);

  useEffect(() => {
    if (!isEditing) {
      setIntroMessage("Let's get started.\n\nA few quick questions to help us understand your business, services you're looking for, and how we can support you.");
      setCompletionMessage("Thank you!\n\nWe have received your information and will get back to you shortly.");
    }
  }, [isEditing]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const data = {
        name,
        description,
        introMessage,
        completionMessage,
        questions,
      };
      if (isEditing) {
        await apiRequest("PATCH", `/api/forms/${params.id}`, data);
      } else {
        await apiRequest("POST", "/api/forms", data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/forms"] });
      toast({ title: isEditing ? "Form updated" : "Form created" });
      navigate("/forms");
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const handleAiGenerate = (data: { name: string; description: string; introMessage: string; completionMessage: string; questions: Question[] }) => {
    setName(data.name || "");
    setDescription(data.description || "");
    setIntroMessage(data.introMessage || "");
    setCompletionMessage(data.completionMessage || "");
    setQuestions(data.questions || []);
  };

  const addQuestion = () => {
    setQuestions([
      ...questions,
      {
        id: generateId(),
        question: "",
        type: "short_text",
        required: true,
      },
    ]);
  };

  const updateQuestion = (index: number, q: Question) => {
    const updated = [...questions];
    updated[index] = q;
    setQuestions(updated);
  };

  const deleteQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  if (isEditing && isLoading) {
    return (
      <div className="p-6 max-w-[800px] mx-auto space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  return (
    <div className="min-h-full bg-muted/30">
      <div className="sticky top-0 z-10 bg-background border-b px-6 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm">
          <button
            onClick={() => navigate("/forms")}
            className="text-muted-foreground hover:text-foreground transition-colors"
            data-testid="link-back-forms"
          >
            Forms
          </button>
          <span className="text-muted-foreground">›</span>
          <span className="text-foreground font-medium" data-testid="text-editor-title">
            {isEditing ? form?.name || "Edit form" : "Untitled form"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <AiGenerateDialog onGenerate={handleAiGenerate} />
          <Button
            variant="ghost"
            onClick={() => navigate("/forms")}
            data-testid="button-cancel"
          >
            Cancel
          </Button>
          <Button
            onClick={() => saveMutation.mutate()}
            disabled={saveMutation.isPending || !name.trim() || !description.trim()}
            data-testid="button-save-form"
          >
            {saveMutation.isPending ? "Saving..." : "Save"}
          </Button>
        </div>
      </div>

      <div className="p-6 max-w-[800px] mx-auto space-y-6 pb-20">
        <Card>
          <CardHeader>
            <CardTitle>Form details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Name *</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="E.g. New lead intake form"
                data-testid="input-form-name"
              />
            </div>
            <div className="space-y-2">
              <Label>Description *</Label>
              <Input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="E.g. Collect new lead details to qualify"
                data-testid="input-form-description"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Intro message</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Label>Message *</Label>
            <Textarea
              value={introMessage}
              onChange={(e) => setIntroMessage(e.target.value)}
              placeholder="Write an intro message for your form..."
              className="min-h-[120px]"
              data-testid="textarea-intro-message"
            />
          </CardContent>
        </Card>

        {questions.map((q, i) => (
          <QuestionEditor
            key={q.id}
            question={q}
            index={i}
            onUpdate={(updated) => updateQuestion(i, updated)}
            onDelete={() => deleteQuestion(i)}
          />
        ))}

        <div className="flex justify-center">
          <Button variant="outline" onClick={addQuestion} data-testid="button-add-question">
            <Plus className="w-4 h-4 mr-2" />
            New question
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Completion message</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Label>Message *</Label>
            <Textarea
              value={completionMessage}
              onChange={(e) => setCompletionMessage(e.target.value)}
              placeholder="Write a thank you message..."
              className="min-h-[120px]"
              data-testid="textarea-completion-message"
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
