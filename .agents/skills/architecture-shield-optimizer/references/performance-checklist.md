# Checklist de Rendimiento Extremo (60 FPS · MechFlow CNC CRM)

Verificaciones técnicas para mantener fluidez instantánea en el cotizador de maquinado, gráficos Recharts, tabla de clientes y tablero Kanban en escritorio y móvil.

---

## 1. Memoización de Ingeniería y Gráficos
- **`quoteCalc` (`calculateMachiningQuote`):** Siempre envuelto en `useMemo([quoteDraft, workshop])`. Evita recalcular volúmenes, pesos y tiempos al abrir modales o escribir en el buscador de clientes.
- **`dashboardMetrics`:** Siempre envuelto en `useMemo([clients, whatsappInbox])` para no regenerar `monthlySeries` ni `sourceSeries` de Recharts en renders no relacionados.
- **`filteredClients`:** Envuelto en `useMemo([clients, clientSearch, clientStatusFilter])`.

---

## 2. Debounce en Búsqueda de Clientes y Sliders de Plano
- Si `clients` supera los 100 registros, aplicar debounce de `250ms` al input `clientSearch` antes de filtrar la tabla.
- En el cotizador, mantener `onChange` directo en inputs numéricos de dimensiones para respuesta inmediata, evitando operaciones pesadas (como re-codificar imágenes base64) dentro de cada pulsación.

---

## 3. Imágenes de Planos y Logos en `localStorage`
- Tanto `workshop.logoUrl` como `quoteDraft.blueprintImage` pueden almacenar Data URLs (`FileReader`).
- Al migrar a producción con múltiples cotizaciones históricas, guardar únicamente miniaturas ligeras o URLs de **Supabase Storage** en `quotes` para no saturar el límite de ~5 MB de `localStorage`.

---

## 4. Clases Tailwind CSS v3 Seguras
- El proyecto usa **Tailwind CSS v3.4** (`tailwind.config.js`).
- Usar exclusivamente utilidades estándar v3 (`shadow-sm`, `backdrop-blur-sm`, `h-[18px] w-[18px]`), evitando sintaxis v4 (`shadow-xs`, `backdrop-blur-xs`, `h-4.5`) que no compilan en v3.

---

## 5. Keys Estables y Code-Splitting Futuro
- Usar siempre `client.id`, `quote.id`, `op.id`, `stage.id` como `key`.
- Si se separan módulos fuera de `src/App.jsx`, aplicar `React.lazy` + `Suspense` a las vistas con gráficos pesados (`DashboardView` con Recharts) o al visor PDF si se integra una librería como `@react-pdf/renderer`.

