import { Link } from "wouter";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Plus } from "lucide-react";

export function TopNav() {
  return (
    <header
      className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-border bg-background shrink-0 sticky top-0 z-40"
      data-testid="top-nav"
    >
      <div className="flex items-center gap-2">
        <SidebarTrigger data-testid="button-sidebar-toggle" />
      </div>

      <div className="flex items-center gap-3">
        <Link href="/proposals/new">
          <Button size="sm" data-testid="button-new-proposal-topnav">
            <Plus className="w-4 h-4" />
            New Proposal
          </Button>
        </Link>
        <Separator orientation="vertical" className="h-6" />
        <div className="flex items-center gap-2.5">
          <div className="text-right hidden sm:block">
            <p className="text-xs text-muted-foreground leading-none">Signed in as</p>
            <p className="text-sm font-medium leading-tight mt-0.5" data-testid="text-user-name">Alex PM</p>
          </div>
          <Avatar className="h-8 w-8">
            <AvatarFallback className="text-xs bg-primary text-primary-foreground">AP</AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
}
