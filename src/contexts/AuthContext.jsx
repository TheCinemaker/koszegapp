// src/contexts/AuthContext.jsx
import React, { createContext, useState, useEffect, useContext } from 'react';

let supabasePromise = null;
const getSupabase = async () => {
  if (!supabasePromise) {
    supabasePromise = import('../lib/supabaseClient').then(m => m.supabase);
  }
  return supabasePromise;
};

const AUTH_ROUTE_PREFIXES = [
  '/auth',
  '/admin',
  '/superadmin',
  '/business',
  '/eats',
  '/pass',
  '/koszegieknek',
  '/provider-setup',
  '/secret-setup',
  '/tickets',
  '/menu-admin',
  '/idopontfoglalas'
];

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Helper: Normalize inputs to ensure consistency between Register and Login
  // "Fodrász Jani" -> "fodraszjani" (lowercase, no accents, no spaces)
  const normalizeIdentifier = (raw) => {
    return raw
      .toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "") // Remove accents
      .trim()
      .replace(/\s+/g, '') // Remove spaces
      .replace(/[^a-z0-9]/g, ''); // Remove any other special chars
  };

  useEffect(() => {
    let cancelled = false;
    let subscription = null;

    const path = typeof window !== 'undefined' ? window.location.pathname : '';
    const hash = typeof window !== 'undefined' ? window.location.hash : '';
    const hasStoredSession = typeof window !== 'undefined' && Boolean(localStorage.getItem('visitkoszeg-admin-auth'));
    const isAuthRoute = AUTH_ROUTE_PREFIXES.some(prefix => path.startsWith(prefix)) || hash.includes('access_token');

    if (!hasStoredSession && !isAuthRoute) {
      setLoading(false);
      return;
    }

    const initAuth = async () => {
      try {
        const supabase = await getSupabase();
        if (cancelled) return;

        // 1. Get initial session - INSTANTLY set user if present
        const { data: { session } } = await supabase.auth.getSession();
        if (cancelled) return;

        if (session?.user) {
          setUser(session.user); // Immediate auth state
          setToken(session.access_token);
          setLoading(false);     // Unblock UI immediately
          fetchProfile(session.user); // Fetch profile in background
        } else {
          setLoading(false);
        }

        // 2. Listen for auth changes - INSTANTLY update state
        const { data } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
          if (cancelled) return;
          if (nextSession?.user) {
            setUser(nextSession.user); // Immediate auth state
            setToken(nextSession.access_token);
            setLoading(false);     // Unblock UI immediately
            fetchProfile(nextSession.user); // Fetch profile in background
          } else {
            setUser(null);
            setToken(null);
            setLoading(false);
          }
        });
        subscription = data?.subscription || null;
      } catch (err) {
        if (!cancelled) setLoading(false);
      }
    };

    initAuth();

    return () => {
      cancelled = true;
      subscription?.unsubscribe();
    };
  }, []);

  const fetchProfile = async (authUser) => {
    try {
      const supabase = await getSupabase();
      // 1. Fetch Public Profile
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authUser.id)
        .maybeSingle();

      // 2. Fetch Admin Whitelist Role (if matched by username/nickname)
      // Note: authUser.user_metadata.nickname holds the login username
      const username = authUser.user_metadata?.nickname || authUser.user_metadata?.username;
      let adminRole = null;

      if (username) {
        const { data: whitelistData } = await supabase
          .from('admin_whitelist')
          .select('role')
          .eq('username', username)
          .maybeSingle();
        if (whitelistData) {
          adminRole = whitelistData.role;
        }
      } else if (authUser.email && authUser.email.endsWith('@koszeg.app')) {
        // Fallback: Try to parse username from email (e.g. client.admin@koszeg.app -> admin)
        const parts = authUser.email.split('@')[0].split('.');
        if (parts.length >= 2) {
          const parsedUsername = parts[1];
          const { data: whitelistData } = await supabase
            .from('admin_whitelist')
            .select('role')
            .eq('username', parsedUsername)
            .maybeSingle();
          if (whitelistData) {
            adminRole = whitelistData.role;
            // console.log(`[AuthDebug] Resolved role '${adminRole}' from email for '${parsedUsername}'`);
          }
        }
      }

      // 3. Fetch Provider Status (if applicable)
      const { data: providerData } = await supabase
        .from('providers')
        .select('status')
        .eq('user_id', authUser.id)
        .maybeSingle();

      // 4. Derive Role from Email Prefix (Isolated Flow)
      let prefixRole = null;
      if (authUser.email) {
        if (authUser.email.startsWith('provider.')) prefixRole = 'provider';
        if (authUser.email.startsWith('restaurant.')) prefixRole = 'restaurant';
        if (authUser.email.startsWith('client.')) prefixRole = 'client';
      }

      // Final Role Resolution Priority:
      // 1. Admin Whitelist (Global Overrides)
      // 2. Database Profile Role (Legacy/Manual)
      // 3. Email Prefix (Isolated flow - current standard)
      // 4. Metadata Role (Fallback)
      // 5. Default: client
      const resolvedRole = adminRole || profileData?.role || prefixRole || authUser.user_metadata?.role || 'client';

      setUser(prev => ({
        ...prev,
        ...profileData,
        providerStatus: providerData?.status || null,
        role: resolvedRole
      }));
    } catch (error) {
      console.error("Profile fetch unexpected error:", error);
    }
  };

  /* 
     Unified Login for Clients and Providers
     - Clients use 'nickname'
     - Providers use 'username' (which we map to email)
  */
  const login = async (identifier, password, type = 'client') => {
    // Generate internal email based on type
    // type: 'client' | 'provider' | 'restaurant'
    const prefix = type; // Use the type directly as prefix for 100% isolation

    // Normalize identifier more aggressively
    const safeId = normalizeIdentifier(identifier);
    const generatedEmail = `${prefix}.${safeId}@koszeg.app`;

    // console.log(`[AuthDebug] Login Attempt:`);
    // console.log(`  Type: ${type}`);
    // console.log(`  Raw ID: "${identifier}"`);
    // console.log(`  Safe ID: "${safeId}"`);
    // console.log(`  Gen Email: "${generatedEmail}"`);
    // console.log(`  Password Len: ${password?.length}`);

    const supabase = await getSupabase();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: generatedEmail,
      password
    });

    if (error) {
      console.error("[AuthDebug] Login Error:", error);
      throw error;
    }
    // console.log("[AuthDebug] Login Success:", data.user?.id);
    return data;
  };

  const register = async (identifier, password, fullName, role) => {
    // role: 'client' | 'provider' | 'restaurant'
    const prefix = role;

    const safeId = normalizeIdentifier(identifier);
    const generatedEmail = `${prefix}.${safeId}@koszeg.app`;

    // console.log(`[AuthDebug] Register Attempt:`);
    // console.log(`  Role: ${role}`);
    // console.log(`  Raw ID: "${identifier}"`);
    // console.log(`  Safe ID: "${safeId}"`);
    // console.log(`  Gen Email: "${generatedEmail}"`);

    // Workaround: Database trigger might reject 'restaurant' role if ENUM is restrictive.
    // We send 'provider' as the metadata role to satisfy the trigger.
    // The calling code (FoodAuthPage) is responsible for manually updating the profile to 'restaurant' after registration.
    const metadataRole = role === 'restaurant' ? 'provider' : role;

    const supabase = await getSupabase();
    const { data, error } = await supabase.auth.signUp({
      email: generatedEmail,
      password,
      options: {
        data: {
          full_name: fullName,
          nickname: identifier, // Store original identifier
          role: metadataRole
        }
      }
    });

    if (error) {
      console.error("[AuthDebug] Register Error:", error);
      throw error;
    }
    return data;
  };

  const logout = async () => {
    const supabase = await getSupabase();
    await supabase.auth.signOut();
    setUser(null);
    setToken(null);
  };


  // Helper for role-based access
  const hasRole = (role) => {
    return (user?.role === role) || (user?.user_metadata?.role === role);
  };

  const hasPermission = (permission) => {
    if (!user) return false;
    const role = user.role || user.user_metadata?.role || 'client';

    // 1. Superadmin / Editor / Admin (Legacy) -> FULL ACCESS
    if (['superadmin', 'editor', 'admin', 'varos'].includes(role)) {
      return true;
    }

    // 2. Partner (Kulsos) -> RESTRICTED
    // "Csak új eseményt vehet fel"
    if (role === 'partner' || role === 'kulsos') {
      // Allow Creating Events
      if (permission === 'events:create') return true;
      // Allow viewing own events (implicit for editing flow, though they can't edit officially?)
      // User said "Only take new event", implying NO edit/delete?
      // Let's be strict: Create ONLY.
      // But they need to VIEW the list to see if it's there? Usually yes.
      // Let's allow 'view_all' for events so they can see the calendar? 
      // User said "Csak uj eseményt vehet fel".
      // Let's grant: 'events:create', 'events:view_all' (to see dashboard).
      // Deny: 'events:edit', 'events:delete'.
      if (permission === 'events:view_all') return true;

      return false;
    }

    // 3. Provider / Restaurant (Legacy Business Logic)
    if (role === 'provider' || role === 'partner' || role === 'var' || role === 'tourinform' || role === 'restaurant') {
      // Allow operations on their own content
      if (permission.endsWith('_own')) return true;
      // Allow creation
      if (permission.includes(':create')) return true;
      // Deny view_all (forces filter to own content only)
      if (permission.includes(':view_all')) return false;
      // Allow generic view if not view_all
      if (permission.split(':')[1] === 'view') return true;

      return false;
    }

    return false;
  };

  const value = {
    user,
    token,
    login,
    register,
    logout,
    hasRole,
    hasPermission,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};
