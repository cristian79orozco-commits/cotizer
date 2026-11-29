// Servicio de Autenticación Multi-Taller con Supabase Auth REST (Capa 4)

const SESSION_KEY = 'mechflow_auth_session_v1';

function cleanUrl(url) {
  return String(url || '').trim().replace(/\/+$/, '');
}

function authHeaders(anonKey, accessToken = null) {
  const key = String(anonKey || '').trim();
  const headers = {
    'Content-Type': 'application/json',
    apikey: key,
  };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  } else if (key.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${key}`;
  }
  return headers;
}

export const AuthService = {
  loadSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed?.access_token || !parsed?.user?.id) return null;
      return parsed;
    } catch {
      return null;
    }
  },

  saveSession(session) {
    try {
      if (!session) {
        localStorage.removeItem(SESSION_KEY);
        return;
      }
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } catch {
      // ignore
    }
  },

  clearSession() {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
  },

  async signIn(supabaseUrl, anonKey, email, password) {
    const base = cleanUrl(supabaseUrl);
    if (!base || !anonKey) throw new Error('Falta configurar URL o API Key de Supabase.');
    const res = await fetch(`${base}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: authHeaders(anonKey),
      body: JSON.stringify({
        email: String(email || '').trim().toLowerCase(),
        password: String(password || ''),
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.error_description || data?.msg || data?.message || 'Credenciales inválidas.');
    }
    const session = {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: Date.now() + (Number(data.expires_in) || 3600) * 1000,
      user: {
        id: data.user?.id,
        email: data.user?.email,
        workshopName: data.user?.user_metadata?.workshop_name || '',
      },
    };
    this.saveSession(session);
    return session;
  },

  async signUp(supabaseUrl, anonKey, email, password, workshopName) {
    const base = cleanUrl(supabaseUrl);
    if (!base || !anonKey) throw new Error('Falta configurar URL o API Key de Supabase.');
    const res = await fetch(`${base}/auth/v1/signup`, {
      method: 'POST',
      headers: authHeaders(anonKey),
      body: JSON.stringify({
        email: String(email || '').trim().toLowerCase(),
        password: String(password || ''),
        data: {
          workshop_name: String(workshopName || '').trim() || 'Mi Taller CNC',
        },
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.error_description || data?.msg || data?.message || 'No se pudo crear la cuenta.');
    }

    // Si Supabase tiene confirmación por correo desactivada, devuelve access_token inmediato
    if (data.access_token && data.user?.id) {
      const session = {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        expires_at: Date.now() + (Number(data.expires_in) || 3600) * 1000,
        user: {
          id: data.user.id,
          email: data.user.email,
          workshopName: data.user?.user_metadata?.workshop_name || workshopName,
        },
      };
      this.saveSession(session);
      return { session, needsEmailConfirmation: false };
    }

    return { session: null, needsEmailConfirmation: true };
  },

  async refreshSession(supabaseUrl, anonKey, refreshToken) {
    const base = cleanUrl(supabaseUrl);
    if (!base || !anonKey || !refreshToken) return null;
    const res = await fetch(`${base}/auth/v1/token?grant_type=refresh_token`, {
      method: 'POST',
      headers: authHeaders(anonKey),
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
    if (!res.ok) {
      this.clearSession();
      return null;
    }
    const data = await res.json().catch(() => null);
    if (!data?.access_token) return null;
    const session = {
      access_token: data.access_token,
      refresh_token: data.refresh_token || refreshToken,
      expires_at: Date.now() + (Number(data.expires_in) || 3600) * 1000,
      user: {
        id: data.user?.id,
        email: data.user?.email,
        workshopName: data.user?.user_metadata?.workshop_name || '',
      },
    };
    this.saveSession(session);
    return session;
  },

  async signOut(supabaseUrl, anonKey, accessToken) {
    try {
      const base = cleanUrl(supabaseUrl);
      if (base && anonKey && accessToken) {
        await fetch(`${base}/auth/v1/logout`, {
          method: 'POST',
          headers: authHeaders(anonKey, accessToken),
        });
      }
    } catch {
      // ignore
    } finally {
      this.clearSession();
    }
  },
};
