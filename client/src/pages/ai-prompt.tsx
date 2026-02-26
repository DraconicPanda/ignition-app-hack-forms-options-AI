import { AiPrompt } from "@/components/custom/AiPrompt";
import { Sparkles } from "lucide-react";

export default function AiPromptPage() {
  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles className="w-5 h-5 text-indigo-600" />
          <h1 className="text-xl font-semibold text-gray-900" data-testid="text-page-title">AI Prompt</h1>
        </div>
        <p className="text-sm text-gray-500" data-testid="text-page-description">
          Write, edit, and test prompts against Gemini AI directly in the app.
        </p>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <AiPrompt
          placeholder="Try something like: Write a professional proposal introduction for a web design project..."
          defaultModel="gemini-2.5-flash"
        />
      </div>
    </div>
  );
}
