import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import Comparacao from "@/pages/Comparacao";
import Custos from "@/pages/Custos";
import Alertas from "@/pages/Alertas";
import Criativos from "@/pages/Criativos";
import Webhook from "@/pages/Webhook";
import Admin from "@/pages/Admin";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/">
        <ProtectedRoute>
          <DashboardLayout>
            <Dashboard />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>
      <Route path="/comparacao">
        <ProtectedRoute>
          <DashboardLayout>
            <Comparacao />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>
      <Route path="/custos">
        <ProtectedRoute>
          <DashboardLayout>
            <Custos />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>
      <Route path="/alertas">
        <ProtectedRoute>
          <DashboardLayout>
            <Alertas />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>
      <Route path="/criativos">
        <ProtectedRoute>
          <DashboardLayout>
            <Criativos />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>
      <Route path="/webhook">
        <ProtectedRoute>
          <DashboardLayout>
            <Webhook />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>
      <Route path="/admin">
        <ProtectedRoute>
          <DashboardLayout>
            <Admin />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
