import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { auth } from "./lib/auth";
import LoginPage from "./pages/login.tsx";
import DashboardPage from "./pages/dashboard.tsx";
import NotFound from "@/pages/not-found";

function Router() {
  const isAuthenticated = auth.isAuthenticated();

  return (
    <Switch>
      <Route path="/">
        {isAuthenticated ? <DashboardPage /> : <LoginPage />}
      </Route>
      <Route path="/login" component={LoginPage} />
      <Route path="/dashboard">
        {isAuthenticated ? <DashboardPage /> : <LoginPage />}
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
