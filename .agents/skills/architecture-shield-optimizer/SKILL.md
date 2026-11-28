---
name: architecture-shield-optimizer
description: >-
  Especialista en arquitectura modular desacoplada, blindaje de lógica funcional existente,
  centralización multi-panel y optimización de rendimiento a alta velocidad (60 FPS) adaptado al
  CRM y Cotizador CNC (MechFlow CRM). Usa esta skill obligatoriamente antes y durante cualquier
  refactorización, modificación, extracción modular o integración con Supabase/WhatsApp/IA en
  este proyecto React + Tailwind + Recharts + Lucide + PWA.
---

# Skill: Architecture Shield & Performance Optimizer (MechFlow CNC CRM)

Esta skill define el **estándar arquitectónico maestro, protocolo de no-regresión y motor de optimización de rendimiento** adaptado específicamente al proyecto **Cotizador Taller Mecanizado & CRM** (`src/App.jsx`).

Su objetivo es blindar toda la lógica funcional ya operativa (motor de ingeniería `calculateMachiningQuote`, persistencia `DbAdapter`, impresión PDF `#printable-quote-pdf`, integración WhatsApp, Kanban, tabla CRM y Dashboard Recharts) mientras permite evolucionar de un prototipo single-file hacia módulos separados y sincronización en tiempo real con Supabase/PostgreSQL sin regresiones.

---

## 1. Inventario Base del Proyecto Actual (Antes de Tocar Código)

Todo cambio debe respetar la estructura y contratos ya creados en el workspace:

- **Archivo principal actual:** `src/App.jsx` (prototipo funcional completo).
- **Estilos e Impresión PDF:** `src/index.css` (reglas `@media print` que aíslan `#printable-quote-pdf` y ocultan `.no-print`).
- **PWA / Multi-dispositivo:** `src/main.jsx` (registro de `/sw.js`), `public/manifest.webmanifest`, `public/sw.js`, `public/icon.svg`.
- **Contratos y catálogos clave en `src/App.jsx`:**
  - `STORAGE_KEY` (`mechflow_cnc_crm_state_v1`) y `DbAdapter` (`load`, `save`, `reset`).
  - Catálogos de ingeniería: `MATERIALS_CATALOG`, `MACHINING_METHODS`, `TOLERANCE_LEVELS`, `PIPELINE_STAGES`, `SAMPLE_BLUEPRINTS`, `CLIENT_STATUS_STYLES`.
  - Motor de cálculo puro: `calculateMachiningQuote(input, workshop)`.
  - Estado centralizado actual en `App`: `workshop`, `clients`, `quotes`, `whatsappInbox`, `quoteDraft`, `quoteCalc` (`useMemo`), `dashboardMetrics` (`useMemo`), `filteredClients` (`useMemo`).
  - Vistas/paneles acoplados en sinergia: `dashboard`, `quoter`, `clients`, `pipeline`, `settings` + modales `clientModalOpen`, `waModalClient`, `pdfModalOpen`.
  - Esquema SQL objetivo: `SUPABASE_SQL_SCHEMA` (`workshops`, `clients`, `quotes`).

---

## 2. Los 5 Mandamientos de Blindaje (Zero-Breakage)

> [!IMPORTANT]
> **REGLA SUPREMA:** Trabajar SIEMPRE sobre lo que ya funciona. Jamás eliminar, renombrar ni romper las fórmulas de `calculateMachiningQuote`, las llaves de `workshop` usadas en tarifas (`turningRate`, `milling3Rate`, `milling5Rate`, `drillingRate`, `grindingRate`, `edmRate`), la persistencia de `DbAdapter` ni los IDs `#printable-quote-pdf` / `.no-print`.

1. **Inspección Previa Obligatoria:** Antes de editar, mapear en `src/App.jsx` (o en `src/types/`, `src/store/`, `src/services/` si ya fue modularizado):
   - La forma exacta de `workshop`, `clients`, `quotes`, `whatsappInbox` y `quoteDraft`.
   - Los selectores o `useMemo` derivados (`quoteCalc`, `dashboardMetrics`, `filteredClients`).
   - Los callbacks que disparan sinergia entre módulos (`handleSaveQuote`, `openQuoterForClient`, `importWhatsAppLeadToQuoter`, `moveClientStage`).
2. **Inmutabilidad de Contratos de Datos:**
   - No alterar los nombres de propiedades guardadas en `localStorage` (`mechflow_cnc_crm_state_v1`) ni romper la compatibilidad con respaldos JSON exportados (`{ workshop, clients, quotes, whatsappInbox }`).
   - Mantener las firmas de `calculateMachiningQuote(input, workshop)` y los `id` de materiales/procesos (`al6061`, `ss304`, `a4140`, `turning`, `milling3`, `milling5`, `drilling`, `grinding`, `edm`).
