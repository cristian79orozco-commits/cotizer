# Sincronización en Tiempo Real y Sinergia Multi-Panel (MechFlow CNC CRM)

Esta guía define cómo mantener sincronizados en vivo el **Dashboard**, **Cotizador IA & PDF**, **Clientes**, **Pipeline Kanban** y la **Bandeja de WhatsApp**, tanto en modo local (`DbAdapter`) como al conectar **Supabase Realtime**.

---

## 1. Mapa de Sinergia Multi-Panel Actual

1. **Cotizador IA → CRM + Pipeline + Dashboard:**
   - Al guardar una cotización (`handleSaveQuote`), se inserta en `quotes` y se actualiza el cliente vinculado (`estimatedValue`, `lastPart`, `stage: 'cotizado'`).
   - Esto mueve automáticamente la tarjeta en el **Kanban** y actualiza los KPIs de **Dashboard**.
2. **Bandeja WhatsApp → Cotizador IA:**
   - Al pulsar **Analizar Plano con IA** en un mensaje de `whatsappInbox` (`importWhatsAppLeadToQuoter`), se marca como leído, se vincula el cliente en `quoteDraft` y se carga el plano para cálculo inmediato.
3. **Configuración (Logo y Tarifas) → Sidebar + Cotizador + PDF:**
   - Cualquier cambio en `workshop` (`logoUrl`, `logoPreset`, `turningRate`, `milling3Rate`, `marginPercent`, `taxRate`, `currency`) actualiza el Sidebar, recalcula `quoteCalc` y actualiza el encabezado de `#printable-quote-pdf`.

---

## 2. Esquema SQL Base y Canales Supabase Realtime

Las tablas definidas en `SUPABASE_SQL_SCHEMA` dentro de `src/App.jsx` son:
- `workshops` (identidad, logo, tarifas JSONB, moneda e IVA)
- `clients` (leads, estado CRM, etapa Kanban, valor estimado)
- `quotes` (folio, dimensiones JSONB, procesos, horas CNC, kg de material, total, plano)

Cuando se active la sincronización cloud (`workshop.cloudConnected`), suscribir canales sobre `clients`, `quotes` y `workshops`:

```typescript
export function setupCrmRealtimeSubscription(supabase, handlers) {
  const channel = supabase
    .channel('mechflow-crm-realtime')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'clients' }, (payload) => {
      handlers.onClientChange(payload);
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'quotes' }, (payload) => {
      handlers.onQuoteChange(payload);
    })
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
```

---

## 3. Reconciliación Optimista y Soporte Offline PWA

Dado que la app es instalable como **PWA** (`public/sw.js` y `public/manifest.webmanifest`):
1. **Paso 1 (Inmediato < 16ms):** Actualizar el estado en memoria y guardar respaldo en `DbAdapter.save(...)`.
2. **Paso 2 (Remoto):** Si `workshop.cloudConnected` está activo, ejecutar `upsert`/`update` en Supabase en segundo plano.
3. **Paso 3 (Rollback / Cola Offline):** Si no hay red o falla la BD, conservar el estado local o revertir según criticidad y notificar con `notify(..., 'error')` sin congelar el cotizador del taller.

