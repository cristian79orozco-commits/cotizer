// Adaptador de persistencia híbrida: localStorage + cifrado Electron safeStorage + sincronización completa Supabase REST

export const STORAGE_KEY = 'mechflow_cnc_crm_state_v1';

const SENSITIVE_WORKSHOP_FIELDS = [
  'geminiApiKey',
  'supabaseAnonKey',
  'waCloudToken',
  'waEvolutionApiKey',
];

function getSupabaseHeaders(anonKey, accessToken = null) {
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

function extractRatesJson(workshop) {
  return {
    turningRate: Number(workshop.turningRate) || 125000,
    milling3Rate: Number(workshop.milling3Rate) || 145000,
    milling5Rate: Number(workshop.milling5Rate) || 240000,
    edmRate: Number(workshop.edmRate) || 185000,
    convLatheRate: Number(workshop.convLatheRate) || 78000,
    convMillRate: Number(workshop.convMillRate) || 88000,
    drillingRate: Number(workshop.drillingRate) || 65000,
    grindingRate: Number(workshop.grindingRate) || 135000,
    shaperRate: Number(workshop.shaperRate) || 72000,
    weldingTigRate: Number(workshop.weldingTigRate) || 110000,
    weldingMigRate: Number(workshop.weldingMigRate) || 85000,
    weldingSmawRate: Number(workshop.weldingSmawRate) || 75000,
    plasmaCutRate: Number(workshop.plasmaCutRate) || 95000,
    heatTreatRate: Number(workshop.heatTreatRate) || 120000,
  };
}

export const DbAdapter = {
  load(scopeId = '') {
    try {
      const storageKey = scopeId ? `${STORAGE_KEY}_${scopeId}` : STORAGE_KEY;
      const raw = localStorage.getItem(storageKey);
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

  save(state, scopeId = '') {
    try {
      const storageKey = scopeId ? `${STORAGE_KEY}_${scopeId}` : STORAGE_KEY;
      const payload = state?.workshop
        ? { ...state, workshop: transformWorkshopSecrets(state.workshop, 'encrypt') }
        : state;
      localStorage.setItem(storageKey, JSON.stringify(payload));
      return true;
    } catch {
      return false;
    }
  },

  reset(scopeId = '') {
    try {
      const storageKey = scopeId ? `${STORAGE_KEY}_${scopeId}` : STORAGE_KEY;
      localStorage.removeItem(storageKey);
    } catch {
      // ignore
    }
  },

  /**
   * Sincroniza configuración del taller, clientes y cotizaciones hacia Supabase REST.
   */
  async syncToSupabase(workshop, { clients = [], quotes = [] }, session = null) {
    const base = String(workshop?.supabaseUrl || '').trim().replace(/\/+$/, '');
    const key = String(workshop?.supabaseAnonKey || '').trim();
    const accessToken = session?.access_token || null;
    const ownerId = session?.user?.id || null;

    if (!base || !key) {
      throw new Error('Configura Project URL y API Key de Supabase primero.');
    }

    const headers = {
      ...getSupabaseHeaders(key, accessToken),
      Prefer: 'resolution=merge-duplicates,return=minimal',
    };

    // 1. Guardar configuración completa del taller
    if (ownerId) {
      const workshopRow = {
        id: ownerId,
        owner_id: ownerId,
        name: workshop.name || 'Mi Taller CNC',
        tagline: workshop.tagline || '',
        nit: workshop.nit || '',
        city: workshop.city || '',
        regime: workshop.regime || '',
        phone: workshop.phone || '',
        email: workshop.email || '',
        address: workshop.address || '',
        logo_url: workshop.logoUrl || '',
        logo_preset: workshop.logoPreset || 'cpu',
        currency: workshop.currency || 'COP',
        tax_rate: Number(workshop.taxRate ?? 19),
        margin_percent: Number(workshop.marginPercent ?? 32),
        weekly_capacity_hours: Number(workshop.weeklyCapacityHours ?? 160),
        rates_json: extractRatesJson(workshop),
        config_json: {
          geminiModel: workshop.geminiModel || 'gemini-3.8-flash',
          whatsappMode: workshop.whatsappMode || 'simulator',
          waEvolutionUrl: workshop.waEvolutionUrl || '',
          waEvolutionInstance: workshop.waEvolutionInstance || '',
          waCloudPhoneId: workshop.waCloudPhoneId || '',
          waPollSeconds: Number(workshop.waPollSeconds) || 8,
        },
        updated_at: new Date().toISOString(),
      };
      const resW = await fetch(`${base}/rest/v1/workshop_settings?on_conflict=id`, {
        method: 'POST',
        headers,
        body: JSON.stringify([workshopRow]),
      });
      if (!resW.ok) {
        const err = await resW.text().catch(() => '');
        throw new Error(`Supabase workshop_settings HTTP ${resW.status}: ${err || 'verifica schema.sql'}`);
      }
    }

    // 2. Guardar clientes
    if (clients.length > 0) {
      const clientRows = clients.map((c) => ({
        id: c.id,
        ...(ownerId ? { owner_id: ownerId } : {}),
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

    // 3. Guardar cotizaciones
    if (quotes.length > 0) {
      const quoteRows = quotes.map((q) => ({
        id: q.id,
        ...(ownerId ? { owner_id: ownerId } : {}),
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
        status: q.status || 'Cotizada PDF',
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

  async deleteClientRemote(workshop, clientId, session = null) {
    const base = String(workshop?.supabaseUrl || '').trim().replace(/\/+$/, '');
    const key = String(workshop?.supabaseAnonKey || '').trim();
    if (!base || !key || !clientId) return;
    const res = await fetch(`${base}/rest/v1/clients?id=eq.${encodeURIComponent(clientId)}`, {
      method: 'DELETE',
      headers: getSupabaseHeaders(key, session?.access_token || null),
    });
    if (!res.ok) throw new Error(`Error eliminando cliente en nube (HTTP ${res.status})`);
  },

  async deleteQuoteRemote(workshop, quoteId, session = null) {
    const base = String(workshop?.supabaseUrl || '').trim().replace(/\/+$/, '');
    const key = String(workshop?.supabaseAnonKey || '').trim();
    if (!base || !key || !quoteId) return;
    const res = await fetch(`${base}/rest/v1/quotes?id=eq.${encodeURIComponent(quoteId)}`, {
      method: 'DELETE',
      headers: getSupabaseHeaders(key, session?.access_token || null),
    });
    if (!res.ok) throw new Error(`Error eliminando cotización en nube (HTTP ${res.status})`);
  },

  async saveWhatsAppMessageRemote(workshop, { clientId, phone, contactName, direction, text, attachment }, session = null) {
    const base = String(workshop?.supabaseUrl || '').trim().replace(/\/+$/, '');
    const key = String(workshop?.supabaseAnonKey || '').trim();
    const ownerId = session?.user?.id || null;
    if (!base || !key || !phone) return;
    const payload = {
      id: `wa-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ...(ownerId ? { owner_id: ownerId } : {}),
      client_id: clientId || null,
      phone,
      contact_name: contactName || '',
      direction,
      message_text: text || '',
      media_kind: attachment?.kind || null,
      media_name: attachment?.name || null,
      media_url: attachment?.dataUrl && attachment.dataUrl.length < 250000 ? attachment.dataUrl : null,
      blueprint_detected: Boolean(attachment),
    };
    await fetch(`${base}/rest/v1/whatsapp_messages`, {
      method: 'POST',
      headers: {
        ...getSupabaseHeaders(key, session?.access_token || null),
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(payload),
    }).catch(() => {});
  },

  /**
   * Descarga configuración del taller, clientes, cotizaciones y mensajes del usuario autenticado.
   */
  async pullFromSupabase(workshop, session = null) {
    const base = String(workshop?.supabaseUrl || '').trim().replace(/\/+$/, '');
    const key = String(workshop?.supabaseAnonKey || '').trim();
    const accessToken = session?.access_token || null;
    if (!base || !key) {
      throw new Error('Configura Project URL y API Key de Supabase primero.');
    }

    const headers = getSupabaseHeaders(key, accessToken);
    const [resW, resC, resQ] = await Promise.all([
      fetch(`${base}/rest/v1/workshop_settings?select=*&limit=1`, { headers }),
      fetch(`${base}/rest/v1/clients?select=*&order=updated_at.desc&limit=200`, { headers }),
      fetch(`${base}/rest/v1/quotes?select=*&order=created_at.desc&limit=200`, { headers }),
    ]);

    if (!resC.ok) throw new Error(`Supabase clients HTTP ${resC.status}`);
    if (!resQ.ok) throw new Error(`Supabase quotes HTTP ${resQ.status}`);

    const [rawWorkshop, rawClients, rawQuotes] = await Promise.all([
      resW.ok ? resW.json() : Promise.resolve([]),
      resC.json(),
      resQ.json(),
    ]);

    const wRow = Array.isArray(rawWorkshop) && rawWorkshop.length > 0 ? rawWorkshop[0] : null;
    const remoteWorkshopPatch = wRow
      ? {
          name: wRow.name || undefined,
          tagline: wRow.tagline ?? undefined,
          nit: wRow.nit ?? undefined,
          city: wRow.city ?? undefined,
          regime: wRow.regime ?? undefined,
          phone: wRow.phone ?? undefined,
          email: wRow.email ?? undefined,
          address: wRow.address ?? undefined,
          logoUrl: wRow.logo_url ?? undefined,
          logoPreset: wRow.logo_preset || undefined,
          currency: wRow.currency || undefined,
          taxRate: wRow.tax_rate != null ? Number(wRow.tax_rate) : undefined,
          marginPercent: wRow.margin_percent != null ? Number(wRow.margin_percent) : undefined,
          weeklyCapacityHours:
            wRow.weekly_capacity_hours != null ? Number(wRow.weekly_capacity_hours) : undefined,
          subscriptionStatus: wRow.subscription_status || 'pending_approval',
          subscriptionPlan: wRow.subscription_plan || 'standard',
          subscriptionUntil: wRow.subscription_until || null,
          ...(wRow.rates_json && typeof wRow.rates_json === 'object' ? wRow.rates_json : {}),
          ...(wRow.config_json && typeof wRow.config_json === 'object' ? wRow.config_json : {}),
        }
      : null;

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
      status: q.status || 'Cotizada PDF',
      date: q.created_at ? new Date(q.created_at).toISOString().slice(0, 10) : '',
      draftSnapshot: q.draft_json || null,
    }));

    return { workshopPatch: remoteWorkshopPatch, clients, quotes };
  },
};
