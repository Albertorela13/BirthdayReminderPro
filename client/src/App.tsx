import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "@/lib/i18n";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import AddBirthdayPage from "@/pages/AddBirthdayPage";
import EmailSettingsPage from "@/pages/EmailSettingsPage";
import AdminPage from "@/pages/AdminPage";
import AuthPage from "@/pages/Auth";
import { useAuth } from "@/hooks/useAuth";
import { Loader2 } from "lucide-react";

function AppContent() {
  const { user, isLoading, isAuthenticated } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <AuthPage />;
  }

  const isAdmin = user.isAdmin ?? false;

  return (
    <Switch>
      <Route path="/">
        <Dashboard userEmail={user.email} isAdmin={isAdmin} />
      </Route>
      <Route path="/add">
        <AddBirthdayPage userEmail={user.email} isAdmin={isAdmin} />
      </Route>
      <Route path="/email">
        <EmailSettingsPage userEmail={user.email} isAdmin={isAdmin} />
      </Route>
      <Route path="/admin">
        {isAdmin ? (
          <AdminPage userEmail={user.email} />
        ) : (
          <NotFound />
        )}
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <TooltipProvider>
          <Toaster />
          <AppContent />
        </TooltipProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

export default App;
