import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/queryClient";
import type { Form } from "@shared/schema";

type FormStep = "intro" | "questions" | "completed";

export default function PublicForm() {
  const params = useParams<{ id: string }>();
  const [step, setStep] = useState<FormStep>("intro");
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { data: form, isLoading, error } = useQuery<Form>({
    queryKey: ["/api/public/forms", params.id],
  });

  const submitMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/public/forms/${params.id}/respond`, {
        formId: params.id,
        answers,
        completed: true,
      });
    },
    onSuccess: () => {
      setStep("completed");
    },
  });

  const validate = (): boolean => {
    if (!form) return false;
    const newErrors: Record<string, string> = {};
    for (const q of form.questions) {
      if (q.required) {
        const answer = answers[q.id];
        if (!answer || (Array.isArray(answer) && answer.length === 0) || (typeof answer === "string" && !answer.trim())) {
          newErrors[q.id] = "This field is required";
        }
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validate()) {
      submitMutation.mutate();
    }
  };

  const updateAnswer = (questionId: string, value: string | string[]) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
    if (errors[questionId]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[questionId];
        return next;
      });
    }
  };

  const toggleMultiChoice = (questionId: string, option: string) => {
    const current = (answers[questionId] as string[]) || [];
    const updated = current.includes(option)
      ? current.filter((o) => o !== option)
      : [...current, option];
    updateAnswer(questionId, updated);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4">
        <div className="w-full max-w-[600px] space-y-4">
          <Skeleton className="h-2 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      </div>
    );
  }

  if (error || !form) {
    return (
      <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4">
        <div className="bg-background border rounded-md p-8 w-full max-w-[600px] text-center">
          <p className="text-foreground font-medium mb-1">Form not found</p>
          <p className="text-sm text-muted-foreground">This form may have been removed or the link is incorrect.</p>
        </div>
      </div>
    );
  }

  const progress = step === "intro" ? 33 : step === "questions" ? 66 : 100;

  return (
    <div className="min-h-screen bg-muted/30 flex items-start justify-center p-4 pt-16">
      <div className="w-full max-w-[600px]">
        <div className="bg-background border rounded-md overflow-visible">
          <div className="h-1.5 bg-green-600 rounded-t-md transition-all duration-300" style={{ width: `${progress}%` }} />
          <div className="p-6">
            {step === "intro" && (
              <div>
                <div className="whitespace-pre-wrap text-sm text-foreground" data-testid="text-public-intro">
                  {form.introMessage}
                </div>
                <div className="mt-4">
                  <Button
                    className="bg-green-600 hover:bg-green-700 text-white no-default-hover-elevate"
                    onClick={() => setStep("questions")}
                    data-testid="button-public-start"
                  >
                    Start
                  </Button>
                </div>
              </div>
            )}

            {step === "questions" && (
              <div>
                <div className="space-y-6">
                  {form.questions.map((q, i) => (
                    <div key={q.id} className="space-y-2" data-testid={`public-question-${i}`}>
                      <Label className="text-sm font-normal">
                        {q.question}{q.required ? " *" : ""}
                      </Label>

                      {q.type === "short_text" && (
                        <Input
                          value={(answers[q.id] as string) || ""}
                          onChange={(e) => updateAnswer(q.id, e.target.value)}
                          data-testid={`public-input-${i}`}
                        />
                      )}

                      {q.type === "long_text" && (
                        <Textarea
                          value={(answers[q.id] as string) || ""}
                          onChange={(e) => updateAnswer(q.id, e.target.value)}
                          className="min-h-[80px]"
                          data-testid={`public-textarea-${i}`}
                        />
                      )}

                      {q.type === "single_choice" && q.options && (
                        <RadioGroup
                          value={(answers[q.id] as string) || ""}
                          onValueChange={(value) => updateAnswer(q.id, value)}
                        >
                          {q.options.map((opt, optIdx) => (
                            <div key={optIdx} className="flex items-center gap-2">
                              <RadioGroupItem value={opt} id={`pub-${q.id}-${optIdx}`} />
                              <Label htmlFor={`pub-${q.id}-${optIdx}`} className="text-sm font-normal">
                                {opt}
                              </Label>
                            </div>
                          ))}
                        </RadioGroup>
                      )}

                      {q.type === "multiple_choice" && q.options && (
                        <div className="space-y-2">
                          {q.options.map((opt, optIdx) => (
                            <div key={optIdx} className="flex items-center gap-2">
                              <Checkbox
                                id={`pub-mc-${q.id}-${optIdx}`}
                                checked={((answers[q.id] as string[]) || []).includes(opt)}
                                onCheckedChange={() => toggleMultiChoice(q.id, opt)}
                              />
                              <Label htmlFor={`pub-mc-${q.id}-${optIdx}`} className="text-sm font-normal">
                                {opt}
                              </Label>
                            </div>
                          ))}
                        </div>
                      )}

                      {errors[q.id] && (
                        <p className="text-xs text-destructive">{errors[q.id]}</p>
                      )}
                    </div>
                  ))}
                </div>
                <div className="mt-6 flex justify-end">
                  <Button
                    className="bg-green-600 hover:bg-green-700 text-white no-default-hover-elevate"
                    onClick={handleSubmit}
                    disabled={submitMutation.isPending}
                    data-testid="button-public-submit"
                  >
                    {submitMutation.isPending ? "Submitting..." : "Submit"}
                  </Button>
                </div>
              </div>
            )}

            {step === "completed" && (
              <div className="whitespace-pre-wrap text-sm text-foreground" data-testid="text-public-completed">
                {form.completionMessage}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
