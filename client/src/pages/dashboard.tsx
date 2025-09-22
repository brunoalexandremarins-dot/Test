import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Building, LogOut } from "lucide-react";
import { auth } from "@/lib/auth";
import DashboardTabs from "@/components/dashboard-tabs.tsx";

export default function DashboardPage() {
  const [, setLocation] = useLocation();
  const user = auth.getUser();

  const handleLogout = () => {
    auth.logout();
    setLocation("/login");
  };

  return (
    <div className="min-h-screen bg-background" data-testid="dashboard-page">
      {/* Header */}
      <header className="bg-card border-b border-border shadow-sm">
        <div className="px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Building className="text-primary-foreground text-sm" />
            </div>
            <h1 className="text-xl font-semibold text-foreground">Sistema de Gestão</h1>
          </div>

          <div className="flex items-center space-x-4">
            <span className="text-sm text-muted-foreground">{user?.username || "Administrador"}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="text-muted-foreground hover:text-foreground"
              data-testid="button-logout"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <div className="flex h-[calc(100vh-73px)]">
        <DashboardTabs />
      </div>
    </div>
  );
}
