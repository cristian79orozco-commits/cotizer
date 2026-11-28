// Adaptador de persistencia híbrida: localStorage + cifrado Electron safeStorage + sincronización Supabase REST

export const STORAGE_KEY = 'mechflow_cnc_crm_state_v1';

function getSupabaseHeaders(anonKey) {
  const key = String(anonKey || '').trim();
  return {
    'Content-Type': 'application/json',
    apikey: key,
    ...(key.startsWith('eyJ') ? { Authorization: `Bearer ${key}` } : {}),
  };
}

const SENSITIVE_WORKSHOP_FIELDS = [
  'geminiApiKey',
  'supabaseAnonKey',
  'waCloudToken',
  'waEvolutionApiKey',
];

function transformWorkshopSecrets(workshop, mode) {
  if (!workshop || typeof window === 'undefined' || !window.mechflowDesktop) return workshop;
  const fn =
    mode === 'encrypt'
      ? window.mechflowDesktop.encryptSecret
      : window.mechflowDesktop.decryptSecret;
  if (typeof fn !== 'function') return workshop;
  const next = { ...workshop };
  SENSITIVE_WORKSHOP_FIELDS.forEach((field) => {
    if (next[field]) {
      try {
        next[field] = fn(String(next[field]));
      } catch {
        // mantener valor si no aplica
      }
    }
  });
  return next;
}

export const DbAdapter = {
  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed?.workshop) {
        parsed.workshop = transformWorkshopSecrets(parsed.workshop, 'decrypt');
      }
      return parsed;
    } catch {
      return null;
    }
  },

  save(state) {
    try {
      const payload = state?.workshop
        ? { ...state, workshop: transformWorkshopSecrets(state.workshop, 'encrypt') }
        : state;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      return true;
    } catch {
      return false;
    }
  },

  reset() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  },

  /**
   * Sincroniza clientes y cotizaciones hacia Supabase REST (upsert por id).
   */
  async syncToSupabase(workshop, { clients = [], quotes = [] }) {
    const base = String(workshop?.supabaseUrl || '').trim().replace(/\/+$/, '');
    const key = String(workshop?.supabaseAnonKey || '').trim();
    if (!base || !key) {
      throw new Error('Configura Project URL y Anon/Publishable Key de Supabase primero.');
    }

    const headers = {
      ...getSupabaseHeaders(key),
      Prefer: 'resolution=merge-duplicates,return=minimal',
    };

    if (clients.length > 0) {
      const clientRows = clients.map((c) => ({
        id: c.id,
        name: c.name,
        company: c.company,
        city: c.city || 'Bogotá D.C.',
        phone: c.phone || '',
        email: c.email || '',
        source: c.source || 'WhatsApp Directo',
        status: c.status || 'Activo',
        stage: c.stage || 'nuevo',
        estimated_value: Number(c.estimatedValue) || 0,
        last_part: c.lastPart || '',
        updated_at: new Date().toISOString(),
      }));
      const resC = await fetch(`${base}/rest/v1/clients?on_conflict=id`, {
        method: 'POST',
        headers,
        body: JSON.stringify(clientRows),
      });
      if (!resC.ok) {
        const err = await resC.text().catch(() => '');
        throw new Error(`Supabase clients HTTP ${resC.status}: ${err || 'verifica schema.sql'}`);
      }
    }

    if (quotes.length > 0) {
      const quoteRows = quotes.map((q) => ({
        id: q.id,
        folio: q.folio,
        client_id: clients.some((c) => c.id === q.clientId) ? q.clientId : null,
        company: q.company || '',
        part_name: q.partName,
        material_id: q.materialId || '',
        material_name: q.materialName || '',
        quantity: Number(q.quantity) || 1,
        total_machining_hours: Number(q.totalMachiningHours) || 0,
        subtotal: Number(q.subtotal) || 0,
        total_amount: Number(q.totalAmount) || 0,
        status: q.status || 'Enviada',
        draft_json: q.draftSnapshot || {},
      }));
      const resQ = await fetch(`${base}/rest/v1/quotes?on_conflict=id`, {
        method: 'POST',
        headers,
        body: JSON.stringify(quoteRows),
      });
      if (!resQ.ok) {
        const err = await resQ.text().catch(() => '');
        throw new Error(`Supabase quotes HTTP ${resQ.status}: ${err || 'verifica schema.sql'}`);
      }
    }

    return { syncedClients: clients.length, syncedQuotes: quotes.length };
  },

  /**
   * Descarga clientes y cotizaciones almacenados en Supabase REST.
   */
  async pullFromSupabase(workshop) {
    const base = String(workshop?.supabaseUrl || '').trim().replace(/\/+$/, '');
    const key = String(workshop?.supabaseAnonKey || '').trim();
    if (!base || !key) {
      throw new Error('Configura Project URL y Anon/Publishable Key de Supabase primero.');
    }

    const headers = getSupabaseHeaders(key);
    const [resC, resQ] = await Promise.all([
      fetch(`${base}/rest/v1/clients?select=*&order=updated_at.desc&limit=200`, { headers }),
      fetch(`${base}/rest/v1/quotes?select=*&order=created_at.desc&limit=200`, { headers }),
    ]);

    if (!resC.ok) throw new Error(`Supabase clients HTTP ${resC.status}`);
    if (!resQ.ok) throw new Error(`Supabase quotes HTTP ${resQ.status}`);

    const [rawClients, rawQuotes] = await Promise.all([resC.json(), resQ.json()]);

    const clients = (Array.isArray(rawClients) ? rawClients : []).map((c) => ({
      id: c.id,
      name: c.name,
      company: c.company,
      city: c.city || 'Bogotá D.C.',
      phone: c.phone || '',
      email: c.email || '',
      source: c.source || 'WhatsApp Directo',
      status: c.status || 'Activo',
      stage: c.stage || 'nuevo',
      estimatedValue: Number(c.estimated_value) || 0,
      lastPart: c.last_part || '',
      updatedAt: c.updated_at ? new Date(c.updated_at).toLocaleDateString('es-CO') : 'Cloud',
    }));

    const quotes = (Array.isArray(rawQuotes) ? rawQuotes : []).map((q) => ({
      id: q.id,
      folio: q.folio,
      clientId: q.client_id || '',
      company: q.company || '',
      partName: q.part_name,
      materialId: q.material_id || '',
      materialName: q.material_name || '',
      quantity: Number(q.quantity) || 1,
      totalMachiningHours: Number(q.total_machining_hours) || 0,
      subtotal: Number(q.subtotal) || 0,
      totalAmount: Number(q.total_amount) || 0,
      status: q.status || 'Enviada',
      date: q.created_at ? new Date(q.created_at).toLocaleDateString('es-CO') : 'Cloud',
      draftSnapshot: q.draft_json || null,
    }));

    return { clients, quotes };
  },
};
