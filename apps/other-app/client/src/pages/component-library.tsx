import { AiPrompt } from "@/components/custom/AiPrompt";

function ComponentShowcase({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3" data-testid={`showcase-${title.toLowerCase().replace(/\s+/g, "-")}`}>
      <div>
        <h2 className="text-lg font-semibold text-foreground">{title}</h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <div>{children}</div>
    </section>
  );
}

export default function ComponentLibrary() {
  return (
    <div className="p-6 max-w-[900px] mx-auto space-y-10">
      <div>
        <h1 className="text-2xl font-semibold text-foreground" data-testid="text-page-title">Component Library</h1>
        <p className="text-muted-foreground mt-1">Interactive showcase of custom components</p>
      </div>

      <div className="space-y-10">
        <ComponentShowcase
          title="AI Prompt"
          description="An editable prompt component that sends requests to Gemini and displays the AI-generated response. Supports model selection, loading states, error handling, and copy-to-clipboard."
        >
          <AiPrompt
            defaultPrompt=""
            defaultModel="gemini-2.5-flash"
            placeholder="Try asking something... e.g. 'Write a short poem about coding'"
            onResponse={(text) => console.log("AI response received:", text.substring(0, 100))}
          />
        </ComponentShowcase>
      </div>
    </div>
  );
}
