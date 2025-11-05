import { Link, useLocation } from 'wouter';
import { 
  LayoutDashboard, 
  GitCompare,
  DollarSign,
  Bell,
  Image,
  Webhook,
  Settings,
  Shield,
  LogOut 
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { branding } from '@/config/branding';

type PermissionModule = 'dashboard' | 'comparacao' | 'custos' | 'alertas' | 'criativos' | 'webhook_logs' | 'admin';

const menuItems: Array<{
  title: string;
  icon: any;
  url: string;
  module: PermissionModule;
}> = [
  {
    title: 'Dashboard',
    icon: LayoutDashboard,
    url: '/',
    module: 'dashboard',
  },
  {
    title: 'Comparação',
    icon: GitCompare,
    url: '/comparacao',
    module: 'comparacao',
  },
  {
    title: 'Custos',
    icon: DollarSign,
    url: '/custos',
    module: 'custos',
  },
  {
    title: 'Alertas',
    icon: Bell,
    url: '/alertas',
    module: 'alertas',
  },
  {
    title: 'Criativos',
    icon: Image,
    url: '/criativos',
    module: 'criativos',
  },
  {
    title: 'Webhook',
    icon: Webhook,
    url: '/webhook',
    module: 'webhook_logs',
  },
  {
    title: 'Admin',
    icon: Shield,
    url: '/admin',
    module: 'admin',
  },
];

export function AppSidebar() {
  const [location] = useLocation();
  const { signOut, user, userProfile, hasPermission } = useAuth();

  // Filter menu items based on user permissions
  const visibleMenuItems = menuItems.filter(item => hasPermission(item.module, 'view'));

  return (
    <Sidebar>
      <SidebarHeader className="p-6">
        <img 
          src={branding.logoUrl} 
          alt={`${branding.companyName} Logo`} 
          className="h-24 w-full object-contain"
        />
      </SidebarHeader>
      
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu Principal</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {visibleMenuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton 
                    asChild 
                    isActive={location === item.url}
                    data-testid={`link-${item.title.toLowerCase()}`}
                  >
                    <Link href={item.url}>
                      <item.icon className="w-4 h-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      
      <SidebarFooter className="p-4">
        <div className="space-y-2">
          <div className="px-3 py-2 space-y-1">
            <div className="text-xs text-muted-foreground truncate">
              {user?.email}
            </div>
            {userProfile && (
              <div className="text-xs font-medium text-primary capitalize">
                {userProfile.role === 'admin' && '👑 Admin'}
                {userProfile.role === 'manager' && '⚡ Gerente'}
                {userProfile.role === 'viewer' && '👁️ Visualizador'}
              </div>
            )}
          </div>
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => signOut()}
            data-testid="button-logout"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sair
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
