import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Form } from "@shared/schema";

export function FormPreview({ form }: { form: Form }) {
  const [previewTab, setPreviewTab] = useState("intro");

  return (
    <Tabs value={previewTab} onValueChange={setPreviewTab}>
      <div className="flex justify-center">
        <TabsList variant="underline">
          <TabsTrigger value="intro" variant="underline" data-testid="tab-preview-intro">Intro</TabsTrigger>
          <TabsTrigger value="questions" variant="underline" data-testid="tab-preview-questions">Questions</TabsTrigger>
          <TabsTrigger value="completed" variant="underline" data-testid="tab-preview-completed">Completed</TabsTrigger>
        </TabsList>
      </div>

      <div className="mt-6 bg-muted/30 rounded-md p-8 min-h-[400px] flex justify-center">
        <div className="w-full max-w-[600px]">
          <TabsContent value="intro" className="mt-0">
            <PreviewCard progress={33}>
              <div className="whitespace-pre-wrap text-sm text-foreground" data-testid="text-preview-intro">
                {form.introMessage || "No intro message set."}
              </div>
              <div className="mt-4">
                <Button
                  className="bg-green-600 hover:bg-green-700 text-white no-default-hover-elevate"
                  onClick={() => setPreviewTab("questions")}
                  data-testid="button-preview-start"
                >
                  Start
                </Button>
              </div>
            </PreviewCard>
          </TabsContent>

          <TabsContent value="questions" className="mt-0">
            <PreviewCard progress={66}>
              <div className="space-y-6">
                {form.questions.map((q, i) => (
                  <div key={q.id} className="space-y-2" data-testid={`preview-question-${i}`}>
                    <Label className="text-sm font-normal">
                      {q.question || "Untitled question"}{q.required ? " *" : ""}
                    </Label>

                    {q.type === "short_text" && (
                      <Input disabled placeholder="" data-testid={`preview-input-${i}`} />
                    )}

                    {q.type === "long_text" && (
                      <Textarea disabled placeholder="" className="min-h-[80px]" data-testid={`preview-textarea-${i}`} />
                    )}

                    {q.type === "single_choice" && q.options && (
                      <RadioGroup disabled>
                        {q.options.map((opt, optIdx) => (
                          <div key={optIdx} className="flex items-center gap-2">
                            <RadioGroupItem value={opt} id={`preview-${q.id}-${optIdx}`} disabled />
                            <Label htmlFor={`preview-${q.id}-${optIdx}`} className="text-sm font-normal">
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
                            <Checkbox disabled id={`preview-mc-${q.id}-${optIdx}`} />
                            <Label htmlFor={`preview-mc-${q.id}-${optIdx}`} className="text-sm font-normal">
                              {opt}
                            </Label>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                {form.questions.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">No questions added yet.</p>
                )}
              </div>
              {form.questions.length > 0 && (
                <div className="mt-6 flex justify-end">
                  <Button
                    className="bg-green-600 hover:bg-green-700 text-white no-default-hover-elevate"
                    onClick={() => setPreviewTab("completed")}
                    data-testid="button-preview-submit"
                  >
                    Submit
                  </Button>
                </div>
              )}
            </PreviewCard>
          </TabsContent>

          <TabsContent value="completed" className="mt-0">
            <PreviewCard progress={100}>
              <div className="whitespace-pre-wrap text-sm text-foreground" data-testid="text-preview-completed">
                {form.completionMessage || "Thank you for your response."}
              </div>
            </PreviewCard>
          </TabsContent>
        </div>
      </div>
    </Tabs>
  );
}

function PreviewCard({ children, progress }: { children: React.ReactNode; progress: number }) {
  return (
    <div className="bg-background border rounded-md overflow-visible">
      <div className="h-1.5 bg-green-600 rounded-t-md transition-all duration-300" style={{ width: `${progress}%` }} />
      <div className="p-6">
        {children}
      </div>
    </div>
  );
}
