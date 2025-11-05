import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Shield, Users, Settings, Check, X } from 'lucide-react';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import type { UserWithPermissions, PermissionModule, UserRole } from '@shared/schema';
import { defaultPermissionsByRole } from '@shared/schema';

export default function Admin() {
  const { toast } = useToast();
  const [selectedUser, setSelectedUser] = useState<UserWithPermissions | null>(null);
  const [permissionsDialogOpen, setPermissionsDialogOpen] = useState(false);
  const [userPermissions, setUserPermissions] = useState<Record<PermissionModule, { canView: boolean; canEdit: boolean; canDelete: boolean }>>({} as any);

  const { data: users, isLoading } = useQuery<UserWithPermissions[]>({
    queryKey: ['/api/admin/users'],
  });

  const updateUserMutation = useMutation({
    mutationFn: async ({ userId, role, isActive }: { userId: string; role?: UserRole; isActive?: boolean }) => {
      const response = await apiRequest('PUT', `/api/admin/users/${userId}`, { role, isActive });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      toast({
        title: 'Usuário atualizado',
        description: 'As alterações foram salvas com sucesso.',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Erro ao atualizar',
        description: error.message || 'Ocorreu um erro ao atualizar o usuário.',
        variant: 'destructive',
      });
    },
  });

  const updatePermissionsMutation = useMutation({
    mutationFn: async ({ userId, permissions }: { userId: string; permissions: any[] }) => {
      const response = await apiRequest('PUT', `/api/admin/users/${userId}/permissions`, { permissions });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      setPermissionsDialogOpen(false);
      toast({
        title: 'Permissões atualizadas',
        description: 'As permissões do usuário foram salvas com sucesso.',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Erro ao atualizar permissões',
        description: error.message || 'Ocorreu um erro ao atualizar as permissões.',
        variant: 'destructive',
      });
    },
  });

  const syncUsersMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/admin/sync-users');
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      toast({
        title: 'Sincronização concluída',
        description: `${data.results.created} usuários criados, ${data.results.updated} atualizados.`,
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Erro na sincronização',
        description: error.message || 'Ocorreu um erro ao sincronizar usuários.',
        variant: 'destructive',
      });
    },
  });

  const getRoleBadgeVariant = (role: UserRole): "default" | "secondary" | "outline" => {
    switch (role) {
      case 'admin':
        return 'default';
      case 'manager':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  const openPermissionsDialog = (user: UserWithPermissions) => {
    setSelectedUser(user);
    
    // Initialize permissions from user's existing permissions or role defaults
    const initialPermissions: Record<PermissionModule, { canView: boolean; canEdit: boolean; canDelete: boolean }> = {} as any;
    const modules: PermissionModule[] = ['dashboard', 'comparacao', 'custos', 'alertas', 'webhook_logs', 'admin'];
    
    modules.forEach(module => {
      const existingPerm = user.permissions?.find((p: any) => p.module === module);
      if (existingPerm) {
        initialPermissions[module] = {
          canView: existingPerm.canView,
          canEdit: existingPerm.canEdit,
          canDelete: existingPerm.canDelete,
        };
      } else {
        // Use role defaults
        initialPermissions[module] = defaultPermissionsByRole[user.role][module];
      }
    });

    setUserPermissions(initialPermissions);
    setPermissionsDialogOpen(true);
  };

  const savePermissions = () => {
    if (!selectedUser) return;

    const permissions = Object.entries(userPermissions).map(([module, perms]) => ({
      module,
      canView: perms.canView,
      canEdit: perms.canEdit,
      canDelete: perms.canDelete,
    }));

    updatePermissionsMutation.mutate({
      userId: selectedUser.id,
      permissions,
    });
  };

  const togglePermission = (module: PermissionModule, permission: 'canView' | 'canEdit' | 'canDelete') => {
    setUserPermissions(prev => ({
      ...prev,
      [module]: {
        ...prev[module],
        [permission]: !prev[module][permission],
      },
    }));
  };

  const formatDate = (date: string | undefined) => {
    if (!date) return '-';
    return new Date(date).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-title">Administração</h1>
          <p className="text-muted-foreground mt-1">
            Gerencie usuários e suas permissões de acesso
          </p>
        </div>
        <Card className="p-4 bg-primary/10">
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">Total Usuários</p>
              <p className="text-2xl font-bold tabular-nums" data-testid="text-total-users">
                {users?.length || 0}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Administradores</p>
              <p className="text-2xl font-bold text-primary tabular-nums" data-testid="text-admin-count">
                {users?.filter(u => u.role === 'admin').length || 0}
              </p>
            </div>
            <Shield className="w-8 h-8 text-primary/30" />
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Gerentes</p>
              <p className="text-2xl font-bold text-secondary tabular-nums" data-testid="text-manager-count">
                {users?.filter(u => u.role === 'manager').length || 0}
              </p>
            </div>
            <Users className="w-8 h-8 text-secondary/30" />
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Visualizadores</p>
              <p className="text-2xl font-bold text-muted-foreground tabular-nums" data-testid="text-viewer-count">
                {users?.filter(u => u.role === 'viewer').length || 0}
              </p>
            </div>
            <Users className="w-8 h-8 text-muted-foreground/30" />
          </div>
        </Card>
      </div>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Usuários do Sistema</CardTitle>
              <CardDescription>
                Configure roles e permissões para cada usuário
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => syncUsersMutation.mutate()}
              disabled={syncUsersMutation.isPending}
              data-testid="button-sync-users"
            >
              <Users className="w-4 h-4 mr-2" />
              {syncUsersMutation.isPending ? 'Sincronizando...' : 'Sincronizar Usuários'}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Último Login</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-12">
                    <div className="flex flex-col items-center gap-4">
                      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                      <p className="text-sm text-muted-foreground">Carregando usuários...</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (users || []).length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-12">
                    <div className="flex flex-col items-center gap-4 text-muted-foreground">
                      <Users className="w-12 h-12 opacity-20" />
                      <p className="font-medium">Nenhum usuário encontrado</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                (users || []).map((user) => (
                  <TableRow key={user.id} className="hover-elevate" data-testid={`row-user-${user.id}`}>
                    <TableCell className="font-medium">{user.email}</TableCell>
                    <TableCell>
                      <Select
                        value={user.role}
                        onValueChange={(value) =>
                          updateUserMutation.mutate({
                            userId: user.id,
                            role: value as UserRole,
                          })
                        }
                        disabled={updateUserMutation.isPending}
                      >
                        <SelectTrigger className="w-32" data-testid={`select-role-${user.id}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="admin">Admin</SelectItem>
                          <SelectItem value="manager">Manager</SelectItem>
                          <SelectItem value="viewer">Viewer</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={user.isActive}
                          onCheckedChange={(checked) =>
                            updateUserMutation.mutate({
                              userId: user.id,
                              isActive: checked,
                            })
                          }
                          disabled={updateUserMutation.isPending}
                          data-testid={`switch-active-${user.id}`}
                        />
                        <span className="text-sm text-muted-foreground">
                          {user.isActive ? 'Ativo' : 'Inativo'}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground tabular-nums">
                      {formatDate(user.lastLoginAt)}
                    </TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openPermissionsDialog(user)}
                        data-testid={`button-permissions-${user.id}`}
                      >
                        <Settings className="w-4 h-4 mr-2" />
                        Permissões
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Permissions Dialog */}
      <Dialog open={permissionsDialogOpen} onOpenChange={setPermissionsDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Configurar Permissões</DialogTitle>
            <DialogDescription>
              {selectedUser?.email} - Role: <Badge variant={getRoleBadgeVariant(selectedUser?.role || 'viewer')}>{selectedUser?.role}</Badge>
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {selectedUser && Object.entries(userPermissions).map(([module, perms]) => (
              <Card key={module}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base capitalize">{module.replace('_', ' ')}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="flex items-center space-x-2">
                      <Switch
                        id={`${module}-view`}
                        checked={perms.canView}
                        onCheckedChange={() => togglePermission(module as PermissionModule, 'canView')}
                        data-testid={`switch-${module}-view`}
                      />
                      <Label htmlFor={`${module}-view`} className="text-sm cursor-pointer">
                        Visualizar
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        id={`${module}-edit`}
                        checked={perms.canEdit}
                        onCheckedChange={() => togglePermission(module as PermissionModule, 'canEdit')}
                        data-testid={`switch-${module}-edit`}
                      />
                      <Label htmlFor={`${module}-edit`} className="text-sm cursor-pointer">
                        Editar
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        id={`${module}-delete`}
                        checked={perms.canDelete}
                        onCheckedChange={() => togglePermission(module as PermissionModule, 'canDelete')}
                        data-testid={`switch-${module}-delete`}
                      />
                      <Label htmlFor={`${module}-delete`} className="text-sm cursor-pointer">
                        Deletar
                      </Label>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setPermissionsDialogOpen(false)}
              disabled={updatePermissionsMutation.isPending}
              data-testid="button-cancel-permissions"
            >
              Cancelar
            </Button>
            <Button
              onClick={savePermissions}
              disabled={updatePermissionsMutation.isPending}
              data-testid="button-save-permissions"
            >
              {updatePermissionsMutation.isPending ? 'Salvando...' : 'Salvar Permissões'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