3. **Desacoplamiento Estricto:**
   - Ningún componente visual (tarjetas KPI, filas de tabla CRM, tarjetas Kanban, visor PDF, gráficos Recharts) debe contener consultas directas a Supabase (`supabase.from(...)`) ni lógica directa de `localStorage`.
   - Toda operación de cálculo de stock/viruta/tiempos CNC permanece en funciones puras (`calculateMachiningQuote`), nunca dentro del JSX.
4. **Adición Incremental (y Migración Segura desde Single-File):**
   - Si el usuario pide mantener todo en un solo archivo (`src/App.jsx`), conservar las 4 capas organizadas por secciones dentro del mismo archivo.
   - Si se solicita modularizar a múltiples archivos (`src/services/`, `src/store/`, `src/hooks/`, `src/components/`), extraer capa por capa manteniendo exactamente los mismos contratos de datos y verificando `npm run build` tras cada paso.
5. **Verificación de No-Regresión:** Antes de concluir cualquier tarea, comprobar:
   - `npm run build` compila sin errores ni advertencias de imports rotos.
   - Flujos intactos: cambio de logo en Configuración → se refleja en Sidebar y PDF; guardar cotización → actualiza `quotes`, `clients`, Pipeline y Dashboard; mover tarjeta en Kanban → actualiza estado y métricas; impresión PDF → mantiene `#printable-quote-pdf`.

---

## 3. Arquitectura Desacoplada en 4 Capas (Adaptada a MechFlow CRM)

```
┌─────────────────────────────────────────────────────────────┐
│ 1. CAPA VISUAL / PRESENTACIONAL (Dumb UI · Stripe/Linear)    │
│    - WorkshopBrandBadge, KpiCard, Gráficos Recharts,         │
│      Tabla Clientes, Tarjetas Kanban, Visor #printable-quote │
│    - Paleta: bg-slate-50, bg-white, border-slate-200, indigo │
│    - Solo recibe props + callbacks; cero lógica de BD        │
└──────────────────────────────┬──────────────────────────────┘
                               │ consume props / callbacks
┌──────────────────────────────▼──────────────────────────────┐
│ 2. CAPA CONTROLADORA Y MOTOR DE INGENIERÍA (Hooks / Calc)    │
│    - calculateMachiningQuote(quoteDraft, workshop)           │
│    - Hooks controladores (useQuoterController,               │
│      useClientsController, usePipelineController)            │
│    - Estados locales efímeros (búsqueda, drag, modales, IA)  │
└──────────────────────────────┬──────────────────────────────┘
                               │ despacha acciones / lee estado
┌──────────────────────────────▼──────────────────────────────┐
│ 3. CAPA DE ESTADO REACTIVO CENTRALIZADO (App / Zustand)      │
│    - Única fuente de verdad: workshop, clients, quotes,      │
│      whatsappInbox                                           │
│    - Sinergia multi-panel (< 16ms optimista)                 │
└──────────────────────────────┬──────────────────────────────┘
                               │ persiste y sincroniza
┌──────────────────────────────▼──────────────────────────────┐
│ 4. CAPA DE SERVICIOS Y PERSISTENCIA (DbAdapter / Supabase)   │
│    - Hoy: DbAdapter (localStorage + JSON Export/Import)      │
│    - Futuro: Supabase SDK (tablas workshops, clients, quotes)│
│      + Webhooks de WhatsApp Business + Visión IA real        │
└─────────────────────────────────────────────────────────────┘
```

---

## 4. Centralización y Sinergia Multi-Panel del Taller CNC

Cuando ocurre una acción en cualquier panel de MechFlow CRM, **todos los módulos dependientes deben actualizarse instantáneamente sin recargar**:

- **Guardar una Cotización (`handleSaveQuote`):**
  1. Inserta la cotización en `quotes` con su folio `COT-2026-XXX`.
  2. Actualiza en `clients` el `estimatedValue`, `lastPart` y avanza `stage` a `cotizado` si venía de `nuevo` o `analisis_ia`.
  3. El **Pipeline Kanban** mueve automáticamente la tarjeta del cliente a `Cotización PDF`.
  4. El **Dashboard** recalcula `dashboardMetrics` (tickets, conversión e ingresos).
