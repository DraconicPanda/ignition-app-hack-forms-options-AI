import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { TopNav } from "@/components/top-nav";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Clients from "@/pages/clients";
import Proposals from "@/pages/proposals";
import ProposalEditor from "@/pages/proposal-editor";
import Deals from "@/pages/deals";
import Billing from "@/pages/billing";
import Collections from "@/pages/collections";
import Payouts from "@/pages/payouts";
import Services from "@/pages/services";
import ServiceEditor from "@/pages/service-editor";
import Forms from "@/pages/forms";
import FormEditor from "@/pages/form-editor";
import FormDetail from "@/pages/form-detail";
import PublicForm from "@/pages/public-form";
import AiPromptPage from "@/pages/ai-prompt";
import ClientView from "@/pages/client-view";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/clients" component={Clients} />
      <Route path="/proposals" component={Proposals} />
      <Route path="/proposals/new" component={ProposalEditor} />
      <Route path="/proposals/:id/edit" component={ProposalEditor} />
      <Route path="/deals" component={Deals} />
      <Route path="/payments/billing" component={Billing} />
      <Route path="/payments/collections" component={Collections} />
      <Route path="/payments/payouts" component={Payouts} />
      <Route path="/services" component={Services} />
      <Route path="/services/new" component={ServiceEditor} />
      <Route path="/services/:id" component={ServiceEditor} />
      <Route path="/forms" component={Forms} />
      <Route path="/forms/new" component={FormEditor} />
      <Route path="/forms/:id/edit" component={FormEditor} />
      <Route path="/forms/:id" component={FormDetail} />
      <Route path="/ai-prompt" component={AiPromptPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AppShell() {
  return (
    <SidebarProvider>
      <div className="flex h-screen w-full overflow-hidden">
        <AppSidebar />
        <div className="flex flex-col flex-1 min-w-0">
          <TopNav />
          <main className="flex-1 overflow-y-auto bg-background">
            <Router />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Switch>
          <Route path="/view/:token" component={ClientView} />
          <Route path="/f/:id" component={PublicForm} />
          <Route>
            <AppShell />
          </Route>
        </Switch>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
