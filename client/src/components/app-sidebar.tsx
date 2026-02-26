import { useState } from "react";
import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarFooter,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  LayoutDashboard,
  FileText,
  Users,
  Banknote,
  Plus,
  Zap,
  Settings,
  HelpCircle,
  AppWindow,
  Gift,
  Handshake,
  FileStack,
  Layers,
  Search,
  Bell,
  ChevronDown,
  ChevronRight,
  CreditCard,
  Wallet,
  Receipt,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const mainNav = [
  { title: "Home", url: "/", icon: LayoutDashboard },
  { title: "Deals", url: "/deals", icon: Handshake },
  { title: "Proposals", url: "/proposals", icon: FileText },
];

const paymentsSubNav = [
  { title: "Billing", url: "/payments/billing" },
  { title: "Collections", url: "/payments/collections" },
  { title: "Payouts", url: "/payments/payouts" },
];

const lowerNav = [
  { title: "Clients", url: "/clients", icon: Users },
  { title: "Services", url: "/services", icon: Layers },
  { title: "Forms", url: "/forms", icon: FileStack },
];

const templatesNav = { title: "Templates", icon: FileText };

const secondaryNav = [
  { title: "AI Prompt", url: "/ai-prompt", icon: Sparkles },
  { title: "Apps", url: "#apps", icon: AppWindow },
  { title: "Settings", url: "#settings", icon: Settings },
  { title: "Help", url: "#help", icon: HelpCircle },
];

export function AppSidebar() {
  const [location] = useLocation();
  const [paymentsOpen, setPaymentsOpen] = useState(location.startsWith("/payments"));
  const [templatesOpen, setTemplatesOpen] = useState(false);

  const isActive = (url: string) => {
    if (url.startsWith("#")) return false;
    return url === "/" ? location === "/" : location.startsWith(url);
  };

  const isPaymentsActive = location.startsWith("/payments");

  return (
    <Sidebar>
      <SidebarHeader className="px-3 pt-3 pb-2">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center w-7 h-7 rounded-md bg-sidebar-primary">
              <Zap className="w-3.5 h-3.5 text-sidebar-primary-foreground" />
            </div>
            <span className="text-[15px] font-semibold tracking-tight text-sidebar-primary-foreground">
              ignition
            </span>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-8 w-8 text-sidebar-foreground/60" aria-label="Search" data-testid="button-search">
              <Search className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-sidebar-foreground/60 relative" aria-label="Notifications" data-testid="button-notifications">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" aria-label="Unread notifications" />
            </Button>
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              size="sm"
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white border-0 justify-start gap-2"
              data-testid="button-create-new"
            >
              <Plus className="w-4 h-4" />
              Create new
              <ChevronDown className="w-3.5 h-3.5 ml-auto opacity-70" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            <Link href="/proposals/new">
              <DropdownMenuItem data-testid="menu-create-proposal">
                <FileText className="w-4 h-4 mr-2" />
                Proposal
              </DropdownMenuItem>
            </Link>
            <Link href="/clients">
              <DropdownMenuItem data-testid="menu-create-client">
                <Users className="w-4 h-4 mr-2" />
                Client
              </DropdownMenuItem>
            </Link>
            <Link href="/deals">
              <DropdownMenuItem data-testid="menu-create-deal">
                <Handshake className="w-4 h-4 mr-2" />
                Deal
              </DropdownMenuItem>
            </Link>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainNav.map((item) => {
                const active = isActive(item.url);
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      data-active={active}
                      className="data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground data-[active=true]:font-medium text-sidebar-foreground/80"
                    >
                      <Link href={item.url}>
                        <item.icon className="w-4 h-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}

              <Collapsible open={paymentsOpen} onOpenChange={setPaymentsOpen}>
                <SidebarMenuItem>
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton
                      data-active={isPaymentsActive}
                      className="data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground data-[active=true]:font-medium text-sidebar-foreground/80"
                    >
                      <Banknote className="w-4 h-4" />
                      <span>Payments</span>
                      <ChevronRight className={`w-3.5 h-3.5 ml-auto transition-transform ${paymentsOpen ? "rotate-90" : ""}`} />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <SidebarMenuSub>
                      {paymentsSubNav.map((sub) => {
                        const active = location === sub.url;
                        return (
                          <SidebarMenuSubItem key={sub.title}>
                            <SidebarMenuSubButton
                              asChild
                              data-active={active}
                              className="data-[active=true]:text-sidebar-primary data-[active=true]:font-medium text-sidebar-foreground/60"
                            >
                              <Link href={sub.url}>{sub.title}</Link>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        );
                      })}
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </SidebarMenuItem>
              </Collapsible>

              {lowerNav.map((item) => {
                const active = isActive(item.url);
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      data-active={active}
                      className="data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground data-[active=true]:font-medium text-sidebar-foreground/80"
                    >
                      <Link href={item.url}>
                        <item.icon className="w-4 h-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}

              <Collapsible open={templatesOpen} onOpenChange={setTemplatesOpen}>
                <SidebarMenuItem>
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton className="text-sidebar-foreground/80">
                      <Receipt className="w-4 h-4" />
                      <span>Templates</span>
                      <ChevronRight className={`w-3.5 h-3.5 ml-auto transition-transform ${templatesOpen ? "rotate-90" : ""}`} />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                </SidebarMenuItem>
              </Collapsible>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator className="bg-sidebar-border" />

        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {secondaryNav.map((item) => {
                const active = isActive(item.url);
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      data-active={active}
                      className="data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground text-sidebar-foreground/60"
                    >
                      <Link href={item.url}>
                        <item.icon className="w-4 h-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="px-3 pb-3 pt-1">
        <Button
          variant="outline"
          size="sm"
          className="w-full bg-transparent border-sidebar-border text-sidebar-foreground/80"
          data-testid="button-refer-earn"
        >
          <Gift className="w-4 h-4" />
          Refer & earn
        </Button>
        <div className="flex items-center gap-2.5 mt-2 px-1">
          <Avatar className="h-7 w-7 shrink-0">
            <AvatarFallback className="text-[10px] bg-emerald-600 text-white">IS</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="text-xs font-medium text-sidebar-foreground truncate" data-testid="text-sidebar-user">Ignition Support</p>
            <p className="text-[11px] text-sidebar-foreground/50 truncate">Panda Accounting L...</p>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
