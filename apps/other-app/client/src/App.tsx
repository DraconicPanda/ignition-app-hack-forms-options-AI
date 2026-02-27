import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import NotFound from "@/pages/not-found";
import FormsList from "@/pages/forms-list";
import FormEditor from "@/pages/form-editor";
import FormDetail from "@/pages/form-detail";
import PublicForm from "@/pages/public-form";
import ComponentLibrary from "@/pages/component-library";
import ProposalsList from "@/pages/proposals-list";
import ProposalEditor from "@/pages/proposal-editor";
import ServicesList from "@/pages/services-list";

function AppRouter() {
  return (
    <Switch>
      <Route path="/" component={FormsList} />
      <Route path="/forms" component={FormsList} />
      <Route path="/forms/new" component={FormEditor} />
      <Route path="/forms/:id/edit" component={FormEditor} />
      <Route path="/forms/:id" component={FormDetail} />
      <Route path="/proposals" component={ProposalsList} />
      <Route path="/proposals/new" component={ProposalEditor} />
      <Route path="/proposals/:id/edit" component={ProposalEditor} />
      <Route path="/services" component={ServicesList} />
      <Route path="/components" component={ComponentLibrary} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AppLayout() {
  const style = {
    "--sidebar-width": "15rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1 min-w-0">
          <header className="flex items-center p-2 border-b h-12">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
          </header>
          <main className="flex-1 overflow-auto">
            <AppRouter />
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
        <Toaster />
        <Switch>
          <Route path="/f/:id" component={PublicForm} />
          <Route>
            <AppLayout />
          </Route>
        </Switch>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
