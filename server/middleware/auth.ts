import type { Request, Response, NextFunction } from 'express';
import { supabaseAdmin } from '../supabase';
import type { PermissionModule } from '@shared/schema';

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const token = authHeader.substring(7);
    
    const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);
    
    if (error || !user) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    // Attach user and token to request
    (req as any).user = user;
    (req as any).accessToken = token;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(401).json({ error: 'Authentication failed' });
  }
}

// Middleware to check if user has permission for a module
export function requirePermission(module: PermissionModule, action: 'view' | 'edit' | 'delete' = 'view') {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = (req as any).user;
      
      if (!user) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      // Get user role and permissions
      const { data: userData, error } = await supabaseAdmin
        .from('dim_users')
        .select(`
          id,
          role,
          is_active,
          fact_user_permissions (
            module,
            can_view,
            can_edit,
            can_delete
          )
        `)
        .eq('id', user.id)
        .single();

      if (error || !userData) {
        return res.status(403).json({ error: 'Usuário não encontrado' });
      }

      if (!userData.is_active) {
        return res.status(403).json({ error: 'Usuário inativo' });
      }

      // Admin has full access
      if (userData.role === 'admin') {
        return next();
      }

      // Check module-specific permissions
      const permission = (userData.fact_user_permissions as any[])?.find(
        (p) => p.module === module
      );

      if (!permission) {
        return res.status(403).json({ 
          error: `Acesso negado ao módulo ${module}` 
        });
      }

      // Check action permission
      if (action === 'view' && !permission.can_view) {
        return res.status(403).json({ error: 'Sem permissão de visualização' });
      }
      if (action === 'edit' && !permission.can_edit) {
        return res.status(403).json({ error: 'Sem permissão de edição' });
      }
      if (action === 'delete' && !permission.can_delete) {
        return res.status(403).json({ error: 'Sem permissão de exclusão' });
      }

      next();
    } catch (error) {
      console.error('Permission middleware error:', error);
      res.status(500).json({ error: 'Erro ao verificar permissões' });
    }
  };
}

// Middleware to check if user is admin
export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  return requirePermission('admin', 'view')(req, res, next);
}
