import { SidebarTrigger } from "@/components/ui/sidebar";

export function TopNav() {
  return (
    <header
      className="flex items-center gap-3 px-4 py-2.5 border-b border-border bg-background shrink-0 sticky top-0 z-40"
      data-testid="top-nav"
    >
      <SidebarTrigger data-testid="button-sidebar-toggle" />
    </header>
  );
}
