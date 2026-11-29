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
  SUPERADMIN_EMAIL: 'coprog@gmail.com',

  isSuperadmin(email) {
    return String(email || '').trim().toLowerCase() === this.SUPERADMIN_EMAIL.toLowerCase();
  },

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
      const rawMsg = data?.error_description || data?.msg || data?.message || '';
      if (/email not confirmed/i.test(rawMsg)) {
        const err = new Error('Tu correo aún no ha sido confirmado en Supabase.');
        err.code = 'email_not_confirmed';
        throw err;
      }
      if (/invalid login credentials/i.test(rawMsg)) {
        throw new Error('Credenciales inválidas. Verifica tu correo y contraseña.');
      }
      throw new Error(rawMsg || 'Credenciales inválidas.');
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
      const rawMsg = data?.error_description || data?.msg || data?.message || '';
      if (/user already registered/i.test(rawMsg)) {
        throw new Error('Este correo ya está registrado en Supabase. Puedes iniciar sesión directamente.');
      }
      throw new Error(rawMsg || 'No se pudo crear la cuenta.');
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

  async resendConfirmation(supabaseUrl, anonKey, email) {
    const base = cleanUrl(supabaseUrl);
    if (!base || !anonKey) throw new Error('Falta configurar URL o API Key de Supabase.');
    const normalizedEmail = String(email || '').trim().toLowerCase();
    if (!normalizedEmail) throw new Error('Ingresa el correo para reenviar la confirmación.');
    const res = await fetch(`${base}/auth/v1/resend`, {
      method: 'POST',
      headers: authHeaders(anonKey),
      body: JSON.stringify({
        type: 'signup',
        email: normalizedEmail,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const rawMsg = data?.error_description || data?.msg || data?.message || '';
      if (/rate limit/i.test(rawMsg)) {
        throw new Error('Límite de correos por hora de Supabase alcanzado. Confirma el usuario directamente en el Dashboard de Supabase.');
      }
      throw new Error(rawMsg || 'No se pudo reenviar el correo de confirmación.');
    }
    return true;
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

  async ensureWorkshopRegistered(supabaseUrl, anonKey, accessToken, userId, email, workshopName) {
    const base = cleanUrl(supabaseUrl);
    if (!base || !anonKey || !accessToken || !userId) return;
    const isSuper = this.isSuperadmin(email);
    const row = {
      id: userId,
      owner_id: userId,
      name: String(workshopName || '').trim() || 'Mi Taller CNC',
      email: email || '',
      subscription_status: isSuper ? 'active' : 'pending_approval',
      subscription_plan: isSuper ? 'superadmin' : 'standard',
      subscription_until: isSuper ? new Date(Date.now() + 10 * 365 * 86400000).toISOString() : null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    await fetch(`${base}/rest/v1/workshop_settings?on_conflict=id`, {
      method: 'POST',
      headers: {
        ...authHeaders(anonKey, accessToken),
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify([row]),
    }).catch(() => {});
  },

  async getWorkshopSubscription(supabaseUrl, anonKey, accessToken, userId, userEmail = '') {
    const base = cleanUrl(supabaseUrl);
    if (!base || !anonKey || !accessToken) return { status: 'active', isSuperadmin: false };
    
    const isSuper = this.isSuperadmin(userEmail);
    if (isSuper) {
      return {
        status: 'active',
        plan: 'superadmin',
        validUntil: null,
        isSuperadmin: true,
      };
    }

    try {
      const res = await fetch(
        `${base}/rest/v1/workshop_settings?owner_id=eq.${encodeURIComponent(userId)}&select=id,name,subscription_status,subscription_plan,subscription_until,created_at&limit=1`,
        { headers: authHeaders(anonKey, accessToken) }
      );
      if (!res.ok) {
        return { status: 'pending_approval', plan: 'standard', isSuperadmin: false };
      }
      const data = await res.json().catch(() => []);
      if (Array.isArray(data) && data.length > 0) {
        const row = data[0];
        return {
          workshopId: row.id,
          workshopName: row.name,
          status: row.subscription_status || 'pending_approval',
          plan: row.subscription_plan || 'standard',
          validUntil: row.subscription_until,
          createdAt: row.created_at,
          isSuperadmin: false,
        };
      }
      return {
        status: 'pending_approval',
        plan: 'standard',
        validUntil: null,
        isSuperadmin: false,
      };
    } catch {
      return { status: 'pending_approval', plan: 'standard', isSuperadmin: false };
    }
  },

  async listAllWorkshops(supabaseUrl, anonKey, accessToken) {
    const base = cleanUrl(supabaseUrl);
    if (!base || !anonKey || !accessToken) return [];
    const res = await fetch(
      `${base}/rest/v1/workshop_settings?select=id,owner_id,name,email,phone,city,nit,subscription_status,subscription_plan,subscription_until,created_at&order=created_at.desc`,
      { headers: authHeaders(anonKey, accessToken) }
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}: No se pudieron cargar los talleres.`);
    return res.json();
  },

  async updateSubscription(supabaseUrl, anonKey, accessToken, workshopId, { status, plan, validUntil }) {
    const base = cleanUrl(supabaseUrl);
    if (!base || !anonKey || !accessToken || !workshopId) throw new Error('Parámetros incompletos.');
    const patch = {
      subscription_status: status,
      ...(plan ? { subscription_plan: plan } : {}),
      ...(validUntil !== undefined ? { subscription_until: validUntil } : {}),
      updated_at: new Date().toISOString(),
    };
    const res = await fetch(`${base}/rest/v1/workshop_settings?id=eq.${encodeURIComponent(workshopId)}`, {
      method: 'PATCH',
      headers: {
        ...authHeaders(anonKey, accessToken),
        Prefer: 'return=representation',
      },
      body: JSON.stringify(patch),
    });
    if (!res.ok) {
      const err = await res.text().catch(() => '');
      throw new Error(`Error al actualizar estado (HTTP ${res.status}): ${err}`);
    }
    return res.json();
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
