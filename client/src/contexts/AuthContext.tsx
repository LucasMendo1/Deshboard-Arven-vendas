import { createContext, useContext, useEffect, useState } from 'react';
import { supabase, type User } from '@/lib/supabase';
import { apiRequest } from '@/lib/queryClient';
import type { AuthError } from '@supabase/supabase-js';

type UserRole = 'admin' | 'manager' | 'viewer';
type PermissionModule = 'dashboard' | 'comparacao' | 'custos' | 'alertas' | 'webhook_logs' | 'admin';

interface UserPermission {
  module: PermissionModule;
  canView: boolean;
  canEdit: boolean;
  canDelete: boolean;
}

interface UserProfile {
  id: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  permissions: UserPermission[];
}

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: AuthError | null; user: User | null }>;
  signUp: (email: string, password: string, metadata?: { full_name?: string }) => Promise<{ error: AuthError | null }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: AuthError | null }>;
  hasPermission: (module: PermissionModule, action?: 'view' | 'edit' | 'delete') => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
      
      // Initialize and fetch user profile if logged in
      if (session?.user) {
        initializeAndFetchUser().catch(console.error);
      }
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
      
      // Initialize and fetch user profile on login
      if (session?.user) {
        initializeAndFetchUser().catch(console.error);
      } else {
        setUserProfile(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const initializeAndFetchUser = async () => {
    try {
      // Initialize user in dim_users (creates permissions if new user)
      await apiRequest('POST', '/api/users/init');
      
      // Fetch user profile with permissions
      const response = await apiRequest('GET', '/api/users/me');
      
      // If unauthorized, force logout
      if (response.status === 401) {
        console.warn('Invalid token detected, forcing logout');
        await supabase.auth.signOut();
        setUser(null);
        setUserProfile(null);
        return;
      }
      
      const profile = await response.json();
      setUserProfile(profile);
    } catch (error: any) {
      console.debug('User initialization:', error);
      
      // Force logout on authentication errors
      if (error?.message?.includes('401') || error?.message?.includes('Invalid token')) {
        console.warn('Auth error detected, forcing logout');
        await supabase.auth.signOut();
        setUser(null);
        setUserProfile(null);
      }
    }
  };

  const hasPermission = (module: PermissionModule, action: 'view' | 'edit' | 'delete' = 'view'): boolean => {
    if (!userProfile) return false;
    
    // Admin has all permissions
    if (userProfile.role === 'admin') return true;
    
    // Safety check: ensure permissions array exists
    if (!userProfile.permissions || !Array.isArray(userProfile.permissions)) {
      console.warn('User permissions not loaded correctly');
      return false;
    }
    
    // Check specific permission
    const permission = userProfile.permissions.find(p => p.module === module);
    if (!permission) return false;
    
    if (action === 'view') return permission.canView;
    if (action === 'edit') return permission.canEdit;
    if (action === 'delete') return permission.canDelete;
    
    return false;
  };

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    
    // Initialize and fetch user profile on successful login
    if (data.user && !error) {
      try {
        await initializeAndFetchUser();
      } catch (err) {
        console.debug('User init:', err);
      }
    }
    
    return { error, user: data.user };
  };

  const signUp = async (email: string, password: string, metadata?: { full_name?: string }) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: metadata,
      },
    });
    return { error };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUserProfile(null);
  };

  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    return { error };
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      userProfile, 
      loading, 
      signIn, 
      signUp, 
      signOut, 
      resetPassword,
      hasPermission 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