- **Importar Plano desde Bandeja WhatsApp (`importWhatsAppLeadToQuoter`):**
  1. Marca el mensaje como leído (`unread: false`) en `whatsappInbox`.
  2. Vincula el `clientId` en `quoteDraft`, cambia a la pestaña `quoter` y dispara `runAiBlueprintAnalysis`.
- **Editar Logo o Tarifas en Configuración (`setWorkshop`):**
  1. Actualiza en vivo `WorkshopBrandBadge` en el Sidebar.
  2. Actualiza el encabezado corporativo de `#printable-quote-pdf`.
  3. Recalcula instantáneamente `quoteCalc` (costos hora-máquina, margen `%`, IVA `%` y moneda).

---

## 5. Rendimiento Extremo a 60 FPS en el CRM y Cotizador

1. **Memoización de Cálculos Intensivos:**
   - `calculateMachiningQuote(quoteDraft, workshop)` y `dashboardMetrics` deben permanecer envueltos en `useMemo` para no recalcular geometrías ni series Recharts cuando solo cambia el estado de un modal o el sidebar.
   - `filteredClients` debe permanecer memoizado y usar búsqueda con debounce (`250ms`) si el catálogo crece por encima de 100 clientes.
2. **Aislamiento de Animación e Impresión:**
   - Mantener las clases `.no-print` y `#printable-quote-pdf` en `src/index.css` intactas para que `window.print()` genere PDFs vectoriales limpios sin renderizar sidebar ni headers.
   - Usar utilidades válidas de **Tailwind CSS v3** (`backdrop-blur-sm`, `shadow-sm`, `h-[18px] w-[18px]`), evitando clases exclusivas de Tailwind v4 (`shadow-xs`, `backdrop-blur-xs`, `h-4.5`).
3. **Keys Estables:**
   - Usar siempre `client.id`, `quote.id`, `stage.id`, `op.id` como `key` en listas, Kanban, tablas y desgloses; nunca índices de arreglo.
4. **Selectores Atómicos al Escalar a Zustand:**
   - Cuando se migre el estado de `App` a Zustand, consumir cada slice con selectores individuales (`useCrmStore(s => s.clients)`), nunca desestructurando todo el store raíz.

---

## 6. Runbook de Modificación Segura (Paso a Paso)

### Fase 1: Diagnóstico
1. Leer las secciones afectadas de `src/App.jsx` y `src/index.css` (`read_file` por rangos).
2. Identificar si el cambio toca **Capa 1 (UI)**, **Capa 2 (Cálculo IA/CNC o Controlador)**, **Capa 3 (Estado)** o **Capa 4 (`DbAdapter` / Supabase)**.
3. Verificar que no se rompan los nombres de propiedades persistidas en `mechflow_cnc_crm_state_v1`.

### Fase 2: Desacoplamiento (Si se añaden features complejas o integración real)
1. Si se conecta **API de Visión IA real** (OpenAI/Gemini Vision) o **WhatsApp Cloud API**, encapsular la llamada HTTP en Capa 4 (servicio dedicado) devolviendo el mismo contrato de `quoteDraft` (`shape`, `diameter`, `length`, `width`, `height`, `materialId`, `toleranceId`, `methods`, `aiNotes`).
2. Si se conecta **Supabase**, implementar el mismo contrato de `DbAdapter` (`load`, `save`, suscripción Realtime) manteniendo fallback optimista en `localStorage`.

### Fase 3: Implementación Visual y Funcional
1. Mantener el lenguaje visual Stripe/Linear (`bg-slate-50`, tarjetas `bg-white border-slate-200 rounded-xl`, acento `indigo-600`) y 100% responsive (móvil, tablet y escritorio).
2. Respetar la regla de actualización optimista (< 16ms en UI) con rollback si una petición remota falla.

### Fase 4: Validación y Verificación
1. Ejecutar `npm run build` en la raíz del proyecto para validar bundling con Vite y ausencia de errores JSX/CSS.
2. Confirmar que el PWA (`manifest.webmanifest` + `sw.js`) y la vista de impresión `#printable-quote-pdf` sigan operativos.

---

## 7. Referencias y Ejemplos Incluidos (Adaptados al Proyecto)

- [Capas Arquitectónicas del Cotizador CNC](./references/architecture-layers.md)
- [Sincronización Realtime Supabase & Sinergia CRM](./references/realtime-and-synergy.md)
- [Checklist de Rendimiento 60 FPS](./references/performance-checklist.md)
- [Ejemplo de Componente Presentacional Desacoplado](./examples/decoupled-component-pattern.jsx)
- [Ejemplo de Store Zustand + Supabase Realtime (Clientes y Cotizaciones)](./examples/realtime-store-pattern.ts)

