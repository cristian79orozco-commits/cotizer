# Guía Detallada: Arquitectura Desacoplada en 4 Capas (MechFlow CNC CRM)

El propósito de esta arquitectura en **Cotizador Taller Mecanizado** es permitir evolucionar la interfaz SaaS (Stripe/Linear), calibrar fórmulas de maquinado o migrar de `localStorage` (`DbAdapter`) a **Supabase/PostgreSQL** sin romper la sinergia entre Dashboard, Cotizador IA, Clientes, Pipeline Kanban y Generador PDF.

---

## Capa 1: Capa Visual / Presentacional (Dumb UI)
- **Rol:** Renderizar JSX con Tailwind CSS v3 (`bg-slate-50`, `bg-white`, `border-slate-200`, `indigo-600`), gráficos `Recharts`, modales y la plantilla `#printable-quote-pdf`.
- **Regla Estricta:** NO conoce `localStorage` ni `supabase.from(...)`, ni ejecuta cálculos de volumen/densidad/maquinabilidad dentro del JSX. Solo recibe props listas y callbacks.
- **Componentes actuales equivalentes en `src/App.jsx`:**
  - `WorkshopBrandBadge`, `KpiCard`, `CustomRevenueTooltip`, `CustomPieTooltip`
  - Vistas de pestaña (`dashboard`, `quoter`, `clients`, `pipeline`, `settings`) y modales (`clientModal`, `waModal`, `pdfModal`).

---

## Capa 2: Capa Controladora y Motor de Ingeniería
- **Rol:** Orquestar eventos de usuario, estados efímeros de UI (`clientSearch`, `clientStatusFilter`, `draggedClientId`, `isAiScanning`, `pdfModalOpen`) y cálculos derivados memoizados.
- **Motor puro existente:** `calculateMachiningQuote(quoteDraft, workshop)` en `src/App.jsx`:
  - Recibe geometría (`shape`, `diameter`, `length`, `width`, `height`, `innerDiameter`), `materialId`, `toleranceId`, `quantity`, `removalPercent`, `holesCount`, `methods` y tarifas de `workshop`.
  - Devuelve `rawStockLabel`, `totalMaterialKg`, `scrapPercent`, `operationsBreakdown`, `totalMachiningHours`, `subtotal`, `taxAmount`, `totalWithTax`, `estimatedDays`.
- **Regla Estricta:** Si se extrae a `src/utils/machiningCalc.js` o a hooks (`useQuoterController.js`), conservar exactamente las mismas propiedades de retorno para no romper el Cotizador ni la plantilla PDF.

---

## Capa 3: Capa de Estado Reactivo Centralizado
- **Rol:** Única fuente de la verdad compartida entre todos los módulos:
  - `workshop`: branding/logo editable, tarifas hora-máquina, moneda, margen e IVA.
  - `clients`: leads, estado (`Activo`, `En negociación`, `Perdido`) y etapa Kanban (`nuevo`, `analisis_ia`, `cotizado`, `negociacion`, `ganado`, `perdido`).
  - `quotes`: historial de cotizaciones generadas con folio `COT-2026-XXX`.
  - `whatsappInbox`: planos y mensajes entrantes listos para convertir en cotización.
- **Garantía:** Al ejecutar `handleSaveQuote`, `moveClientStage` o actualizar `workshop`, todos los paneles dependientes (`Dashboard`, `Clientes`, `Kanban`, `PDF`) reflejan el cambio al instante.

---

## Capa 4: Capa de Servicios y Persistencia (`DbAdapter` -> Supabase)
- **Estado actual:** `DbAdapter` persiste automáticamente bajo `STORAGE_KEY = 'mechflow_cnc_crm_state_v1'` y soporta exportación/importación JSON.
- **Evolución prevista:** Conectar el esquema `SUPABASE_SQL_SCHEMA` (`workshops`, `clients`, `quotes`) manteniendo `Promise<{ data, error }>` normalizado y fallback optimista para modo offline/PWA (`/sw.js`).

