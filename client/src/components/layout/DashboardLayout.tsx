import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from './AppSidebar';
import { AlertsBadge } from '@/components/alerts/AlertsBadge';
import { branding } from '@/config/branding';

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  } as React.CSSProperties;

  return (
    <SidebarProvider style={sidebarStyle}>
      <div className="flex h-screen w-full bg-background">
        <AppSidebar />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between p-4 border-b bg-card/30 backdrop-blur-sm">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <div className="flex items-center gap-4">
              <AlertsBadge />
              <p className="text-sm text-muted-foreground">
                {branding.companyName}
              </p>
            </div>
          </header>
          <main className="flex-1 overflow-y-auto p-6 md:p-8 lg:p-12">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
