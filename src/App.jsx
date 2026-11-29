import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  LayoutDashboard,
  Users,
  Kanban,
  Settings,
  Calculator,
  MessageCircle,
  FileText,
  Upload,
  Sparkles,
  Search,
  Plus,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  ArrowUpRight,
  ArrowDownRight,
  Download,
  Printer,
  Copy,
  Check,
  Trash2,
  Edit3,
  Eye,
  Wrench,
  Layers,
  Clock,
  DollarSign,
  Database,
  Smartphone,
  Monitor,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Image as ImageIcon,
  Building2,
  Sliders,
  Send,
  ExternalLink,
  Filter,
  ShieldCheck,
  Cpu,
  Package,
  RotateCcw,
  Key,
  Brain,
  Flame,
  Gauge,
  AlertTriangle,
  Zap,
  Paperclip,
  LogOut,
  Cloud,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  MATERIALS_CATALOG,
  MACHINING_METHODS,
  TOLERANCE_LEVELS,
  SURFACE_FINISHES,
  formatCurrency,
  sanitizePhoneForWhatsApp,
  calculateMachiningQuote,
  computeCentralizedIntelligence,
} from './engine/machiningEngine';
import { DbAdapter } from './services/dbAdapter';
import { AuthService } from './services/authService';
import AuthScreen from './components/AuthScreen';
import PendingApprovalScreen from './components/PendingApprovalScreen';
import SaasAdminView from './components/SaasAdminView';

// ============================================================================
// CAPA 4: SERVICIOS, CATÁLOGOS ESTÁNDAR COLOMBIA, GEMINI API Y DB ADAPTER
// ============================================================================

const PIPELINE_STAGES = [
  { id: 'nuevo', label: 'Nuevo Lead', dot: 'bg-slate-400' },
  { id: 'analisis_ia', label: 'Análisis Plano IA', dot: 'bg-indigo-500' },
  { id: 'cotizado', label: 'Cotización PDF', dot: 'bg-sky-500' },
  { id: 'negociacion', label: 'En Negociación', dot: 'bg-amber-500' },
  { id: 'ganado', label: 'Ganado / Taller', dot: 'bg-emerald-500' },
  { id: 'perdido', label: 'Perdido', dot: 'bg-rose-500' },
];

const CLIENT_STATUS_STYLES = {
  Activo: 'bg-emerald-50 text-emerald-700 border border-emerald-200/80',
  'En negociación': 'bg-amber-50 text-amber-700 border border-amber-200/80',
  Perdido: 'bg-rose-50 text-rose-700 border border-rose-200/80',
};

const SOURCE_COLORS = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b'];

const SAMPLE_BLUEPRINTS = [
  {
    id: 'bp-brida',
    title: 'Brida Hidráulica SAE-B Ø125 (Soldada + Torno)',
    code: 'PLN-BOG-402',
    shape: 'tubular',
    diameter: 125,
    length: 42,
    width: 125,
    height: 42,
    innerDiameter: 42,
    materialId: 'a36',
    toleranceId: 'prec',
    finishId: 'ra16',
    quantity: 12,
    removalPercent: 30,
    complexity: 1.25,
    holesCount: 6,
    weldLengthCm: 38,
    weldPasses: 2,
    methods: ['turning', 'drilling', 'weld_mig'],
    aiNotes:
      'Gemini/CAD detectó brida Ø125×42 mm con barreno Ø42 H7, 6 perforaciones M10 en PCD 98 mm y cordón perimetral MIG de 38 cm en cuello.',
    svgPreview: `data:image/svg+xml;utf8,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" fill="none">
        <rect width="320" height="200" fill="#0f172a"/>
        <path d="M0 40H320M0 80H320M0 120H320M0 160H320M40 0V200M80 0V200M120 0V200M160 0V200M200 0V200M240 0V200M280 0V200" stroke="#1e293b" stroke-width="1"/>
        <circle cx="110" cy="100" r="66" stroke="#38bdf8" stroke-width="2"/>
        <circle cx="110" cy="100" r="49" stroke="#6366f1" stroke-width="1" stroke-dasharray="4 3"/>
        <circle cx="110" cy="100" r="24" stroke="#38bdf8" stroke-width="2"/>
        <circle cx="110" cy="51" r="5" stroke="#a5f3fc" stroke-width="1.5"/>
        <circle cx="152" cy="75" r="5" stroke="#a5f3fc" stroke-width="1.5"/>
        <circle cx="152" cy="125" r="5" stroke="#a5f3fc" stroke-width="1.5"/>
        <circle cx="110" cy="149" r="5" stroke="#a5f3fc" stroke-width="1.5"/>
        <circle cx="68" cy="125" r="5" stroke="#a5f3fc" stroke-width="1.5"/>
        <circle cx="68" cy="75" r="5" stroke="#a5f3fc" stroke-width="1.5"/>
        <rect x="215" y="34" width="42" height="132" stroke="#38bdf8" stroke-width="2"/>
        <line x1="215" y1="76" x2="257" y2="76" stroke="#818cf8" stroke-width="1.5" stroke-dasharray="4 2"/>
        <line x1="215" y1="124" x2="257" y2="124" stroke="#818cf8" stroke-width="1.5" stroke-dasharray="4 2"/>
        <text x="16" y="22" fill="#94a3b8" font-family="monospace" font-size="11">CAD PLANO // Ø125 x 42 mm // ASTM A36</text>
        <text x="206" y="186" fill="#38bdf8" font-family="monospace" font-size="10">CORTE A-A + MIG</text>
      </svg>`
    )}`,
  },
  {
    id: 'bp-manifold',
    title: 'Bloque Manifold Sanitario Inox 316L',
    code: 'PLN-MED-815',
    shape: 'rectangular',
    length: 160,
    width: 95,
    height: 65,
    diameter: 95,
    innerDiameter: 0,
    materialId: 'ss316l',
    toleranceId: 'prec',
    finishId: 'ra08',
    quantity: 6,
    removalPercent: 42,
    complexity: 1.55,
    holesCount: 14,
    weldLengthCm: 24,
    weldPasses: 1,
    methods: ['milling3', 'drilling', 'weld_tig'],
    aiNotes:
      'Bloque prismático 160×95×65 mm en AISI 316L con 14 puertos NPT, cajeado interno y boquillas soldadas con TIG sanitario.',
    svgPreview: `data:image/svg+xml;utf8,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" fill="none">
        <rect width="320" height="200" fill="#0f172a"/>
        <path d="M0 40H320M0 80H320M0 120H320M0 160H320M40 0V200M80 0V200M120 0V200M160 0V200M200 0V200M240 0V200M280 0V200" stroke="#1e293b" stroke-width="1"/>
        <rect x="48" y="42" width="150" height="110" rx="4" stroke="#38bdf8" stroke-width="2"/>
        <rect x="64" y="58" width="60" height="78" rx="4" stroke="#818cf8" stroke-width="1.5"/>
        <circle cx="155" cy="70" r="10" stroke="#a5f3fc" stroke-width="1.5"/>
        <circle cx="155" cy="124" r="10" stroke="#a5f3fc" stroke-width="1.5"/>
        <circle cx="176" cy="97" r="7" stroke="#a5f3fc" stroke-width="1.5"/>
        <rect x="220" y="54" width="64" height="86" stroke="#38bdf8" stroke-width="2"/>
        <line x1="220" y1="97" x2="284" y2="97" stroke="#6366f1" stroke-dasharray="4 3"/>
        <text x="16" y="22" fill="#94a3b8" font-family="monospace" font-size="11">CAD PLANO // 160x95x65 mm // AISI 316L</text>
        <text x="220" y="160" fill="#38bdf8" font-family="monospace" font-size="10">3-EJES + TIG</text>
      </svg>`
    )}`,
  },
  {
    id: 'bp-eje',
    title: 'Flecha Molienda SAE 4140 (Convencional + Rectificado)',
    code: 'PLN-CAL-109',
    shape: 'cylindrical',
    diameter: 63.5,
    length: 280,
    width: 63.5,
    height: 63.5,
    innerDiameter: 0,
    materialId: 'sae4140',
    toleranceId: 'ultra',
    finishId: 'ra04',
    quantity: 3,
    removalPercent: 28,
    complexity: 1.3,
    holesCount: 2,
    weldLengthCm: 0,
    weldPasses: 1,
    methods: ['conv_lathe', 'conv_mill', 'grinding'],
    aiNotes:
      'Eje Ø2-1/2" (63.5 mm) × 280 mm en SAE 4140 bonificado, 3 muñones rectificados ±0.005 mm y cuñero fresado en convencional.',
    svgPreview: `data:image/svg+xml;utf8,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" fill="none">
        <rect width="320" height="200" fill="#0f172a"/>
        <path d="M0 40H320M0 80H320M0 120H320M0 160H320M40 0V200M80 0V200M120 0V200M160 0V200M200 0V200M240 0V200M280 0V200" stroke="#1e293b" stroke-width="1"/>
        <path d="M35 84H80V68H220V80H285V120H220V132H80V116H35V84Z" stroke="#38bdf8" stroke-width="2"/>
        <line x1="20" y1="100" x2="300" y2="100" stroke="#6366f1" stroke-width="1" stroke-dasharray="6 3"/>
        <rect x="108" y="92" width="76" height="16" rx="3" stroke="#a5f3fc" stroke-width="1.5"/>
        <text x="16" y="22" fill="#94a3b8" font-family="monospace" font-size="11">CAD PLANO // Ø63.5 x 280 mm // SAE 4140</text>
        <text x="108" y="160" fill="#38bdf8" font-family="monospace" font-size="10">CUÑERO + RECTIF. Ra 0.4</text>
      </svg>`
    )}`,
  },
];

const SUPABASE_SQL_SCHEMA = `-- Esquema PostgreSQL / Supabase (MechFlow CRM Colombia)
CREATE TABLE workshops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  tagline TEXT,
  logo_url TEXT,
  nit TEXT,
  city TEXT DEFAULT 'Bogotá D.C.',
  whatsapp_phone TEXT,
  currency TEXT DEFAULT 'COP',
  tax_rate NUMERIC DEFAULT 19,
  rates JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workshop_id UUID REFERENCES workshops(id),
  name TEXT NOT NULL,
  company TEXT NOT NULL,
  city TEXT,
  phone TEXT NOT NULL,
  email TEXT,
  source TEXT CHECK (source IN ('WhatsApp Directo','Referidos','Cotizador Web','Licitación B2B')),
  status TEXT CHECK (status IN ('Activo','En negociación','Perdido')),
  stage TEXT CHECK (stage IN ('nuevo','analisis_ia','cotizado','negociacion','ganado','perdido')),
  estimated_value NUMERIC DEFAULT 0,
  last_part TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE quotes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  folio TEXT UNIQUE NOT NULL,
  client_id UUID REFERENCES clients(id),
  part_name TEXT NOT NULL,
  material_id TEXT NOT NULL,
  dimensions JSONB NOT NULL,
  methods TEXT[] NOT NULL,
  welding_specs JSONB,
  quantity INTEGER NOT NULL,
  machining_hours NUMERIC NOT NULL,
  material_kg NUMERIC NOT NULL,
  total_amount NUMERIC NOT NULL,
  status TEXT DEFAULT 'Cotizada PDF',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE whatsapp_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID REFERENCES clients(id),
  phone TEXT NOT NULL,
  contact_name TEXT,
  direction TEXT CHECK (direction IN ('in','out')) NOT NULL,
  message_text TEXT,
  media_kind TEXT CHECK (media_kind IN ('image','pdf')),
  media_name TEXT,
  media_url TEXT,
  blueprint_detected BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);`;

const DESKTOP_BRIDGE =
  typeof window !== 'undefined' && window.mechflowDesktop?.isElectron ? window.mechflowDesktop : null;
const SAAS_EVO_URL =
  DESKTOP_BRIDGE?.bridgeUrl ||
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_EVOLUTION_API_URL) ||
  '';
const SAAS_EVO_KEY =
  DESKTOP_BRIDGE?.bridgeKey ||
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_EVOLUTION_API_KEY) ||
  '';
const SAAS_SUPABASE_URL = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_URL) || '';
const SAAS_SUPABASE_ANON = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_ANON_KEY) || '';

function buildWorkshopInstanceSlug(workshop) {
  const raw = String(workshop?.nit || workshop?.name || 'taller')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 24);
  return `taller_${raw || 'principal'}`;
}

const DEFAULT_WORKSHOP = {
  name: 'Metalmecánica Andina CNC S.A.S.',
  tagline: 'Mecanizado CNC · Torno Convencional · Soldadura Industrial',
  logoUrl: '',
  logoPreset: 'cpu',
  nit: '901.482.310-4',
  city: 'Bogotá D.C., Colombia',
  regime: 'Responsable de IVA (Régimen Común)',
  phone: '573104829103',
  email: 'cotizaciones@andina-cnc.co',
  address: 'Zona Industrial Montevideo Calle 17 # 68B-42, Bogotá D.C.',
  currency: 'COP',
  taxRate: 19,
  marginPercent: 32,
  weeklyCapacityHours: 160,
  // Tarifas CNC (COP/h)
  turningRate: 125000,
  milling3Rate: 145000,
  milling5Rate: 240000,
  edmRate: 185000,
  // Tarifas Convencionales (COP/h)
  convLatheRate: 78000,
  convMillRate: 88000,
  drillingRate: 65000,
  grindingRate: 135000,
  shaperRate: 72000,
  // Tarifas Soldadura & Térmicos (COP/h)
  weldingTigRate: 110000,
  weldingMigRate: 85000,
  weldingSmawRate: 75000,
  plasmaCutRate: 95000,
  heatTreatRate: 120000,
  // Gemini Vision API & Cloud DB
  geminiApiKey: '',
  geminiModel: 'gemini-3.8-flash',
  supabaseUrl: SAAS_SUPABASE_URL,
  supabaseAnonKey: SAAS_SUPABASE_ANON,
  cloudConnected: Boolean(SAAS_SUPABASE_URL && SAAS_SUPABASE_ANON),
  // Puente WhatsApp en Tiempo Real (Simulador | Evolution API | Meta Cloud API)
  whatsappMode: SAAS_EVO_URL ? 'evolution' : 'simulator',
  waEvolutionUrl: SAAS_EVO_URL,
  waEvolutionInstance: SAAS_EVO_URL ? 'taller_colombia' : '',
  waEvolutionApiKey: SAAS_EVO_KEY,
  waCloudPhoneId: '',
  waCloudToken: '',
  waPollSeconds: 8,
};

const DEPRECATED_GEMINI_MODELS = [
  'gemini-2.5-flash',
  'gemini-2.5-pro',
  'gemini-2.0-flash',
  'gemini-1.5-flash',
  'gemini-1.5-pro',
];

const DEFAULT_GEMINI_MODELS = [
  { id: 'gemini-3.8-flash', label: 'gemini-3.8-flash (Recomendado)' },
  { id: 'gemini-3.8-pro', label: 'gemini-3.8-pro (Planos complejos)' },
  { id: 'gemini-3.0-flash', label: 'gemini-3.0-flash' },
];

const INITIAL_CLIENTS = [
  {
    id: 'cli-1',
    name: 'Ing. Alejandro Restrepo',
    company: 'InduHidráulica Bogotá S.A.S.',
    city: 'Bogotá D.C.',
    phone: '573104928172',
    email: 'arestrepo@induhidraulica.co',
    source: 'WhatsApp Directo',
    status: 'En negociación',
    stage: 'cotizado',
    estimatedValue: 3480000,
    lastPart: 'Brida Hidráulica SAE-B Ø125 (12 pzas)',
    updatedAt: 'Hace 15 min',
  },
  {
    id: 'cli-2',
    name: 'Ing. Valentina Gómez',
    company: 'Automatización Antioquia S.A.S.',
    city: 'Medellín',
    phone: '573158291044',
    email: 'vgomez@autoantioquia.co',
    source: 'Referidos',
    status: 'Activo',
    stage: 'ganado',
    estimatedValue: 6950000,
    lastPart: 'Bloque Manifold Sanitario 316L (6 pzas)',
    updatedAt: 'Hace 2 h',
  },
  {
    id: 'cli-3',
    name: 'Carlos Eduardo Ospina',
    company: 'Ingenios y Moliendas del Valle S.A.',
    city: 'Cali',
    phone: '573187420911',
    email: 'mantenimiento@ingeniosvalle.com.co',
    source: 'WhatsApp Directo',
    status: 'Activo',
    stage: 'analisis_ia',
    estimatedValue: 2640000,
    lastPart: 'Flecha Molienda SAE 4140 Rectificada',
    updatedAt: 'Hace 4 h',
  },
  {
    id: 'cli-4',
    name: 'Ing. Mateo Barragán',
    company: 'Petroquímica & Válvulas del Caribe',
    city: 'Barranquilla',
    phone: '573006718923',
    email: 'compras@petrocaribe.co',
    source: 'Licitación B2B',
    status: 'En negociación',
    stage: 'negociacion',
    estimatedValue: 11200000,
    lastPart: 'Camisas Bronce Al C95400 (18 pzas)',
    updatedAt: 'Ayer',
  },
  {
    id: 'cli-5',
    name: 'Diana Marcela Rincón',
    company: 'Empaques Termoformados Santander',
    city: 'Bucaramanga',
    phone: '573129041188',
    email: 'd.rincon@empaquessantander.co',
    source: 'Cotizador Web',
    status: 'Activo',
    stage: 'nuevo',
    estimatedValue: 1980000,
    lastPart: 'Moldes Aluminio 7075-T6 + Cuñeros',
    updatedAt: 'Ayer',
  },
  {
    id: 'cli-6',
    name: 'Arq. Sebastián Caicedo',
    company: 'Estructuras & Montajes Andinos',
    city: 'Bogotá D.C.',
    phone: '573145520981',
    email: 'scaicedo@montajesandinos.co',
    source: 'Cotizador Web',
    status: 'Perdido',
    stage: 'perdido',
    estimatedValue: 1450000,
    lastPart: 'Platinas Anclaje A36 + MIG',
    updatedAt: 'Hace 3 días',
  },
];

// Genera un PDF técnico mínimo válido (%PDF-1.4) para adjuntos muestra y pruebas reales con Gemini
function createTechnicalPdfDataUrl(title, specLines = []) {
  const safeText = (s) => String(s).replace(/[()\\]/g, '').replace(/[^\x20-\x7E]/g, ' ');
  const textOps = [
    'BT',
    '/F1 14 Tf',
    '40 760 Td',
    `(${safeText(title)}) Tj`,
    '/F1 10 Tf',
    ...specLines.map((line, i) => `0 ${i === 0 ? -24 : -16} Td (${safeText(line)}) Tj`),
    'ET',
    '0.2 0.4 0.8 RG 2 w 40 520 260 120 re S',
    '170 580 m 170 520 l 40 580 m 300 580 l S',
  ].join('\n');

  const objects = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj',
    `4 0 obj << /Length ${textOps.length} >> stream\n${textOps}\nendstream endobj`,
    '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
  ];

  let body = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((obj) => {
    offsets.push(body.length);
    body += obj + '\n';
  });
  const xrefOffset = body.length;
  body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach((off) => {
    body += `${String(off).padStart(10, '0')} 00000 n \n`;
  });
  body += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return `data:application/pdf;base64,${btoa(body)}`;
}

const SAMPLE_PDF_EJE = createTechnicalPdfDataUrl(
  'PLANO TECNICO: FLECHA MOLIENDA SAE 4140 (REV.03)',
  [
    'Cliente: Ingenios y Moliendas del Valle S.A. (Cali)',
    'Material: Acero SAE 4140 Bonificado | Cantidad: 3 piezas',
    'Dimensiones: Diametro 63.5 mm (2-1/2 pulg) x Longitud 280 mm',
    'Tolerancia: +/- 0.005 mm en 3 munones | Acabado: Ra 0.4 um',
    'Procesos: Torno Paralelo Convencional + Fresadora Cunero 12x8 + Rectificado',
  ]
);

const INITIAL_WHATSAPP_CHATS = [
  {
    id: 'chat-1',
    clientId: 'cli-1',
    contactName: 'Ing. Alejandro Restrepo',
    company: 'InduHidráulica Bogotá S.A.S.',
    city: 'Bogotá D.C.',
    phone: '573104928172',
    unreadCount: 1,
    lastMessageAt: '10:42',
    messages: [
      {
        id: 'm-101',
        direction: 'in',
        time: '10:40',
        text: 'Buenos días equipo de Metalmecánica Andina. Necesitamos fabricar un lote urgente en Bogotá.',
      },
      {
        id: 'm-102',
        direction: 'in',
        time: '10:42',
        text: 'Adjunto plano en imagen de 12 bridas SAE-B Ø125 en acero ASTM A36 con soldadura MIG y torneado. ¿Me confirmas precio en COP?',
        attachment: {
          kind: 'image',
          name: 'Brida_SAE_B_125_A36.png',
          mimeType: 'image/svg+xml',
          dataUrl: SAMPLE_BLUEPRINTS[0].svgPreview,
          blueprintPresetId: 'bp-brida',
        },
      },
    ],
  },
  {
    id: 'chat-2',
    clientId: 'cli-3',
    contactName: 'Carlos Eduardo Ospina',
    company: 'Ingenios y Moliendas del Valle S.A.',
    city: 'Cali',
    phone: '573187420911',
    unreadCount: 1,
    lastMessageAt: '09:15',
    messages: [
      {
        id: 'm-201',
        direction: 'in',
        time: '09:15',
        text: 'Hola! Te envío el plano en PDF de 3 flechas de molienda en SAE 4140 bonificado con rectificado Ra 0.4 y cuñero.',
        attachment: {
          kind: 'pdf',
          name: 'Flecha_Molienda_SAE4140_Rev3.pdf',
          mimeType: 'application/pdf',
          dataUrl: SAMPLE_PDF_EJE,
          blueprintPresetId: 'bp-eje',
        },
      },
    ],
  },
  {
    id: 'chat-3',
    clientId: 'cli-4',
    contactName: 'Ing. Mateo Barragán',
    company: 'Petroquímica & Válvulas del Caribe',
    city: 'Barranquilla',
    phone: '573006718923',
    unreadCount: 0,
    lastMessageAt: 'Ayer',
    messages: [
      {
        id: 'm-301',
        direction: 'out',
        time: 'Ayer 16:20',
        text: 'Cordial saludo Ing. Mateo, confirmamos recepción de solicitud para 18 camisas en Bronce al Aluminio C95400.',
      },
      {
        id: 'm-302',
        direction: 'in',
        time: 'Ayer 16:45',
        text: 'Perfecto, quedamos atentos al PDF oficial con tiempo de entrega a Barranquilla.',
      },
    ],
  },
];

const INITIAL_QUOTES = [
  {
    id: 'q-1',
    folio: 'COT-CO-2026-041',
    clientId: 'cli-1',
    clientName: 'Ing. Alejandro Restrepo',
    company: 'InduHidráulica Bogotá S.A.S.',
    partName: 'Brida Hidráulica SAE-B Ø125',
    materialName: 'Acero Estructural ASTM A36 (HR)',
    quantity: 12,
    totalMachiningHours: 11.8,
    totalMaterialKg: 44.6,
    totalAmount: 3480000,
    status: 'Enviada PDF',
    date: '2026-11-12',
  },
  {
    id: 'q-2',
    folio: 'COT-CO-2026-040',
    clientId: 'cli-2',
    clientName: 'Ing. Valentina Gómez',
    company: 'Automatización Antioquia S.A.S.',
    partName: 'Bloque Manifold Sanitario Inox 316L',
    materialName: 'Acero Inoxidable AISI 316L',
    quantity: 6,
    totalMachiningHours: 19.4,
    totalMaterialKg: 38.2,
    totalAmount: 6950000,
    status: 'Aprobada',
    date: '2026-11-10',
  },
];

const BASE_MONTHLY_REVENUE = [
  { month: 'Jun', ingresos: 24500000, cotizado: 36000000 },
  { month: 'Jul', ingresos: 28900000, cotizado: 41500000 },
  { month: 'Ago', ingresos: 27400000, cotizado: 39200000 },
  { month: 'Sep', ingresos: 33800000, cotizado: 48000000 },
  { month: 'Oct', ingresos: 39200000, cotizado: 54600000 },
  { month: 'Nov', ingresos: 44600000, cotizado: 61200000 },
];

const INITIAL_WHATSAPP_INBOX = [];

// Servicio de Mensajería WhatsApp en Tiempo Real (Capa 4: Evolution API / Meta Cloud API / Supabase)
const WhatsAppService = {
  _evoBase(workshop) {
    return String(workshop.waEvolutionUrl || SAAS_EVO_URL || '').trim().replace(/\/+$/, '');
  },

  _evoKey(workshop) {
    return String(workshop.waEvolutionApiKey || SAAS_EVO_KEY || '').trim();
  },

  _evoInstance(workshop) {
    return String(workshop.waEvolutionInstance || '').trim() || buildWorkshopInstanceSlug(workshop);
  },

  _evoHeaders(workshop) {
    const apiKey = this._evoKey(workshop);
    return {
      'Content-Type': 'application/json',
      ...(apiKey ? { apikey: apiKey } : {}),
    };
  },

  _extractEvolutionMsgContent(rawMsg) {
    const m = rawMsg?.message || {};
    const inner = m.ephemeralMessage?.message || m.viewOnceMessage?.message || m;
    const text =
      inner.conversation ||
      inner.extendedTextMessage?.text ||
      inner.imageMessage?.caption ||
      inner.documentMessage?.caption ||
      inner.documentWithCaptionMessage?.message?.documentMessage?.caption ||
      '';
    const img = inner.imageMessage;
    const doc = inner.documentMessage || inner.documentWithCaptionMessage?.message?.documentMessage;

    let attachment;
    if (img) {
      attachment = {
        kind: 'image',
        name: `Plano_${(rawMsg.key?.id || 'wa').slice(-6)}.jpg`,
        mimeType: img.mimetype || 'image/jpeg',
        dataUrl: null,
        evolutionMessageKey: rawMsg.key,
      };
    } else if (doc) {
      const mime = doc.mimetype || 'application/pdf';
      const fileName = doc.fileName || `Documento_${(rawMsg.key?.id || 'wa').slice(-6)}.pdf`;
      const isPdfOrImg =
        mime.includes('pdf') || mime.startsWith('image/') || fileName.toLowerCase().endsWith('.pdf');
      if (isPdfOrImg) {
        attachment = {
          kind: mime.includes('pdf') || fileName.toLowerCase().endsWith('.pdf') ? 'pdf' : 'image',
          name: fileName,
          mimeType: mime,
          dataUrl: null,
          evolutionMessageKey: rawMsg.key,
        };
      }
    }

    return {
      text: text || (attachment ? `Adjunto recibido: ${attachment.name}` : ''),
      attachment,
    };
  },

  async sendTextMessage(workshop, phone, text) {
    const cleanPhone = sanitizePhoneForWhatsApp(phone);
    if (!cleanPhone || !text.trim()) throw new Error('Teléfono o mensaje inválido.');

    if (workshop.whatsappMode === 'evolution') {
      const base = this._evoBase(workshop);
      const inst = String(workshop.waEvolutionInstance || '').trim();
      if (!base || !inst) {
        throw new Error('Configura URL e Instancia de Evolution API en Configuración.');
      }
      const res = await fetch(`${base}/message/sendText/${encodeURIComponent(inst)}`, {
        method: 'POST',
        headers: this._evoHeaders(workshop),
        body: JSON.stringify({ number: cleanPhone, text }),
      });
      if (!res.ok) throw new Error(`Evolution API error HTTP ${res.status}`);
      return { deliveredVia: 'Evolution API' };
    }

    if (workshop.whatsappMode === 'cloud_api') {
      if (!workshop.waCloudPhoneId || !workshop.waCloudToken) {
        throw new Error('Configura Phone Number ID y Access Token de Meta Cloud API.');
      }
      const res = await fetch(
        `https://graph.facebook.com/v21.0/${encodeURIComponent(workshop.waCloudPhoneId)}/messages`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${workshop.waCloudToken}`,
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: cleanPhone,
            type: 'text',
            text: { body: text },
          }),
        }
      );
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error?.message || `Meta Cloud API HTTP ${res.status}`);
      }
      return { deliveredVia: 'Meta Cloud API' };
    }

    return { deliveredVia: 'CRM Local' };
  },

  async sendMediaMessage(workshop, phone, { mimeType, fileName, dataUrl, caption }) {
    if (workshop.whatsappMode !== 'evolution') return { deliveredVia: 'CRM Local' };
    const base = this._evoBase(workshop);
    const inst = String(workshop.waEvolutionInstance || '').trim();
    const cleanPhone = sanitizePhoneForWhatsApp(phone);
    if (!base || !inst || !cleanPhone) throw new Error('Configura Evolution API primero.');

    const rawBase64 = String(dataUrl || '').includes(',') ? String(dataUrl).split(',')[1] : dataUrl;
    const isPdf = mimeType === 'application/pdf' || String(fileName).toLowerCase().endsWith('.pdf');
    const res = await fetch(`${base}/message/sendMedia/${encodeURIComponent(inst)}`, {
      method: 'POST',
      headers: this._evoHeaders(workshop),
      body: JSON.stringify({
        number: cleanPhone,
        mediatype: isPdf ? 'document' : 'image',
        mimetype: mimeType || (isPdf ? 'application/pdf' : 'image/png'),
        caption: caption || fileName || '',
        media: rawBase64,
        fileName: fileName || 'archivo',
      }),
    });
    if (!res.ok) throw new Error(`Evolution sendMedia HTTP ${res.status}`);
    return { deliveredVia: 'Evolution API' };
  },

  async checkEvolutionState(workshop) {
    const base = this._evoBase(workshop);
    const inst = String(workshop.waEvolutionInstance || '').trim();
    if (!base || !inst) throw new Error('Ingresa URL del servidor e Instancia de Evolution API.');
    const res = await fetch(`${base}/instance/connectionState/${encodeURIComponent(inst)}`, {
      headers: this._evoHeaders(workshop),
    });
    if (res.status === 404) return { state: 'not_found' };
    if (!res.ok) throw new Error(`Evolution HTTP ${res.status}`);
    const data = await res.json();
    const state = data?.instance?.state || data?.state || 'close';
    return { state, raw: data };
  },

  async connectEvolutionInstance(workshop) {
    const base = this._evoBase(workshop);
    const inst = String(workshop.waEvolutionInstance || '').trim();
    if (!base || !inst) throw new Error('Ingresa URL del servidor e Instancia de Evolution API.');

    const stateCheck = await this.checkEvolutionState(workshop);
    if (stateCheck.state === 'open') {
      return { state: 'open', qrBase64: '', pairingCode: '' };
    }

    if (stateCheck.state === 'not_found') {
      const createRes = await fetch(`${base}/instance/create`, {
        method: 'POST',
        headers: this._evoHeaders(workshop),
        body: JSON.stringify({
          instanceName: inst,
          qrcode: true,
          integration: 'WHATSAPP-BAILEYS',
        }),
      });
      if (!createRes.ok) {
        const err = await createRes.json().catch(() => ({}));
        throw new Error(err?.message || `No se pudo crear instancia (HTTP ${createRes.status})`);
      }
      const created = await createRes.json();
      const qr = created?.qrcode?.base64 || created?.base64 || '';
      if (qr) return { state: 'connecting', qrBase64: qr, pairingCode: created?.qrcode?.pairingCode || '' };
    }

    const connRes = await fetch(`${base}/instance/connect/${encodeURIComponent(inst)}`, {
      headers: this._evoHeaders(workshop),
    });
    if (!connRes.ok) throw new Error(`Error al pedir QR (HTTP ${connRes.status})`);
    const connData = await connRes.json();
    return {
      state: connData?.instance?.state || 'connecting',
      qrBase64: connData?.base64 || connData?.qrcode?.base64 || '',
      pairingCode: connData?.pairingCode || connData?.code || '',
    };
  },

  async fetchEvolutionMediaBase64(workshop, messageKey, fallbackMime = 'application/pdf') {
    const base = this._evoBase(workshop);
    const inst = String(workshop.waEvolutionInstance || '').trim();
    if (!base || !inst || !messageKey?.id) throw new Error('Falta identificador del mensaje en Evolution API.');
    const res = await fetch(`${base}/chat/getBase64FromMediaMessage/${encodeURIComponent(inst)}`, {
      method: 'POST',
      headers: this._evoHeaders(workshop),
      body: JSON.stringify({ message: { key: messageKey }, convertToMp4: false }),
    });
    if (!res.ok) throw new Error(`Error descargando adjunto (HTTP ${res.status})`);
    const data = await res.json();
    const rawB64 = data?.base64 || '';
    if (!rawB64) throw new Error('Evolution API no devolvió Base64 del adjunto.');
    if (rawB64.startsWith('data:')) return rawB64;
    const mime = data?.mimetype || fallbackMime;
    return `data:${mime};base64,${rawB64}`;
  },

  async fetchEvolutionChatsAndMessages(workshop, focusRemoteJid = null) {
    const base = this._evoBase(workshop);
    const inst = String(workshop.waEvolutionInstance || '').trim();
    if (!base || !inst) return [];

    const chatsRes = await fetch(`${base}/chat/findChats/${encodeURIComponent(inst)}`, {
      method: 'POST',
      headers: this._evoHeaders(workshop),
      body: JSON.stringify({ where: {} }),
    });
    if (!chatsRes.ok) throw new Error(`Evolution findChats HTTP ${chatsRes.status}`);
    const rawChats = await chatsRes.json();
    const chatList = (Array.isArray(rawChats) ? rawChats : [])
      .filter((c) => {
        const jid = c.remoteJid || c.id || '';
        return jid.endsWith('@s.whatsapp.net');
      })
      .slice(0, 12);

    const results = [];
    for (let i = 0; i < chatList.length; i += 1) {
      const chat = chatList[i];
      const remoteJid = chat.remoteJid || chat.id;
      const phone = sanitizePhoneForWhatsApp(remoteJid.split('@')[0]);
      const shouldFetchMsgs = i < 6 || (focusRemoteJid && remoteJid === focusRemoteJid);
      let mappedMsgs = [];

      if (shouldFetchMsgs) {
        try {
          const msgRes = await fetch(`${base}/chat/findMessages/${encodeURIComponent(inst)}`, {
            method: 'POST',
            headers: this._evoHeaders(workshop),
            body: JSON.stringify({
              where: { key: { remoteJid } },
              page: 1,
              offset: 20,
            }),
          });
          if (msgRes.ok) {
            const msgData = await msgRes.json();
            const records = Array.isArray(msgData?.messages?.records)
              ? msgData.messages.records
              : Array.isArray(msgData)
              ? msgData
              : [];
            mappedMsgs = records
              .slice()
              .sort((a, b) => Number(a.messageTimestamp || 0) - Number(b.messageTimestamp || 0))
              .map((m) => {
                const parsed = this._extractEvolutionMsgContent(m);
                const ts = Number(m.messageTimestamp || 0);
                const timeStr = ts
                  ? new Date(ts * 1000).toLocaleTimeString('es-CO', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : 'Ahora';
                return {
                  id: `evo-${m.key?.id || ts || Math.random().toString(36).slice(2)}`,
                  direction: m.key?.fromMe ? 'out' : 'in',
                  time: timeStr,
                  text: parsed.text,
                  attachment: parsed.attachment,
                };
              })
              .filter((m) => m.text || m.attachment);
          }
        } catch {
          // Continuar con los demás chats si falla uno puntual
        }
      }

      results.push({
        id: `evo-chat-${phone}`,
        remoteJid,
        contactName: chat.pushName || chat.name || `+${phone}`,
        company: chat.pushName || 'Contacto WhatsApp',
        city: phone.startsWith('57') ? 'Colombia' : 'Internacional',
        phone,
        unreadCount: Number(chat.unreadCount || 0),
        lastMessageAt:
          mappedMsgs[mappedMsgs.length - 1]?.time ||
          (chat.updatedAt
            ? new Date(chat.updatedAt).toLocaleTimeString('es-CO', {
                hour: '2-digit',
                minute: '2-digit',
              })
            : 'Reciente'),
        messages: mappedMsgs,
      });
    }
    return results;
  },

  async fetchSupabaseMessages(workshop) {
    if (!workshop.supabaseUrl || !workshop.supabaseAnonKey) return [];
    const base = workshop.supabaseUrl.replace(/\/+$/, '');
    const key = String(workshop.supabaseAnonKey).trim();
    const res = await fetch(
      `${base}/rest/v1/whatsapp_messages?select=*&order=created_at.asc&limit=100`,
      {
        headers: {
          apikey: key,
          ...(key.startsWith('eyJ') ? { Authorization: `Bearer ${key}` } : {}),
        },
      }
    );
    if (!res.ok) throw new Error(`Supabase REST HTTP ${res.status}`);
    return res.json();
  },
};
// Convierte DataURL (incluyendo PDF nativo e imágenes/SVG) a formato compatible con Gemini Vision API
async function convertDataUrlToGeminiMedia(dataUrl) {
  if (!dataUrl) throw new Error('No hay archivo de plano cargado.');
  if (dataUrl.startsWith('data:application/pdf;base64,')) {
    return { mimeType: 'application/pdf', data: dataUrl.split(',')[1] };
  }
  if (dataUrl.startsWith('data:image/png;base64,')) {
    return { mimeType: 'image/png', data: dataUrl.split(',')[1] };
  }
  if (dataUrl.startsWith('data:image/jpeg;base64,') || dataUrl.startsWith('data:image/webp;base64,')) {
    const [header, data] = dataUrl.split(',');
    const mimeType = header.match(/data:(.*?);/)?.[1] || 'image/jpeg';
    return { mimeType, data };
  }
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width || 640;
      canvas.height = img.height || 400;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const pngUrl = canvas.toDataURL('image/png');
      resolve({ mimeType: 'image/png', data: pngUrl.split(',')[1] });
    };
    img.onerror = () => reject(new Error('No se pudo convertir el plano a formato compatible con Gemini.'));
    img.src = dataUrl;
  });
}

// Lista los modelos Gemini activos disponibles para la API Key del usuario
async function fetchAvailableGeminiModels(apiKey) {
  const cleanKey = (apiKey || '').trim();
  if (!cleanKey) throw new Error('Ingresa primero tu API Key de Gemini.');
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(cleanKey)}`
  );
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody?.error?.message || `Error HTTP ${res.status} al listar modelos`);
  }
  const data = await res.json();
  const models = (data.models || [])
    .filter(
      (m) =>
        Array.isArray(m.supportedGenerationMethods) &&
        m.supportedGenerationMethods.includes('generateContent') &&
        String(m.name || '').includes('gemini')
    )
    .map((m) => {
      const id = String(m.name).replace(/^models\//, '');
      return { id, label: m.displayName ? `${id} — ${m.displayName}` : id };
    });
  return models;
}

// Llamada real a Google Gemini Vision API para analizar planos mecánicos
async function analyzeBlueprintWithGemini(apiKey, model, dataUrl, extraPrompt = '') {
  const cleanKey = (apiKey || '').trim();
  if (!cleanKey) {
    throw new Error('Falta tu API Key de Gemini.');
  }

  const imagePayload = await convertDataUrlToGeminiMedia(dataUrl);
  const validMaterialIds = MATERIALS_CATALOG.map((m) => m.id).join(', ');
  const validMethodIds = MACHINING_METHODS.map((m) => m.id).join(', ');

  const prompt = `Eres un ingeniero mecánico senior especialista en talleres metalmecánicos colombianos (CNC, mecanizado convencional y soldadura industrial).
Analiza esta imagen de plano o bosquejo técnico y devuelve ÚNICAMENTE un objeto JSON válido (sin markdown, sin texto adicional) con esta estructura exacta:
{
  "partName": "nombre técnico descriptivo de la pieza en español",
  "shape": "cylindrical" | "tubular" | "rectangular",
  "diameter": numero_en_mm,
  "length": numero_en_mm,
  "width": numero_en_mm,
  "height": numero_en_mm,
  "innerDiameter": numero_en_mm_o_0,
  "materialId": "uno de: ${validMaterialIds}",
  "toleranceId": "std" | "prec" | "ultra",
  "finishId": "ra32" | "ra16" | "ra08" | "ra04",
  "quantity": numero_entero_sugerido_min_1,
  "removalPercent": numero_entre_10_y_70,
  "holesCount": numero_entero,
  "weldLengthCm": numero_en_cm_o_0,
  "weldPasses": numero_entero_1_a_4,
  "complexity": numero_entre_0.9_y_2.0,
  "methods": ["subconjunto de: ${validMethodIds}"],
  "confidence": numero_entre_75_y_99,
  "aiNotes": "resumen técnico en español de cotas, barrenos, roscas, tolerancias y ruta recomendada"
}
${extraPrompt ? `Contexto adicional del cotizador: ${extraPrompt}` : ''}`;

  const callModel = async (targetModel) => {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      targetModel
    )}:generateContent?key=${encodeURIComponent(cleanKey)}`;

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              {
                inline_data: {
                  mime_type: imagePayload.mimeType,
                  data: imagePayload.data,
                },
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
        },
      }),
    });
    return res;
  };

  let activeModel =
    !model || DEPRECATED_GEMINI_MODELS.includes(model) ? 'gemini-3.8-flash' : model;
  let res = await callModel(activeModel);

  // Fallback automático si el modelo configurado fue retirado o no está disponible
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    const msg = errBody?.error?.message || `Error HTTP ${res.status} en Gemini API`;
    const isModelUnavailable =
      res.status === 404 ||
      /no longer available|not found|not supported/i.test(msg);

    if (isModelUnavailable && activeModel !== 'gemini-3.8-flash') {
      activeModel = 'gemini-3.8-flash';
      res = await callModel(activeModel);
      if (!res.ok) {
        const retryBody = await res.json().catch(() => ({}));
        throw new Error(retryBody?.error?.message || msg);
      }
    } else {
      throw new Error(msg);
    }
  }

  const json = await res.json();
  const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  const cleaned = rawText.replace(/```json/gi, '').replace(/```/g, '').trim();
  const parsed = JSON.parse(cleaned);

  const safeShape = ['cylindrical', 'tubular', 'rectangular'].includes(parsed.shape)
    ? parsed.shape
    : 'rectangular';
  const safeMaterial = MATERIALS_CATALOG.some((m) => m.id === parsed.materialId)
    ? parsed.materialId
    : 'sae1045';
  const safeMethods = Array.isArray(parsed.methods)
    ? parsed.methods.filter((id) => MACHINING_METHODS.some((m) => m.id === id))
    : ['milling3', 'drilling'];

  return {
    resolvedModel: activeModel,
    partName: parsed.partName || 'Pieza Analizada con Gemini IA',
    shape: safeShape,
    diameter: Math.max(5, Number(parsed.diameter) || 80),
    length: Math.max(5, Number(parsed.length) || 120),
    width: Math.max(5, Number(parsed.width) || 80),
    height: Math.max(5, Number(parsed.height) || 40),
    innerDiameter: Math.max(0, Number(parsed.innerDiameter) || 0),
    materialId: safeMaterial,
    toleranceId: TOLERANCE_LEVELS.some((t) => t.id === parsed.toleranceId) ? parsed.toleranceId : 'prec',
    finishId: SURFACE_FINISHES.some((f) => f.id === parsed.finishId) ? parsed.finishId : 'ra16',
    quantity: Math.max(1, Math.round(Number(parsed.quantity) || 1)),
    removalPercent: Math.min(75, Math.max(5, Number(parsed.removalPercent) || 30)),
    holesCount: Math.max(0, Math.round(Number(parsed.holesCount) || 4)),
    weldLengthCm: Math.max(0, Number(parsed.weldLengthCm) || 0),
    weldPasses: Math.max(1, Math.min(5, Math.round(Number(parsed.weldPasses) || 1))),
    complexity: Math.min(2.2, Math.max(0.85, Number(parsed.complexity) || 1.2)),
    methods: safeMethods.length > 0 ? safeMethods : ['milling3'],
    confidence: Math.min(99.5, Math.max(70, Number(parsed.confidence) || 93.5)),
    aiNotes:
      parsed.aiNotes ||
      'Gemini Vision extrajo geometría y ruta sugerida de fabricación. Verifica cotas críticas antes de emitir PDF.',
  };
}

// ============================================================================
// CAPA 2: MOTOR DE CÁLCULO DE INGENIERÍA E INTELIGENCIA CENTRALIZADA
// ============================================================================

// ============================================================================
// CAPA 1: COMPONENTES PRESENTACIONALES (STRIPE / LINEAR STYLE)
// ============================================================================

function WorkshopBrandBadge({ workshop, compact = false }) {
  return (
    <div className={`flex items-center gap-3 ${compact ? 'justify-center' : ''}`}>
      <div className="h-9 w-9 shrink-0 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm overflow-hidden border border-indigo-500/30">
        {workshop.logoUrl ? (
          <img src={workshop.logoUrl} alt={workshop.name} className="h-full w-full object-cover bg-white" />
        ) : workshop.logoPreset === 'wrench' ? (
          <Wrench className="h-5 w-5" />
        ) : workshop.logoPreset === 'layers' ? (
          <Layers className="h-5 w-5" />
        ) : (
          <Cpu className="h-5 w-5" />
        )}
      </div>
      {!compact && (
        <div className="min-w-0">
          <div className="text-sm font-semibold text-slate-900 truncate tracking-tight">
            {workshop.name}
          </div>
          <div className="text-[11px] text-slate-500 truncate">{workshop.tagline}</div>
        </div>
      )}
    </div>
  );
}

function KpiCard({ title, value, delta, positive, icon: Icon, subtitle }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md hover:border-slate-300/80 transition-all duration-200 group">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{title}</p>
          <p className="mt-2 text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">{value}</p>
        </div>
        <div className="h-10 w-10 rounded-lg bg-slate-50 border border-slate-200/80 flex items-center justify-center text-slate-600 group-hover:bg-indigo-50 group-hover:text-indigo-600 group-hover:border-indigo-200 transition-colors shrink-0">
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
            positive
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/70'
              : 'bg-rose-50 text-rose-700 border border-rose-200/70'
          }`}
        >
          {positive ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
          {delta}
        </span>
        <span className="text-xs text-slate-400 truncate">{subtitle}</span>
      </div>
    </div>
  );
}

function CustomRevenueTooltip({ active, payload, label, currency }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-slate-900 text-white px-3.5 py-2.5 rounded-lg shadow-xl border border-slate-700/80 text-xs">
      <p className="font-semibold text-slate-200 mb-1.5">{label} 2026</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-4 py-0.5">
          <span className="flex items-center gap-1.5 text-slate-300">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
            {entry.name}:
          </span>
          <span className="font-semibold text-white">{formatCurrency(entry.value, currency)}</span>
        </div>
      ))}
    </div>
  );
}

function CustomPieTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0];
  return (
    <div className="bg-slate-900 text-white px-3 py-2 rounded-lg shadow-lg border border-slate-700 text-xs">
      <span className="font-medium">{item.name}: </span>
      <span className="font-bold text-indigo-300">{item.value} leads</span>
    </div>
  );
}

// ============================================================================
// APLICACIÓN PRINCIPAL EN UN SOLO ARCHIVO FUNCIONAL
// ============================================================================

export default function App() {
  const [authSession, setAuthSession] = useState(() => AuthService.loadSession());
  const [offlineDemoMode, setOfflineDemoMode] = useState(false);
  const [cloudSyncState, setCloudSyncState] = useState('idle'); // 'idle' | 'syncing' | 'synced' | 'error'
  const cloudReadyRef = useRef(false);

  const isSuperadmin = AuthService.isSuperadmin(authSession?.user?.email);

  const storageScopeId = authSession?.user?.id || (offlineDemoMode ? 'demo' : '');
  const initialSaved = useMemo(() => DbAdapter.load(storageScopeId), [storageScopeId]);

  // Merge seguro + migración automática de modelos Gemini retirados
  const [workshop, setWorkshop] = useState(() => {
    const merged = {
      ...DEFAULT_WORKSHOP,
      ...(initialSaved?.workshop || {}),
    };
    if (DEPRECATED_GEMINI_MODELS.includes(merged.geminiModel)) {
      merged.geminiModel = 'gemini-3.8-flash';
    }
    return merged;
  });

  const [subscriptionInfo, setSubscriptionInfo] = useState(null);

  useEffect(() => {
    let active = true;
    if (!authSession?.user?.id) {
      setSubscriptionInfo(null);
      return;
    }
    const checkSub = async () => {
      try {
        const sub = await AuthService.getWorkshopSubscription(
          workshop.supabaseUrl || SAAS_SUPABASE_URL,
          workshop.supabaseAnonKey || SAAS_SUPABASE_ANON,
          authSession.access_token,
          authSession.user.id,
          authSession.user.email
        );
        if (active) {
          setSubscriptionInfo(sub);
        }
      } catch {
        if (active) {
          setSubscriptionInfo({ status: isSuperadmin ? 'active' : 'pending_approval', isSuperadmin });
        }
      }
    };
    checkSub();
    return () => {
      active = false;
    };
  }, [authSession?.user?.id, authSession?.access_token, workshop.supabaseUrl, workshop.supabaseAnonKey, isSuperadmin]);
  const [availableGeminiModels, setAvailableGeminiModels] = useState(DEFAULT_GEMINI_MODELS);
  const [loadingGeminiModels, setLoadingGeminiModels] = useState(false);
  const [clients, setClients] = useState(() =>
    initialSaved?.clients ? initialSaved.clients : authSession ? [] : INITIAL_CLIENTS
  );
  const [quotes, setQuotes] = useState(() =>
    initialSaved?.quotes ? initialSaved.quotes : authSession ? [] : INITIAL_QUOTES
  );
  const [whatsappChats, setWhatsappChats] = useState(() => {
    if (Array.isArray(initialSaved?.whatsappChats)) return initialSaved.whatsappChats;
    return authSession ? [] : INITIAL_WHATSAPP_CHATS;
  });
  const [activeChatId, setActiveChatId] = useState(
    () =>
      (Array.isArray(initialSaved?.whatsappChats) && initialSaved.whatsappChats[0]?.id) ||
      (authSession ? '' : INITIAL_WHATSAPP_CHATS[0].id)
  );
  const [chatSearch, setChatSearch] = useState('');
  const [chatFilter, setChatFilter] = useState('all'); // 'all' | 'unread' | 'blueprints'
  const [chatReplyText, setChatReplyText] = useState('');
  const [waSyncing, setWaSyncing] = useState(false);
  const [evoStatus, setEvoStatus] = useState({
    loading: false,
    state: '',
    qrBase64: '',
    pairingCode: '',
    error: '',
  });

  // Auto-enlace del puente WhatsApp integrado cuando corre dentro del instalador Desktop (.exe)
  useEffect(() => {
    if (!DESKTOP_BRIDGE?.isElectron || !DESKTOP_BRIDGE.bridgeUrl) return;
    setWorkshop((prev) => {
      const needsMode = prev.whatsappMode === 'simulator' && !prev.waEvolutionUrl;
      const isLocalEvo =
        prev.whatsappMode === 'evolution' &&
        (!prev.waEvolutionUrl || prev.waEvolutionUrl.startsWith('http://127.0.0.1:') || prev.waEvolutionUrl.startsWith('http://localhost:'));
      if (!needsMode && !isLocalEvo) return prev;
      return {
        ...prev,
        whatsappMode: 'evolution',
        waEvolutionUrl: DESKTOP_BRIDGE.bridgeUrl,
        waEvolutionInstance: prev.waEvolutionInstance || buildWorkshopInstanceSlug(prev),
        waEvolutionApiKey: prev.waEvolutionApiKey || DESKTOP_BRIDGE.bridgeKey,
      };
    });
  }, []);

  // UI & Navegación
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [toast, setToast] = useState(null);

  // PWA
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isAppInstalled, setIsAppInstalled] = useState(false);

  // Clientes (CRM)
  const [clientSearch, setClientSearch] = useState('');
  const [clientStatusFilter, setClientStatusFilter] = useState('Todos');
  const [clientModalOpen, setClientModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);

  // Pipeline Kanban
  const [draggedClientId, setDraggedClientId] = useState(null);
  const [dragOverStage, setDragOverStage] = useState(null);

  // Cotizador IA, Materiales Colombia, Convencional, CNC, Soldaduras y Apartados
  const [quoterSection, setQuoterSection] = useState('all'); // 'all' | 'gemini' | 'material' | 'processes' | 'commercial'
  const [methodTab, setMethodTab] = useState('all'); // 'all' | 'cnc' | 'conventional' | 'welding'
  const [materialCategoryFilter, setMaterialCategoryFilter] = useState('Todas');
  const [showGeminiQuickModal, setShowGeminiQuickModal] = useState(false);
  const [showApiKeyPlain, setShowApiKeyPlain] = useState(false);

  const [quoteDraft, setQuoteDraft] = useState({
    clientId: (initialSaved?.clients || INITIAL_CLIENTS)[0]?.id || 'cli-1',
    partName: SAMPLE_BLUEPRINTS[0].title,
    blueprintCode: SAMPLE_BLUEPRINTS[0].code,
    blueprintImage: SAMPLE_BLUEPRINTS[0].svgPreview,
    blueprintMimeType: 'image/svg+xml',
    blueprintFileName: 'Brida_SAE_B_125.svg',
    shape: SAMPLE_BLUEPRINTS[0].shape,
    length: SAMPLE_BLUEPRINTS[0].length,
    width: SAMPLE_BLUEPRINTS[0].width,
    height: SAMPLE_BLUEPRINTS[0].height,
    diameter: SAMPLE_BLUEPRINTS[0].diameter,
    innerDiameter: SAMPLE_BLUEPRINTS[0].innerDiameter,
    allowanceLengthMm: 6,
    allowanceRadialMm: 4,
    cutScrapPercent: 8,
    materialId: SAMPLE_BLUEPRINTS[0].materialId,
    overrideCostPerKg: '',
    clientSuppliedMaterial: false,
    customMaterialName: 'Acero Especial Cliente',
    customMaterialStandard: 'ASTM / DIN',
    customDensity: 7.85,
    customMachinability: 0.7,
    customCostPerKg: 18000,
    toleranceId: SAMPLE_BLUEPRINTS[0].toleranceId,
    finishId: SAMPLE_BLUEPRINTS[0].finishId,
    quantity: SAMPLE_BLUEPRINTS[0].quantity,
    removalPercent: SAMPLE_BLUEPRINTS[0].removalPercent,
    complexity: SAMPLE_BLUEPRINTS[0].complexity,
    holesCount: SAMPLE_BLUEPRINTS[0].holesCount,
    weldLengthCm: SAMPLE_BLUEPRINTS[0].weldLengthCm,
    weldPasses: SAMPLE_BLUEPRINTS[0].weldPasses,
    weldFiller: 'ER70S-6 (Acero al Carbono)',
    weldGas: 'Mezcla Ar 80% / CO2 20%',
    weldPrep: 'Bisel V 60° + Limpieza mecánica',
    methods: SAMPLE_BLUEPRINTS[0].methods,
    processOverrides: {},
    extraCost: 0,
    shippingCost: 0,
    discountPercent: 0,
    customMarginPercent: '',
    taxExempt: false,
    manualDeliveryDays: '',
    paymentTerms: '50% anticipo para material, 50% contra entrega en planta',
    commercialNotes: 'Cotización sujeta a verificación final de plano 2D/3D y disponibilidad de material.',
    geminiExtraPrompt: '',
    aiNotes: SAMPLE_BLUEPRINTS[0].aiNotes,
    aiProviderUsed: 'Simulación Local',
    folio: 'COT-CO-2026-042',
  });

  const [isAiScanning, setIsAiScanning] = useState(false);
  const [aiScanStep, setAiScanStep] = useState('');
  const [aiConfidence, setAiConfidence] = useState(96.4);
  const [aiError, setAiError] = useState('');

  // Modales PDF y WhatsApp
  const [pdfModalOpen, setPdfModalOpen] = useState(false);
  const [waModalClient, setWaModalClient] = useState(null);
  const [waCustomMessage, setWaCustomMessage] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [showSqlSchema, setShowSqlSchema] = useState(false);

  const blueprintInputRef = useRef(null);
  const logoInputRef = useRef(null);
  const importJsonRef = useRef(null);
  const chatAttachmentInputRef = useRef(null);
  const chatMessagesEndRef = useRef(null);

  // Persistencia optimista local (aislada por usuario/taller)
  useEffect(() => {
    if (!authSession && !offlineDemoMode) return;
    DbAdapter.save({ workshop, clients, quotes, whatsappChats }, storageScopeId);
  }, [workshop, clients, quotes, whatsappChats, storageScopeId, authSession, offlineDemoMode]);

  // Carga inicial desde Supabase cuando el administrador inicia sesión
  useEffect(() => {
    if (!authSession?.user?.id) {
      cloudReadyRef.current = false;
      return undefined;
    }
    let cancelled = false;
    (async () => {
      setCloudSyncState('syncing');
      try {
        let activeSession = authSession;
        if (activeSession.expires_at && Date.now() > activeSession.expires_at - 60000) {
          const refreshed = await AuthService.refreshSession(
            workshop.supabaseUrl,
            workshop.supabaseAnonKey,
            activeSession.refresh_token
          );
          if (refreshed && !cancelled) {
            activeSession = refreshed;
            setAuthSession(refreshed);
          }
        }
        const pulled = await DbAdapter.pullFromSupabase(workshop, activeSession);
        if (cancelled) return;
        if (pulled.workshopPatch) {
          setWorkshop((prev) => ({
            ...prev,
            ...pulled.workshopPatch,
            cloudConnected: true,
          }));
        } else if (activeSession.user.workshopName) {
          setWorkshop((prev) => ({
            ...prev,
            name: activeSession.user.workshopName,
            email: prev.email || activeSession.user.email || '',
            cloudConnected: true,
          }));
        }
        setClients(pulled.clients);
        setQuotes(pulled.quotes);
        cloudReadyRef.current = true;
        setCloudSyncState('synced');
      } catch {
        if (!cancelled) {
          cloudReadyRef.current = true;
          setCloudSyncState('error');
        }
      }
    })();
  return () => {
      cancelled = true;
    };
  }, [authSession?.user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-sincronización en segundo plano hacia Supabase ante cualquier cambio en el CRM
  useEffect(() => {
    if (!authSession?.user?.id || !cloudReadyRef.current) return undefined;
    const timer = setTimeout(async () => {
      setCloudSyncState('syncing');
      try {
        await DbAdapter.syncToSupabase(workshop, { clients, quotes }, authSession);
        setCloudSyncState('synced');
      } catch {
        setCloudSyncState('error');
      }
    }, 1500);
  return () => clearTimeout(timer);
  }, [workshop, clients, quotes, authSession]);

  // Lista derivada para compatibilidad con Dashboard e Inteligencia Centralizada
  const whatsappInbox = useMemo(
    () =>
      whatsappChats
        .filter((chat) =>
          chat.messages.some((m) => m.direction === 'in' && (m.attachment || chat.unreadCount > 0))
        )
        .map((chat) => {
          const lastMsg = [...chat.messages].reverse().find((m) => m.direction === 'in') || chat.messages[chat.messages.length - 1];
          const lastAttachment = [...chat.messages].reverse().find((m) => m.attachment)?.attachment;
          return {
            id: chat.id,
            chatId: chat.id,
            sender: chat.contactName,
            company: chat.company,
            phone: chat.phone,
            time: chat.lastMessageAt,
            message: lastMsg?.text || '',
            attachment: lastAttachment || null,
            blueprintId: lastAttachment?.blueprintPresetId || 'bp-brida',
            unread: chat.unreadCount > 0,
          };
        }),
    [whatsappChats]
  );

  const notify = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 3000 ? null : prev));
    }, 3300);
  }, []);

  // Sincronización en tiempo real con Evolution API o Meta Cloud API + Supabase
  const syncWhatsAppRealTime = useCallback(
    async (focusRemoteJid = null, showToast = false) => {
      if (workshop.whatsappMode === 'evolution') {
        if (!workshop.waEvolutionUrl || !workshop.waEvolutionInstance) return 0;
        const evoChats = await WhatsAppService.fetchEvolutionChatsAndMessages(
          workshop,
          focusRemoteJid
        );
        if (evoChats.length === 0) return 0;
        setWhatsappChats((prev) => {
          const merged = [...prev];
          evoChats.forEach((ec) => {
            const idx = merged.findIndex(
              (c) => sanitizePhoneForWhatsApp(c.phone) === sanitizePhoneForWhatsApp(ec.phone)
            );
            if (idx === -1) {
              merged.unshift({ ...ec, clientId: '' });
            } else {
              const existingMsgs = merged[idx].messages || [];
              const existingMap = new Map(existingMsgs.map((m) => [m.id, m]));
              ec.messages.forEach((m) => {
                const old = existingMap.get(m.id);
                if (!old) {
                  existingMsgs.push(m);
                } else if (old.attachment?.dataUrl && m.attachment && !m.attachment.dataUrl) {
                  // Conservar Base64 ya descargado
                  m.attachment.dataUrl = old.attachment.dataUrl;
                }
              });
              merged[idx] = {
                ...merged[idx],
                remoteJid: ec.remoteJid,
                contactName:
                  merged[idx].contactName === `+${ec.phone}` ? ec.contactName : merged[idx].contactName,
                lastMessageAt: ec.lastMessageAt || merged[idx].lastMessageAt,
                unreadCount: Math.max(merged[idx].unreadCount || 0, ec.unreadCount || 0),
                messages: existingMsgs,
              };
            }
          });
          return merged;
        });
        if (showToast) notify(`Evolution API sincronizado (${evoChats.length} chats).`);
        return evoChats.length;
      }

      if (workshop.whatsappMode === 'cloud_api' && workshop.supabaseUrl && workshop.supabaseAnonKey) {
        const rows = await WhatsAppService.fetchSupabaseMessages(workshop);
        if (!Array.isArray(rows) || rows.length === 0) return 0;
        setWhatsappChats((prev) => {
          const updated = [...prev];
          rows.forEach((row) => {
            const phone = sanitizePhoneForWhatsApp(row.phone);
            let idx = updated.findIndex((c) => sanitizePhoneForWhatsApp(c.phone) === phone);
            const msgObj = {
              id: `sb-${row.id}`,
              direction: row.direction === 'out' ? 'out' : 'in',
              time: new Date(row.created_at).toLocaleTimeString('es-CO', {
                hour: '2-digit',
                minute: '2-digit',
              }),
              text: row.message_text || '',
              attachment: row.media_url
                ? {
                    kind: row.media_kind === 'pdf' ? 'pdf' : 'image',
                    name: row.media_name || (row.media_kind === 'pdf' ? 'Plano.pdf' : 'Plano.jpg'),
                    mimeType: row.media_kind === 'pdf' ? 'application/pdf' : 'image/jpeg',
                    dataUrl: row.media_url,
                  }
                : undefined,
            };
            if (idx === -1) {
              updated.unshift({
                id: `chat-${phone}`,
                clientId: row.client_id || '',
                contactName: row.contact_name || `Contacto +${phone}`,
                company: row.contact_name || 'Cliente WhatsApp',
                city: 'Colombia',
                phone,
                unreadCount: row.direction === 'in' ? 1 : 0,
                lastMessageAt: msgObj.time,
                messages: [msgObj],
              });
            } else if (!updated[idx].messages.some((m) => m.id === msgObj.id)) {
              updated[idx] = {
                ...updated[idx],
                unreadCount:
                  row.direction === 'in' ? updated[idx].unreadCount + 1 : updated[idx].unreadCount,
                lastMessageAt: msgObj.time,
                messages: [...updated[idx].messages, msgObj],
              };
            }
          });
          return updated;
        });
        if (showToast) notify(`Supabase sincronizado (${rows.length} registros).`);
        return rows.length;
      }

      return 0;
    },
    [
      workshop,
      notify,
    ]
  );

  // Polling automático en segundo plano cuando hay Evolution API o Meta Cloud + Supabase
  useEffect(() => {
    const evoReady =
      workshop.whatsappMode === 'evolution' && workshop.waEvolutionUrl && workshop.waEvolutionInstance;
    const cloudReady =
      workshop.whatsappMode === 'cloud_api' && workshop.supabaseUrl && workshop.supabaseAnonKey;
    if (!evoReady && !cloudReady) return undefined;

    const runPoll = async () => {
      try {
        await syncWhatsAppRealTime(null, false);
      } catch {
        // Silencioso en polling para no interrumpir la UI
      }
    };
    runPoll();
    const timer = setInterval(runPoll, Math.max(4, Number(workshop.waPollSeconds) || 8) * 1000);
  return () => clearInterval(timer);
  }, [
    workshop.whatsappMode,
    workshop.waEvolutionUrl,
    workshop.waEvolutionInstance,
    workshop.supabaseUrl,
    workshop.supabaseAnonKey,
    workshop.waPollSeconds,
    syncWhatsAppRealTime,
  ]);

  // PWA beforeinstallprompt
  useEffect(() => {
    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const handleInstalled = () => {
      setIsAppInstalled(true);
      setDeferredPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);
    if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) {
      setIsAppInstalled(true);
    }
  return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  // Cálculos memoizados de ingeniería (Capa 2)
  const quoteCalc = useMemo(
    () => calculateMachiningQuote(quoteDraft, workshop),
    [quoteDraft, workshop]
  );

  // Inteligencia Centralizada (Capa 2/3)
  const centralIntel = useMemo(
    () => computeCentralizedIntelligence({ clients, quotes, workshop, quoteDraft, quoteCalc }),
    [clients, quotes, workshop, quoteDraft, quoteCalc]
  );

  // Métricas reactivas del Dashboard (100% reales desde clientes y cotizaciones)
  const dashboardMetrics = useMemo(() => {
    const wonLeadsValue = clients
      .filter((c) => c.stage === 'ganado')
      .reduce((sum, c) => sum + (Number(c.estimatedValue) || 0), 0);
    const approvedQuotesValue = quotes
      .filter((q) => q.status === 'Aprobada' || q.status === 'En Producción')
      .reduce((sum, q) => sum + (Number(q.totalAmount) || 0), 0);
    const totalQuotedValue = quotes.reduce((sum, q) => sum + (Number(q.totalAmount) || 0), 0);
    const totalRevenue = approvedQuotesValue > 0 ? approvedQuotesValue : wonLeadsValue || totalQuotedValue;

    const totalLeads = clients.length;
    const wonCount = clients.filter((c) => c.stage === 'ganado' || c.status === 'Activo').length;
    const conversionRate = totalLeads > 0 ? ((wonCount / totalLeads) * 100).toFixed(1) : '0.0';
    const openTickets =
      clients.filter((c) => c.stage !== 'ganado' && c.stage !== 'perdido').length +
      whatsappInbox.filter((w) => w.unread).length;

    const monthLabels = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const now = new Date();
    const monthlyMap = new Map();
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      monthlyMap.set(key, { month: monthLabels[d.getMonth()], ingresos: 0, cotizado: 0 });
    }
    quotes.forEach((q) => {
      const key = String(q.date || '').slice(0, 7);
      const bucket = monthlyMap.get(key);
      if (bucket) {
        const amt = Number(q.totalAmount) || 0;
        bucket.cotizado += amt;
        if (q.status === 'Aprobada' || q.status === 'En Producción' || q.status === 'Cotizada PDF') {
          bucket.ingresos += amt;
        }
      }
    });
    const monthlySeries = Array.from(monthlyMap.values());

    const sourceMap = {};
    clients.forEach((c) => {
      const src = c.source || 'WhatsApp Directo';
      sourceMap[src] = (sourceMap[src] || 0) + 1;
    });
    const sourceSeries = Object.entries(sourceMap).map(([name, value]) => ({ name, value }));

    return {
      totalRevenue,
      totalLeads,
      conversionRate,
      openTickets,
      monthlySeries,
      sourceSeries,
    };
  }, [clients, quotes, whatsappInbox]);

  const filteredClients = useMemo(() => {
    const q = clientSearch.trim().toLowerCase();
    return clients.filter((c) => {
      const matchesStatus = clientStatusFilter === 'Todos' || c.status === clientStatusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
  return (
        c.name.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        (c.city || '').toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        (c.lastPart || '').toLowerCase().includes(q) ||
        (c.source || '').toLowerCase().includes(q)
      );
    });
  }, [clients, clientSearch, clientStatusFilter]);

  const materialCategories = useMemo(
    () => ['Todas', ...Array.from(new Set(MATERIALS_CATALOG.map((m) => m.category)))],
    []
  );

  const filteredMaterials = useMemo(
    () =>
      materialCategoryFilter === 'Todas'
        ? MATERIALS_CATALOG
        : MATERIALS_CATALOG.filter((m) => m.category === materialCategoryFilter),
    [materialCategoryFilter]
  );

  const navigateTo = useCallback((tab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  }, []);

  // Ejecución de Análisis de Plano con Gemini API Real (soporta Imagen y PDF nativo)
  const executeBlueprintAnalysis = useCallback(
    async (
      mediaUrlOverride = null,
      preset = null,
      titleOverride = null,
      mimeTypeOverride = null,
      fileNameOverride = null
    ) => {
      const targetMedia = mediaUrlOverride || preset?.svgPreview || quoteDraft.blueprintImage;
      const resolvedMime =
        mimeTypeOverride ||
        (targetMedia?.startsWith('data:application/pdf') ? 'application/pdf' : 'image/png');
      setAiError('');
      setIsAiScanning(true);

      if (workshop.geminiApiKey && targetMedia) {
        try {
          setAiScanStep(
            resolvedMime === 'application/pdf'
              ? `Enviando plano PDF a Google Gemini (${workshop.geminiModel})...`
              : `Enviando plano a Google Gemini (${workshop.geminiModel})...`
          );
          const geminiResult = await analyzeBlueprintWithGemini(
            workshop.geminiApiKey,
            workshop.geminiModel,
            targetMedia,
            quoteDraft.geminiExtraPrompt
          );

          if (geminiResult.resolvedModel && geminiResult.resolvedModel !== workshop.geminiModel) {
            setWorkshop((p) => ({ ...p, geminiModel: geminiResult.resolvedModel }));
          }
          setQuoteDraft((prev) => ({
            ...prev,
            partName: titleOverride || geminiResult.partName,
            blueprintImage: targetMedia,
            blueprintMimeType: resolvedMime,
            blueprintFileName: fileNameOverride || titleOverride || prev.blueprintFileName,
            blueprintCode: preset?.code || `GEM-${Math.floor(100 + Math.random() * 899)}`,
            shape: geminiResult.shape,
            diameter: geminiResult.diameter,
            length: geminiResult.length,
            width: geminiResult.width,
            height: geminiResult.height,
            innerDiameter: geminiResult.innerDiameter,
            materialId: geminiResult.materialId,
            overrideCostPerKg: '',
            toleranceId: geminiResult.toleranceId,
            finishId: geminiResult.finishId,
            quantity: geminiResult.quantity,
            removalPercent: geminiResult.removalPercent,
            holesCount: geminiResult.holesCount,
            weldLengthCm: geminiResult.weldLengthCm,
            weldPasses: geminiResult.weldPasses,
            complexity: geminiResult.complexity,
            methods: geminiResult.methods,
            processOverrides: {},
            aiNotes: geminiResult.aiNotes,
            aiProviderUsed: `Gemini Live (${geminiResult.resolvedModel || workshop.geminiModel})`,
          }));
          setAiConfidence(geminiResult.confidence);
          setIsAiScanning(false);
          setAiScanStep('');
          notify('Análisis ejecutado con Gemini Vision API.');
          return;
        } catch (err) {
          setAiError(err.message || 'Error consultando Gemini API.');
          setIsAiScanning(false);
          setAiScanStep('');
          notify(`Gemini API: ${err.message}`, 'error');
          return;
        }
      }

      // Fallback local cuando no hay API Key configurada
      setAiScanStep('Analizando cotas, stock bruto y procesos CNC/Convencional/Soldadura...');
      setTimeout(() => {
        if (preset) {
          setQuoteDraft((prev) => ({
            ...prev,
            partName: preset.title,
            blueprintCode: preset.code,
            blueprintImage: mediaUrlOverride || preset.svgPreview,
            blueprintMimeType: resolvedMime,
            blueprintFileName: fileNameOverride || `${preset.code}.svg`,
            shape: preset.shape,
            length: preset.length,
            width: preset.width,
            height: preset.height,
            diameter: preset.diameter,
            innerDiameter: preset.innerDiameter,
            materialId: preset.materialId,
            overrideCostPerKg: '',
            toleranceId: preset.toleranceId,
            finishId: preset.finishId,
            quantity: preset.quantity,
            removalPercent: preset.removalPercent,
            complexity: preset.complexity,
            holesCount: preset.holesCount,
            weldLengthCm: preset.weldLengthCm,
            weldPasses: preset.weldPasses,
            methods: preset.methods,
            processOverrides: {},
            aiNotes: preset.aiNotes,
            aiProviderUsed: 'Simulación Local (sin API Key)',
          }));
          setAiConfidence(96.8);
        } else if (mediaUrlOverride) {
          const isPdf = resolvedMime === 'application/pdf';
          const isCyl = isPdf || Math.random() > 0.45;
          setQuoteDraft((prev) => ({
            ...prev,
            partName: titleOverride ? titleOverride.replace(/\.[^/.]+$/, '') : 'Pieza desde Plano',
            blueprintCode: `LOC-${Math.floor(100 + Math.random() * 899)}`,
            blueprintImage: mediaUrlOverride,
            blueprintMimeType: resolvedMime,
            blueprintFileName: fileNameOverride || titleOverride || 'Plano_adjunto',
            shape: isCyl ? 'cylindrical' : 'rectangular',
            diameter: isCyl ? 90 : 80,
            length: isCyl ? 140 : 150,
            width: 90,
            height: 45,
            innerDiameter: 0,
            materialId: isCyl ? 'sae4140' : 'a36',
            overrideCostPerKg: '',
            methods: isCyl ? ['turning', 'drilling'] : ['milling3', 'weld_mig', 'drilling'],
            weldLengthCm: isCyl ? 0 : 28,
            processOverrides: {},
            aiNotes: isPdf
              ? 'Plano PDF cargado en el cotizador. Ingresa tu Gemini API Key para lectura real de tablas, cotas y notas del PDF.'
              : 'Análisis local aplicado sobre imagen adjunta. Ingresa tu Gemini API Key para lectura real de cotas GD&T.',
            aiProviderUsed: 'Simulación Local (sin API Key)',
          }));
          setAiConfidence(92.4);
        }
        setIsAiScanning(false);
        setAiScanStep('');
        notify('Plano analizado en modo local. Configura Gemini API para visión real.', 'info');
      }, 850);
    },
    [workshop.geminiApiKey, workshop.geminiModel, quoteDraft.blueprintImage, quoteDraft.geminiExtraPrompt, notify]
  );

  const handleBlueprintUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const isImg = file.type.startsWith('image/');
    if (!isPdf && !isImg) {
      setAiError('Sube una imagen (PNG, JPG, WEBP) o un plano en PDF para analizarlo con Gemini IA.');
      notify('Formato no compatible para visión IA (usa PNG, JPG, WEBP o PDF).', 'info');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      executeBlueprintAnalysis(
        String(reader.result),
        null,
        file.name,
        isPdf ? 'application/pdf' : file.type,
        file.name
      );
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Guardar cotización y actualizar CRM + Kanban + Dashboard
  const handleSaveQuote = () => {
    const selectedClient = clients.find((c) => c.id === quoteDraft.clientId) || clients[0];
    const snapshot = { ...quoteDraft };
    if (snapshot.blueprintImage && snapshot.blueprintImage.length > 180000) {
      snapshot.blueprintImage = '';
    }
    const newQuote = {
      id: `q-${Date.now()}`,
      folio: quoteDraft.folio,
      clientId: selectedClient?.id || '',
      clientName: selectedClient?.name || 'Cliente General',
      company: selectedClient?.company || '',
      partName: quoteDraft.partName,
      materialId: quoteDraft.materialId,
      materialName: quoteCalc.material.name,
      quantity: quoteDraft.quantity,
      totalMachiningHours: quoteCalc.totalMachiningHours,
      totalMaterialKg: quoteCalc.totalMaterialKg,
      subtotal: quoteCalc.subtotal,
      totalAmount: quoteCalc.totalWithTax,
      status: 'Cotizada PDF',
      date: new Date().toISOString().slice(0, 10),
      draftSnapshot: snapshot,
    };

    setQuotes((prev) => [newQuote, ...prev]);
    if (selectedClient) {
      setClients((prev) =>
        prev.map((c) =>
          c.id === selectedClient.id
            ? {
                ...c,
                estimatedValue: quoteCalc.totalWithTax,
                lastPart: `${quoteDraft.partName} (${quoteDraft.quantity} pzas)`,
                stage: c.stage === 'nuevo' || c.stage === 'analisis_ia' ? 'cotizado' : c.stage,
                status: c.status === 'Perdido' ? 'En negociación' : c.status,
                updatedAt: 'Ahora',
              }
            : c
        )
      );
    }

    const nextNum = quotes.length + 43;
    setQuoteDraft((prev) => ({ ...prev, folio: `COT-CO-2026-0${nextNum}` }));
    notify(`Cotización ${newQuote.folio} guardada y sincronizada en CRM y Pipeline.`);
  };

  const handleLoadSavedQuote = (savedQuote, duplicate = false) => {
    const nextFolio = duplicate
      ? `COT-CO-2026-0${quotes.length + 43}`
      : savedQuote.folio;
    if (savedQuote.draftSnapshot) {
      setQuoteDraft((prev) => ({
        ...prev,
        ...savedQuote.draftSnapshot,
        folio: nextFolio,
      }));
    } else {
      setQuoteDraft((prev) => ({
        ...prev,
        clientId: savedQuote.clientId || prev.clientId,
        partName: savedQuote.partName || prev.partName,
        materialId: savedQuote.materialId || prev.materialId,
        quantity: savedQuote.quantity || prev.quantity,
        folio: nextFolio,
      }));
    }
    navigateTo('quoter');
    notify(
      duplicate
        ? `Cotización duplicada con folio ${nextFolio}.`
        : `Cotización ${savedQuote.folio} cargada en el Cotizador.`
    );
  };

  const openQuoterForClient = (client) => {
    setQuoteDraft((prev) => ({
      ...prev,
      clientId: client.id,
      partName: client.lastPart ? client.lastPart.split('(')[0].trim() : prev.partName,
    }));
    navigateTo('quoter');
    notify(`Cotizador vinculado a ${client.company}`);
  };

  const importWhatsAppLeadToQuoter = (waItem) => {
    const bp = SAMPLE_BLUEPRINTS.find((b) => b.id === waItem.blueprintId) || SAMPLE_BLUEPRINTS[0];
    const matchedClient = clients.find(
      (c) => sanitizePhoneForWhatsApp(c.phone) === sanitizePhoneForWhatsApp(waItem.phone)
    );
    setWhatsappChats((prev) =>
      prev.map((c) => (c.id === (waItem.chatId || waItem.id) ? { ...c, unreadCount: 0 } : c))
    );
    if (matchedClient) {
      setQuoteDraft((prev) => ({ ...prev, clientId: matchedClient.id }));
    }
    navigateTo('quoter');
    if (waItem.attachment?.dataUrl) {
      executeBlueprintAnalysis(
        waItem.attachment.dataUrl,
        waItem.attachment.blueprintPresetId ? bp : null,
        waItem.attachment.name,
        waItem.attachment.mimeType,
        waItem.attachment.name
      );
    } else {
      executeBlueprintAnalysis(null, bp);
    }
  };

  // Analizar cualquier adjunto (Imagen o PDF) recibido en un chat de WhatsApp
  const analyzeChatAttachmentWithQuoter = useCallback(
    async (chat, attachment) => {
      const matchedClient =
        clients.find((c) => c.id === chat.clientId) ||
        clients.find((c) => sanitizePhoneForWhatsApp(c.phone) === sanitizePhoneForWhatsApp(chat.phone));
      if (matchedClient) {
        setQuoteDraft((prev) => ({ ...prev, clientId: matchedClient.id }));
      }
      setWhatsappChats((prev) =>
        prev.map((c) => (c.id === chat.id ? { ...c, unreadCount: 0 } : c))
      );

      let resolvedDataUrl = attachment.dataUrl;
      if (!resolvedDataUrl && attachment.evolutionMessageKey && workshop.whatsappMode === 'evolution') {
        try {
          notify('Descargando plano real desde Evolution API...', 'info');
          resolvedDataUrl = await WhatsAppService.fetchEvolutionMediaBase64(
            workshop,
            attachment.evolutionMessageKey,
            attachment.mimeType
          );
          setWhatsappChats((prev) =>
            prev.map((c) =>
              c.id === chat.id
                ? {
                    ...c,
                    messages: c.messages.map((m) =>
                      m.attachment?.evolutionMessageKey?.id === attachment.evolutionMessageKey?.id
                        ? { ...m, attachment: { ...m.attachment, dataUrl: resolvedDataUrl } }
                        : m
                    ),
                  }
                : c
            )
          );
        } catch (err) {
          notify(`No se pudo descargar adjunto de Evolution API: ${err.message}`, 'error');
          return;
        }
      }

      const preset = attachment.blueprintPresetId
        ? SAMPLE_BLUEPRINTS.find((b) => b.id === attachment.blueprintPresetId)
        : null;
      navigateTo('quoter');
      executeBlueprintAnalysis(
        resolvedDataUrl,
        preset,
        attachment.name,
        attachment.mimeType,
        attachment.name
      );
    },
    [clients, executeBlueprintAnalysis, navigateTo, notify, workshop]
  );

  const handleSelectWhatsAppChat = useCallback(
    (chatId) => {
      setActiveChatId(chatId);
      setWhatsappChats((prev) =>
        prev.map((c) => (c.id === chatId ? { ...c, unreadCount: 0 } : c))
      );
      const target = whatsappChats.find((c) => c.id === chatId);
      if (workshop.whatsappMode === 'evolution' && target?.remoteJid) {
        syncWhatsAppRealTime(target.remoteJid, false).catch(() => {});
      }
    },
    [whatsappChats, workshop.whatsappMode, syncWhatsAppRealTime]
  );

  const handleSendWhatsAppChatReply = async (e) => {
    e?.preventDefault?.();
    const activeChat = whatsappChats.find((c) => c.id === activeChatId);
    const text = chatReplyText.trim();
    if (!activeChat || !text) return;

    const nowTime = new Date().toLocaleTimeString('es-CO', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const newMsg = {
      id: `m-${Date.now()}`,
      direction: 'out',
      time: nowTime,
      text,
    };

    // Actualización optimista inmediata en el chat del CRM
    setWhatsappChats((prev) =>
      prev.map((c) =>
        c.id === activeChat.id
          ? { ...c, lastMessageAt: nowTime, unreadCount: 0, messages: [...c.messages, newMsg] }
          : c
      )
    );
    setChatReplyText('');

    try {
      const result = await WhatsAppService.sendTextMessage(workshop, activeChat.phone, text);
      notify(`Mensaje enviado (${result.deliveredVia}).`);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleSendChatAttachment = (e) => {
    const file = e.target.files?.[0];
    const activeChat = whatsappChats.find((c) => c.id === activeChatId);
    if (!file || !activeChat) return;
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const isImg = file.type.startsWith('image/');
    if (!isPdf && !isImg) {
      notify('Adjunta una imagen o PDF.', 'info');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const nowTime = new Date().toLocaleTimeString('es-CO', {
        hour: '2-digit',
        minute: '2-digit',
      });
      const dataUrl = String(reader.result);
      const mimeType = isPdf ? 'application/pdf' : file.type;
      const newMsg = {
        id: `m-${Date.now()}`,
        direction: 'out',
        time: nowTime,
        text: isPdf ? `Adjunto PDF: ${file.name}` : `Adjunto imagen: ${file.name}`,
        attachment: {
          kind: isPdf ? 'pdf' : 'image',
          name: file.name,
          mimeType,
          dataUrl,
        },
      };
      setWhatsappChats((prev) =>
        prev.map((c) =>
          c.id === activeChat.id
            ? { ...c, lastMessageAt: nowTime, messages: [...c.messages, newMsg] }
            : c
        )
      );
      if (workshop.whatsappMode === 'evolution') {
        try {
          await WhatsAppService.sendMediaMessage(workshop, activeChat.phone, {
            mimeType,
            fileName: file.name,
            dataUrl,
            caption: newMsg.text,
          });
          notify(`Archivo ${file.name} enviado por Evolution API.`);
        } catch (err) {
          notify(`Guardado localmente, pero falló envío Evolution API: ${err.message}`, 'error');
        }
      } else {
        notify(`Archivo ${file.name} agregado al chat.`);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSimulateIncomingBlueprintMsg = (kind = 'pdf') => {
    const nowTime = new Date().toLocaleTimeString('es-CO', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const bp = kind === 'pdf' ? SAMPLE_BLUEPRINTS[1] : SAMPLE_BLUEPRINTS[0];
    const targetChat = whatsappChats.find((c) => c.id === activeChatId) || whatsappChats[0];
    if (!targetChat) return;

    const pdfSample = createTechnicalPdfDataUrl(
      `PLANO SOLICITUD: ${bp.title.toUpperCase()}`,
      [
        `Cliente: ${targetChat.company}`,
        `Cantidad solicitada: ${bp.quantity} piezas`,
        `Dimensiones: ${bp.length} x ${bp.width} x ${bp.height} mm`,
        `Tolerancia: Precisión +/- 0.02 mm | Acabado Ra 0.8 um`,
      ]
    );

    const incomingMsg = {
      id: `m-in-${Date.now()}`,
      direction: 'in',
      time: nowTime,
      text:
        kind === 'pdf'
          ? `Acabo de enviarte el plano actualizado en PDF (${bp.code}) para cotización urgente. ¿Me confirmas valor y entrega?`
          : `Te mando foto del bosquejo/plano (${bp.code}) para revisar materiales y tiempo de maquinado.`,
      attachment: {
        kind,
        name: kind === 'pdf' ? `${bp.code}_Plano_Tecnico.pdf` : `${bp.code}_Bosquejo.png`,
        mimeType: kind === 'pdf' ? 'application/pdf' : 'image/svg+xml',
        dataUrl: kind === 'pdf' ? pdfSample : bp.svgPreview,
        blueprintPresetId: bp.id,
      },
    };

    setWhatsappChats((prev) =>
      prev.map((c) =>
        c.id === targetChat.id
          ? {
              ...c,
              lastMessageAt: nowTime,
              unreadCount: c.id === activeChatId ? 0 : c.unreadCount + 1,
              messages: [...c.messages, incomingMsg],
            }
          : c
      )
    );
    notify(
      kind === 'pdf'
        ? 'Nuevo plano PDF recibido en WhatsApp y detectado por el CRM.'
        : 'Nueva imagen de plano recibida en WhatsApp y detectada por el CRM.'
    );
  };

  const openWhatsAppComposer = (client, withQuoteSummary = false) => {
    const defaultText = withQuoteSummary
      ? `Cordial saludo ${client.name}, te escribimos de *${workshop.name}* (${workshop.city}).\n\nCompartimos resumen de tu cotización *${quoteDraft.folio}*:\n• Pieza: ${quoteDraft.partName}\n• Material: ${quoteCalc.material.name}\n• Cantidad: ${quoteDraft.quantity} pzas\n• Procesos: ${quoteCalc.operationsBreakdown.map((o) => o.name).join(', ')}\n• Tiempo de entrega: ${quoteCalc.estimatedDays} días hábiles\n• Total (${quoteCalc.activeTaxRate > 0 ? `IVA ${quoteCalc.activeTaxRate}% inc.` : 'Exento IVA'}): *${formatCurrency(quoteCalc.totalWithTax, workshop.currency)}*\n\nQuedamos atentos para enviarte el PDF oficial o confirmar orden de producción.`
      : `Cordial saludo ${client.name} de *${client.company}*, te contactamos de *${workshop.name}* sobre tu solicitud de fabricación (${client.lastPart || 'piezas metalmecánicas'}). ¿En qué te podemos colaborar hoy?`;
    setWaModalClient(client);
    setWaCustomMessage(defaultText);
  };

  const launchWhatsAppLink = () => {
    if (!waModalClient) return;
    const phone = sanitizePhoneForWhatsApp(waModalClient.phone);
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(waCustomMessage)}`, '_blank', 'noopener,noreferrer');
    notify(`Abriendo WhatsApp Colombia (+${phone})...`);
  };

  const moveClientStage = useCallback(
    (clientId, newStage) => {
      setClients((prev) =>
        prev.map((c) => {
          if (c.id !== clientId) return c;
          const nextStatus =
            newStage === 'perdido' ? 'Perdido' : newStage === 'ganado' ? 'Activo' : 'En negociación';
          return { ...c, stage: newStage, status: nextStatus, updatedAt: 'Ahora' };
        })
      );
      const stageInfo = PIPELINE_STAGES.find((s) => s.id === newStage);
      notify(`Oportunidad movida a "${stageInfo?.label || newStage}".`);
    },
    [notify]
  );

  const handleSaveClientForm = (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = {
      name: String(fd.get('name') || '').trim(),
      company: String(fd.get('company') || '').trim(),
      city: String(fd.get('city') || 'Bogotá D.C.').trim(),
      phone: String(fd.get('phone') || '').trim(),
      email: String(fd.get('email') || '').trim(),
      source: String(fd.get('source') || 'WhatsApp Directo'),
      status: String(fd.get('status') || 'Activo'),
      estimatedValue: Number(fd.get('estimatedValue')) || 0,
      lastPart: String(fd.get('lastPart') || '').trim(),
    };
    if (!payload.name || !payload.company) return;

    if (editingClient) {
      setClients((prev) =>
        prev.map((c) => (c.id === editingClient.id ? { ...c, ...payload, updatedAt: 'Ahora' } : c))
      );
      notify('Cliente actualizado en el CRM.');
    } else {
      const stageByStatus =
        payload.status === 'Perdido' ? 'perdido' : payload.status === 'Activo' ? 'ganado' : 'nuevo';
      setClients((prev) => [
        { id: `cli-${Date.now()}`, ...payload, stage: stageByStatus, updatedAt: 'Ahora' },
        ...prev,
      ]);
      notify('Nuevo lead colombiano agregado al CRM.');
    }
    setClientModalOpen(false);
    setEditingClient(null);
  };

  const handleDeleteClient = (clientId) => {
    setClients((prev) => prev.filter((c) => c.id !== clientId));
    if (authSession) {
      DbAdapter.deleteClientRemote(workshop, clientId, authSession).catch(() => {});
    }
    notify('Cliente eliminado del CRM.', 'info');
  };

  const handleUpdateQuoteStatus = (quoteId, nextStatus) => {
    setQuotes((prev) => prev.map((q) => (q.id === quoteId ? { ...q, status: nextStatus } : q)));
    notify(`Estado de cotización actualizado a "${nextStatus}".`);
  };

  const handleDeleteQuote = (quoteId) => {
    setQuotes((prev) => prev.filter((q) => q.id !== quoteId));
    if (authSession) {
      DbAdapter.deleteQuoteRemote(workshop, quoteId, authSession).catch(() => {});
    }
    notify('Cotización eliminada.', 'info');
  };

  const handleAuthenticated = (session, creds) => {
    cloudReadyRef.current = false;
    setWorkshop((prev) => ({
      ...prev,
      supabaseUrl: creds.supabaseUrl || prev.supabaseUrl,
      supabaseAnonKey: creds.supabaseAnonKey || prev.supabaseAnonKey,
      name: creds.workshopName || session.user?.workshopName || prev.name,
      email: session.user?.email || prev.email,
      cloudConnected: true,
    }));
    setOfflineDemoMode(false);
    setAuthSession(session);
  };

  const handleLogout = async () => {
    await AuthService.signOut(workshop.supabaseUrl, workshop.supabaseAnonKey, authSession?.access_token);
    cloudReadyRef.current = false;
    setAuthSession(null);
    setOfflineDemoMode(false);
    setCloudSyncState('idle');
  };

  const handleLoadDemoDataset = () => {
    setClients(INITIAL_CLIENTS);
    setQuotes(INITIAL_QUOTES);
    setWhatsappChats(INITIAL_WHATSAPP_CHATS);
    setActiveChatId(INITIAL_WHATSAPP_CHATS[0].id);
    notify('Datos de ejemplo Colombia cargados en tu taller.');
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setWorkshop((prev) => ({ ...prev, logoUrl: String(reader.result) }));
      notify('Logo del taller actualizado en CRM y documentos PDF.');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleExportBackup = () => {
    const data = JSON.stringify({ workshop, clients, quotes, whatsappChats }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mechflow-colombia-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Respaldo JSON descargado.');
  };

  const handleImportBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed.workshop) setWorkshop({ ...DEFAULT_WORKSHOP, ...parsed.workshop });
        if (Array.isArray(parsed.clients)) setClients(parsed.clients);
        if (Array.isArray(parsed.quotes)) setQuotes(parsed.quotes);
        if (Array.isArray(parsed.whatsappChats)) setWhatsappChats(parsed.whatsappChats);
        notify('Base de datos restaurada desde respaldo JSON.');
      } catch {
        notify('Archivo JSON inválido.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const buildPrintableQuoteHtml = () => {
    const el = document.getElementById('printable-quote-pdf');
    if (!el) return null;
    let cssText = '';
    try {
      for (const sheet of Array.from(document.styleSheets)) {
        try {
          for (const rule of Array.from(sheet.cssRules || [])) {
            cssText += `${rule.cssText}\n`;
          }
        } catch {
          // Ignorar hojas externas con CORS
        }
      }
    } catch {
      // ignore
    }
    return `<!doctype html><html lang="es"><head><meta charset="utf-8"/><title>${quoteDraft.folio}</title><style>${cssText} body{background:#fff;margin:0;padding:16px;font-family:Inter,system-ui,sans-serif;}</style></head><body><div class="bg-white text-slate-900">${el.innerHTML}</div></body></html>`;
  };

  const handleDownloadQuoteHtml = () => {
    const html = buildPrintableQuoteHtml();
    if (!html) return;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${quoteDraft.folio}-${quoteDraft.partName.replace(/\s+/g, '_')}.html`;
    a.click();
    URL.revokeObjectURL(url);
    notify(`Documento ${quoteDraft.folio} descargado.`);
  };

  const handleDownloadRealPdf = async () => {
    if (window.mechflowDesktop?.generatePdfBase64) {
      const html = buildPrintableQuoteHtml();
      if (!html) return;
      try {
        notify('Generando archivo PDF oficial...', 'info');
        const { dataUrl } = await window.mechflowDesktop.generatePdfBase64(html);
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = `${quoteDraft.folio}-${quoteDraft.partName.replace(/\s+/g, '_')}.pdf`;
        a.click();
        notify(`PDF ${quoteDraft.folio}.pdf descargado.`);
        return;
      } catch (err) {
        notify(`No se pudo generar PDF automático (${err.message}); abriendo diálogo de impresión.`, 'info');
      }
    }
    window.print();
  };

  const handleSendQuotePdfViaWhatsApp = async () => {
    const targetClient =
      clients.find((c) => c.id === quoteDraft.clientId) || clients[0] || INITIAL_CLIENTS[0];
    if (!targetClient?.phone) {
      notify('El cliente seleccionado no tiene teléfono WhatsApp configurado.', 'error');
      return;
    }

    if (window.mechflowDesktop?.generatePdfBase64 && workshop.whatsappMode === 'evolution') {
      const html = buildPrintableQuoteHtml();
      if (!html) return;
      try {
        notify('Generando PDF y enviando por WhatsApp...', 'info');
        const { dataUrl } = await window.mechflowDesktop.generatePdfBase64(html);
        const fileName = `${quoteDraft.folio}-${quoteDraft.partName.replace(/\s+/g, '_')}.pdf`;
        const caption = `Cordial saludo ${targetClient.name}, adjuntamos cotización oficial *${quoteDraft.folio}* (${quoteDraft.partName} · ${formatCurrency(quoteCalc.totalWithTax, workshop.currency)}).`;
        await WhatsAppService.sendMediaMessage(workshop, targetClient.phone, {
          mimeType: 'application/pdf',
          fileName,
          dataUrl,
          caption,
        });

        const cleanPhone = sanitizePhoneForWhatsApp(targetClient.phone);
        const nowTime = new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
        const outMsg = {
          id: `m-pdf-${Date.now()}`,
          direction: 'out',
          time: nowTime,
          text: caption,
          attachment: { kind: 'pdf', name: fileName, mimeType: 'application/pdf', dataUrl },
        };
        setWhatsappChats((prev) => {
          const idx = prev.findIndex((c) => sanitizePhoneForWhatsApp(c.phone) === cleanPhone);
          if (idx === -1) {
            return [
              {
                id: `chat-${cleanPhone}`,
                clientId: targetClient.id,
                contactName: targetClient.name,
                company: targetClient.company,
                city: targetClient.city || 'Colombia',
                phone: cleanPhone,
                unreadCount: 0,
                lastMessageAt: nowTime,
                messages: [outMsg],
              },
              ...prev,
            ];
          }
          return prev.map((c, i) =>
            i === idx ? { ...c, lastMessageAt: nowTime, messages: [...c.messages, outMsg] } : c
          );
        });
        setPdfModalOpen(false);
        navigateTo('whatsapp');
        notify(`Cotización ${fileName} enviada por WhatsApp.`);
        return;
      } catch (err) {
        notify(`Error enviando PDF directo: ${err.message}. Abriendo compositor.`, 'error');
      }
    }

    setPdfModalOpen(false);
    openWhatsAppComposer(targetClient, true);
  };

  const handleCopyText = (text, id) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
    notify('Copiado al portapapeles.');
  };

  const handleInstallPwa = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') notify('Aplicación instalada en tu dispositivo.');
      setDeferredPrompt(null);
    } else {
      notify('En Chrome/Edge usa el icono "Instalar" de la barra de direcciones o Menú → Instalar.', 'info');
    }
  };

  const toggleMachiningMethod = (methodId) => {
    setQuoteDraft((prev) => {
      const exists = prev.methods.includes(methodId);
      const next = exists ? prev.methods.filter((m) => m !== methodId) : [...prev.methods, methodId];
      return { ...prev, methods: next.length > 0 ? next : [methodId] };
    });
  };

  const updateProcessOverride = (methodId, field, value) => {
    setQuoteDraft((prev) => ({
      ...prev,
      processOverrides: {
        ...(prev.processOverrides || {}),
        [methodId]: {
          ...((prev.processOverrides || {})[methodId] || {}),
          [field]: value,
        },
      },
    }));
  };

  const selectedQuoteClient =
    clients.find((c) => c.id === quoteDraft.clientId) || clients[0] || INITIAL_CLIENTS[0];
  const unreadWaCount = whatsappChats.reduce((sum, c) => sum + (c.unreadCount || 0), 0);
  const filteredWhatsAppChats = useMemo(() => {
    const q = chatSearch.trim().toLowerCase();
    return whatsappChats.filter((c) => {
      const hasBlueprint = c.messages.some((m) => m.attachment);
      if (chatFilter === 'unread' && !(c.unreadCount > 0)) return false;
      if (chatFilter === 'blueprints' && !hasBlueprint) return false;
      if (!q) return true;
  return (
        c.contactName.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        c.messages.some(
          (m) =>
            (m.text || '').toLowerCase().includes(q) ||
            (m.attachment?.name || '').toLowerCase().includes(q)
        )
      );
    });
  }, [whatsappChats, chatSearch, chatFilter]);

  const activeWhatsAppChat =
    whatsappChats.find((c) => c.id === activeChatId) || whatsappChats[0] || null;

  useEffect(() => {
    if (activeTab === 'whatsapp') {
      chatMessagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeTab, activeChatId, activeWhatsAppChat?.messages?.length]);

  const hasAnyWeldingSelected = quoteDraft.methods.some((id) =>
    MACHINING_METHODS.find((m) => m.id === id)?.isWelding
  );

  const visibleMethods = useMemo(
    () =>
      methodTab === 'all'
        ? MACHINING_METHODS
        : MACHINING_METHODS.filter((m) => m.group === methodTab),
    [methodTab]
  );

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    {
      id: 'whatsapp',
      label: 'WhatsApp Chats',
      icon: MessageCircle,
      badge: unreadWaCount > 0 ? String(unreadWaCount) : null,
    },
    {
      id: 'quoter',
      label: 'Cotizador IA & PDF',
      icon: Calculator,
    },
    { id: 'clients', label: 'Clientes (Leads)', icon: Users, badge: String(clients.length) },
    { id: 'pipeline', label: 'Pipeline (Kanban)', icon: Kanban },
    { id: 'settings', label: 'Configuración', icon: Settings },
    ...(isSuperadmin
      ? [
          {
            id: 'saas_admin',
            label: 'Licencias Talleres',
            icon: ShieldCheck,
            badge: 'SaaS',
          },
        ]
      : []),
  ];

  const pageTitleMap = {
    dashboard: {
      title: 'Dashboard & Inteligencia Centralizada',
      desc: 'Control comercial COP, carga de taller Colombia y alertas técnicas en vivo',
    },
    whatsapp: {
      title: 'WhatsApp Hub · Chats en Tiempo Real y Planos',
      desc: 'Lee y responde chats desde el CRM, detecta planos PDF/imagen y envíalos al analizador Gemini IA',
    },
    quoter: {
      title: 'Cotizador Gemini IA · CNC, Convencional y Soldadura',
      desc: 'Materiales estándar en Colombia, apartados de captura técnica, PDF y WhatsApp +57',
    },
    clients: {
      title: 'Clientes & Leads Colombia',
      desc: 'Directorio industrial por ciudad, estado de negociación y contacto WhatsApp',
    },
    pipeline: {
      title: 'Pipeline Comercial (Kanban)',
      desc: 'Arrastra tarjetas o usa botones rápidos para mover oportunidades entre etapas',
    },
    settings: {
      title: 'Configuración, Gemini API, WhatsApp & Tarifas COP',
      desc: 'Logo editable, NIT, API Key Gemini, puente WhatsApp en vivo y Supabase',
    },
    saas_admin: {
      title: 'Panel Superadmin · Licenciamiento y Talleres SaaS',
      desc: 'Supervisión de suscripciones, altas comerciales y control de accesos B2B en Supabase',
    },
  };

  if (!authSession && !offlineDemoMode) {
    return (
      <AuthScreen
        defaultSupabaseUrl={workshop.supabaseUrl || SAAS_SUPABASE_URL}
        defaultSupabaseKey={workshop.supabaseAnonKey || SAAS_SUPABASE_ANON}
        onAuthenticated={handleAuthenticated}
        onEnterOfflineDemo={() => setOfflineDemoMode(true)}
      />
    );
  }

  // Verificación de Licenciamiento SaaS: Si el taller está pendiente o suspendido
  if (
    authSession &&
    !offlineDemoMode &&
    !isSuperadmin &&
    subscriptionInfo &&
    subscriptionInfo.status !== 'active'
  ) {
    return (
      <PendingApprovalScreen
        session={authSession}
        supabaseUrl={workshop.supabaseUrl || SAAS_SUPABASE_URL}
        supabaseKey={workshop.supabaseAnonKey || SAAS_SUPABASE_ANON}
        onApproved={(updatedSub) => {
          setSubscriptionInfo(updatedSub);
        }}
        onEnterOfflineDemo={() => setOfflineDemoMode(true)}
        onSignOut={handleLogout}
        supportPhone={workshop.phone || '573158291044'}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* SIDEBAR MINIMALISTA */}
      <aside
        className={`no-print fixed lg:sticky top-0 left-0 z-50 h-screen bg-white border-r border-slate-200 flex flex-col justify-between transition-all duration-200 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${sidebarCollapsed ? 'lg:w-20 w-64' : 'w-64'}`}
      >
        <div>
          <div className="h-16 px-4 border-b border-slate-200/80 flex items-center justify-between gap-2">
            <WorkshopBrandBadge workshop={workshop} compact={sidebarCollapsed} />
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              aria-label="Cerrar menú"
            >
              <X className="h-5 w-5" />
            </button>
            <button
              onClick={() => setSidebarCollapsed((v) => !v)}
              className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              title={sidebarCollapsed ? 'Expandir menú' : 'Colapsar menú'}
            >
              {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </button>
          </div>

          <nav className="p-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
  return (
                <button
                  key={item.id}
                  onClick={() => navigateTo(item.id)}
                  title={sidebarCollapsed ? item.label : undefined}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 shadow-sm border border-indigo-200/70'
                      : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 border border-transparent'
                  }`}
                >
                  <span className={`flex items-center gap-3 min-w-0 ${sidebarCollapsed ? 'lg:mx-auto' : ''}`}>
                    <Icon className={`h-[18px] w-[18px] shrink-0 ${isActive ? 'text-indigo-600' : 'text-slate-500'}`} />
                    <span className={`truncate ${sidebarCollapsed ? 'lg:hidden' : ''}`}>{item.label}</span>
                  </span>
                  {!sidebarCollapsed && item.badge && (
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        item.id === 'quoter'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {!sidebarCollapsed && (
            <div className="mx-3 mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                  {workshop.geminiApiKey ? 'Gemini Vision Activo' : 'Gemini Sin Conectar'}
                </span>
                <span
                  className={`h-2 w-2 rounded-full ${
                    workshop.geminiApiKey ? 'bg-emerald-500' : 'bg-amber-400'
                  }`}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>Mercado Colombia</span>
                <span className="font-semibold text-slate-700">
                  {workshop.currency} · IVA {workshop.taxRate}%
                </span>
              </div>
              <button
                onClick={() => setShowGeminiQuickModal(true)}
                className="w-full text-left text-[11px] font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
              >
                <Key className="h-3 w-3" />{' '}
                {workshop.geminiApiKey ? 'Cambiar API Gemini' : 'Conectar API Gemini'}
              </button>
            </div>
          )}
        </div>

        <div className="p-3 border-t border-slate-200/80 space-y-2">
          {!isAppInstalled && !sidebarCollapsed && (
            <button
              onClick={handleInstallPwa}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium transition-colors"
            >
              <Monitor className="h-3.5 w-3.5" />
              Instalar en PC / Móvil
            </button>
          )}
          <div className={`flex items-center justify-between gap-2 px-2 py-1 ${sidebarCollapsed ? 'lg:justify-center' : ''}`}>
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-8 w-8 rounded-full bg-indigo-100 text-indigo-700 font-semibold text-xs flex items-center justify-center shrink-0">
                {(authSession?.user?.email || 'CO').slice(0, 2).toUpperCase()}
              </div>
              {!sidebarCollapsed && (
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-800 truncate">
                    {authSession?.user?.email || workshop.city}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {authSession
                      ? cloudSyncState === 'syncing'
                        ? 'Sincronizando Supabase...'
                        : cloudSyncState === 'error'
                        ? 'Error de sincronización'
                        : 'Supabase En Vivo ✓'
                      : `Modo Local · NIT ${workshop.nit}`}
                  </p>
                </div>
              )}
            </div>
            {!sidebarCollapsed && (
              <button
                onClick={handleLogout}
                title={authSession ? 'Cerrar sesión' : 'Ir a pantalla de acceso'}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* CONTENIDO PRINCIPAL */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="no-print sticky top-0 z-30 h-16 bg-white/90 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-1 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100"
              aria-label="Abrir menú"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-semibold text-slate-900 tracking-tight truncate">
                {pageTitleMap[activeTab].title}
              </h1>
              <p className="hidden sm:block text-xs text-slate-500 truncate">
                {pageTitleMap[activeTab].desc}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {authSession && (
              <span
                className={`hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-medium ${
                  cloudSyncState === 'syncing'
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                    : cloudSyncState === 'error'
                    ? 'bg-rose-50 border-rose-200 text-rose-700'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                }`}
              >
                <Cloud className="h-3.5 w-3.5" />
                {cloudSyncState === 'syncing'
                  ? 'Guardando...'
                  : cloudSyncState === 'error'
                  ? 'Sin sync Supabase'
                  : 'Nube Sincronizada'}
              </span>
            )}
            <button
              onClick={() => setShowGeminiQuickModal(true)}
              className={`hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium transition-all ${
                workshop.geminiApiKey
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                  : 'bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100'
              }`}
            >
              <Key className="h-3.5 w-3.5" />
              {workshop.geminiApiKey ? 'Gemini API Lista' : 'Configurar Gemini API'}
            </button>
            <button
              onClick={() => navigateTo('quoter')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-medium shadow-sm transition-all"
            >
              <Sparkles className="h-4 w-4" />
              <span className="hidden sm:inline">Cotizar Plano IA</span>
              <span className="sm:hidden">Cotizar</span>
            </button>
            <button
              onClick={() => {
                setEditingClient(null);
                setClientModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs sm:text-sm font-medium transition-all"
            >
              <Plus className="h-4 w-4 text-slate-500" />
              <span className="hidden md:inline">Nuevo Lead</span>
            </button>
          </div>
        </header>

        {toast && (
          <div className="no-print fixed bottom-5 right-5 z-50 max-w-sm bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg border border-slate-700 flex items-center gap-2.5 text-xs sm:text-sm">
            {toast.type === 'error' ? (
              <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* ================================================================ */}
          {/* MÓDULO 1: DASHBOARD PRINCIPAL + INTELIGENCIA CENTRALIZADA        */}
          {/* ================================================================ */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <KpiCard
                  title="Ingresos totales"
                  value={formatCurrency(dashboardMetrics.totalRevenue, workshop.currency)}
                  delta="+18.4%"
                  positive={true}
                  icon={DollarSign}
                  subtitle="Facturación acumulada"
                />
                <KpiCard
                  title="Nuevos leads"
                  value={`${dashboardMetrics.totalLeads}`}
                  delta="+14.2%"
                  positive={true}
                  icon={Users}
                  subtitle="Colombia (+57 WA & Web)"
                />
                <KpiCard
                  title="Tasa de conversión"
                  value={`${dashboardMetrics.conversionRate}%`}
                  delta="+4.6%"
                  positive={true}
                  icon={Sparkles}
                  subtitle="Cotizado → Orden Taller"
                />
                <KpiCard
                  title="Tickets abiertos"
                  value={`${dashboardMetrics.openTickets}`}
                  delta="-2.4%"
                  positive={false}
                  icon={MessageCircle}
                  subtitle="Planos por responder"
                />
              </div>

              {/* Panel Inteligencia Centralizada */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                      <Brain className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-sm font-semibold text-slate-900">
                        Inteligencia Centralizada del Taller (CRM + Ingeniería + Capacidad)
                      </h2>
                      <p className="text-xs text-slate-500">
                        Monitoreo unificado de horas máquina/soldadura, alertas técnicas y prioridad comercial
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <div className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200">
                      <span className="text-slate-500">Carga Taller: </span>
                      <strong className="text-slate-900">
                        {centralIntel.committedHours}h / {centralIntel.capacity}h ({centralIntel.utilizationPct}%)
                      </strong>
                    </div>
                    <div className="px-3 py-1.5 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-800">
                      <span>Pipeline Activo: </span>
                      <strong>{formatCurrency(centralIntel.pipelineValue, workshop.currency)}</strong>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-4">
                  <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {centralIntel.alerts.slice(0, 4).map((al, i) => (
                      <div
                        key={i}
                        className={`p-3 rounded-xl border text-xs ${
                          al.level === 'warning'
                            ? 'bg-amber-50/70 border-amber-200 text-amber-900'
                            : al.level === 'danger'
                            ? 'bg-rose-50/70 border-rose-200 text-rose-900'
                            : al.level === 'info'
                            ? 'bg-sky-50/70 border-sky-200 text-sky-900'
                            : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      >
                        <p className="font-semibold flex items-center gap-1.5">
                          <Zap className="h-3.5 w-3.5 shrink-0" /> {al.title}
                        </p>
                        <p className="mt-1 opacity-90 leading-relaxed">{al.detail}</p>
                      </div>
                    ))}
                  </div>
                  <div className="p-4 rounded-xl bg-slate-900 text-white flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-indigo-300">
                        Oportunidad Prioritaria IA
                      </span>
                      {centralIntel.topOpportunity ? (
                        <>
                          <p className="text-sm font-bold mt-1">{centralIntel.topOpportunity.company}</p>
                          <p className="text-xs text-slate-300 mt-0.5">
                            {centralIntel.topOpportunity.lastPart}
                          </p>
                          <p className="text-base font-bold text-emerald-400 mt-2">
                            {formatCurrency(centralIntel.topOpportunity.estimatedValue, workshop.currency)}
                          </p>
                        </>
                      ) : (
                        <p className="text-xs text-slate-300 mt-2">Sin oportunidades abiertas.</p>
                      )}
                    </div>
                    {centralIntel.topOpportunity && (
                      <button
                        onClick={() => openWhatsAppComposer(centralIntel.topOpportunity, false)}
                        className="mt-3 w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold flex items-center justify-center gap-1.5"
                      >
                        <MessageCircle className="h-3.5 w-3.5" /> Seguimiento WhatsApp
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Gráficos Interactivos Recharts */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
                    <div>
                      <h2 className="text-sm font-semibold text-slate-900">
                        Ingresos Mensuales (CNC · Convencional · Soldadura)
                      </h2>
                      <p className="text-xs text-slate-500">
                        Monto cotizado vs. órdenes cerradas ({workshop.currency})
                      </p>
                    </div>
                    <div className="flex items-center gap-3 text-xs">
                      <span className="flex items-center gap-1.5 text-slate-600">
                        <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" /> Ingresos
                      </span>
                      <span className="flex items-center gap-1.5 text-slate-600">
                        <span className="h-2.5 w-2.5 rounded-full bg-sky-400" /> Cotizado
                      </span>
                    </div>
                  </div>
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={dashboardMetrics.monthlySeries}
                        margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id="colorIngresos" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.32} />
                            <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.0} />
                          </linearGradient>
                          <linearGradient id="colorCotizado" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.18} />
                            <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                        <XAxis
                          dataKey="month"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#64748b', fontSize: 12 }}
                        />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#64748b', fontSize: 12 }}
                          tickFormatter={(v) => `$${Math.round(v / 1000000)}M`}
                        />
                        <Tooltip content={<CustomRevenueTooltip currency={workshop.currency} />} />
                        <Area
                          type="monotone"
                          dataKey="cotizado"
                          name="Cotizado"
                          stroke="#0ea5e9"
                          strokeWidth={2}
                          fillOpacity={1}
                          fill="url(#colorCotizado)"
                        />
                        <Area
                          type="monotone"
                          dataKey="ingresos"
                          name="Ingresos"
                          stroke="#4f46e5"
                          strokeWidth={2.5}
                          fillOpacity={1}
                          fill="url(#colorIngresos)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900">Fuentes de Adquisición</h2>
                    <p className="text-xs text-slate-500">Canales comerciales activos en Colombia</p>
                  </div>
                  <div className="h-56 w-full my-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={dashboardMetrics.sourceSeries}
                          cx="50%"
                          cy="50%"
                          innerRadius={56}
                          outerRadius={82}
                          paddingAngle={4}
                          dataKey="value"
                        >
                          {dashboardMetrics.sourceSeries.map((entry, idx) => (
                            <Cell key={entry.name} fill={SOURCE_COLORS[idx % SOURCE_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip content={<CustomPieTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-2">
                    {dashboardMetrics.sourceSeries.map((item, idx) => (
                      <div key={item.name} className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-2 text-slate-700">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: SOURCE_COLORS[idx % SOURCE_COLORS.length] }}
                          />
                          {item.name}
                        </span>
                        <span className="font-semibold text-slate-900">{item.value} leads</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bandeja WhatsApp + Cotizaciones Recientes */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="flex items-center gap-2">
                      <span className="h-8 w-8 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
                        <MessageCircle className="h-4 w-4" />
                      </span>
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900">
                          Bandeja WhatsApp (+57) · Planos Entrantes
                        </h3>
                        <p className="text-xs text-slate-500">
                          Detecta PDFs o imágenes y envíalos al analizador Gemini IA
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => navigateTo('whatsapp')}
                      className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 shrink-0"
                    >
                      Abrir Chats →
                    </button>
                  </div>
                  <div className="space-y-3">
                    {whatsappInbox.map((wa) => (
                      <div
                        key={wa.id}
                        className="p-3.5 rounded-xl border border-slate-200/90 hover:border-indigo-200 bg-slate-50/50 hover:bg-white transition-all"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs font-semibold text-slate-900">{wa.sender}</span>
                              <span className="text-[11px] text-slate-500">· {wa.company}</span>
                              {wa.unread && (
                                <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-emerald-100 text-emerald-700 rounded-full">
                                  Nuevo
                                </span>
                              )}
                              {wa.attachment && (
                                <span
                                  className={`px-1.5 py-0.5 text-[10px] font-semibold rounded-full ${
                                    wa.attachment.kind === 'pdf'
                                      ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                      : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                                  }`}
                                >
                                  {wa.attachment.kind === 'pdf' ? 'PDF Plano' : 'Imagen Plano'}
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-xs text-slate-600 leading-relaxed">{wa.message}</p>
                          </div>
                          <span className="text-[11px] text-slate-400 shrink-0">{wa.time}</span>
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <button
                            onClick={() => importWhatsAppLeadToQuoter(wa)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium transition-colors"
                          >
                            <Sparkles className="h-3.5 w-3.5" /> Analizar con IA
                          </button>
                          <button
                            onClick={() => {
                              handleSelectWhatsAppChat(wa.chatId || wa.id);
                              navigateTo('whatsapp');
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 text-emerald-700 text-xs font-medium"
                          >
                            <MessageCircle className="h-3 w-3" /> Responder en CRM
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <span className="h-8 w-8 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center">
                        <FileText className="h-4 w-4" />
                      </span>
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900">Cotizaciones Recientes</h3>
                        <p className="text-xs text-slate-500">Folios emitidos en {workshop.currency}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => navigateTo('quoter')}
                      className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                      Ir al Cotizador →
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {quotes.length === 0 ? (
                      <div className="p-6 rounded-xl border border-dashed border-slate-200 text-center space-y-2.5">
                        <p className="text-xs text-slate-500">
                          Aún no tienes cotizaciones guardadas en este taller.
                        </p>
                        <div className="flex flex-wrap justify-center gap-2">
                          <button
                            onClick={() => navigateTo('quoter')}
                            className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                          >
                            Crear Primera Cotización
                          </button>
                          <button
                            onClick={handleLoadDemoDataset}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium"
                          >
                            Cargar Datos Ejemplo
                          </button>
                        </div>
                      </div>
                    ) : (
                      quotes.slice(0, 6).map((q) => (
                        <div
                          key={q.id}
                          className="p-3 rounded-xl border border-slate-200/80 hover:border-indigo-200 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-mono font-semibold text-indigo-600">{q.folio}</span>
                              <span className="text-xs font-semibold text-slate-900 truncate">{q.partName}</span>
                            </div>
                            <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                              {q.company} · {q.materialName} · {q.quantity} pzas · {q.totalMachiningHours}h
                            </p>
                            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                              <button
                                onClick={() => handleLoadSavedQuote(q, false)}
                                className="px-2 py-0.5 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[10px] font-semibold"
                              >
                                Abrir / Editar
                              </button>
                              <button
                                onClick={() => handleLoadSavedQuote(q, true)}
                                className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-medium"
                              >
                                Duplicar
                              </button>
                              <button
                                onClick={() => handleDeleteQuote(q.id)}
                                className="px-2 py-0.5 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 text-[10px] font-medium"
                              >
                                Eliminar
                              </button>
                            </div>
                          </div>
                          <div className="text-right shrink-0 space-y-1">
                            <p className="text-xs font-bold text-slate-900">
                              {formatCurrency(q.totalAmount, workshop.currency)}
                            </p>
                            <select
                              value={q.status}
                              onChange={(e) => handleUpdateQuoteStatus(q.id, e.target.value)}
                              className="block ml-auto px-2 py-0.5 rounded-full text-[10px] font-medium bg-indigo-50 text-indigo-700 border border-indigo-200 cursor-pointer"
                            >
                              <option value="Cotizada PDF">Cotizada PDF</option>
                              <option value="Enviada">Enviada</option>
                              <option value="Aprobada">Aprobada</option>
                              <option value="En Producción">En Producción</option>
                              <option value="Rechazada">Rechazada</option>
                            </select>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* MÓDULO 1.5: WHATSAPP CRM EN TIEMPO REAL + DETECTOR DE PLANOS     */}
          {/* ================================================================ */}
          {activeTab === 'whatsapp' && (
            <div className="space-y-4">
              {/* Barra superior de estado y simulador/puente */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="h-10 w-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0">
                    <MessageCircle className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-semibold text-slate-900">
                        Centro WhatsApp Business en Tiempo Real
                      </h2>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                          workshop.whatsappMode === 'simulator'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            workshop.whatsappMode === 'simulator' ? 'bg-amber-500' : 'bg-emerald-500'
                          }`}
                        />
                        {workshop.whatsappMode === 'evolution'
                          ? 'Puente Evolution API'
                          : workshop.whatsappMode === 'cloud_api'
                          ? 'Meta Cloud API + Supabase'
                          : 'Modo Simulador Local'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Lee y responde chats sin salir del CRM. Cualquier PDF o imagen recibida queda lista para análisis Gemini IA.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => handleSimulateIncomingBlueprintMsg('pdf')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition-colors"
                  >
                    <FileText className="h-3.5 w-3.5" /> Simular Plano PDF entrante
                  </button>
                  <button
                    onClick={() => handleSimulateIncomingBlueprintMsg('image')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold transition-colors"
                  >
                    <ImageIcon className="h-3.5 w-3.5" /> Simular Bosquejo Imagen
                  </button>
                  {(workshop.whatsappMode === 'evolution' || workshop.whatsappMode === 'cloud_api') && (
                    <button
                      disabled={waSyncing}
                      onClick={async () => {
                        setWaSyncing(true);
                        try {
                          await syncWhatsAppRealTime(activeWhatsAppChat?.remoteJid || null, true);
                        } catch (err) {
                          notify(err.message || 'Error al sincronizar WhatsApp', 'error');
                        } finally {
                          setWaSyncing(false);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-xs font-semibold text-emerald-700"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${waSyncing ? 'animate-spin' : ''}`} />
                      Sincronizar Chats
                    </button>
                  )}
                  <button
                    onClick={() => navigateTo('settings')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700"
                  >
                    <Settings className="h-3.5 w-3.5" /> Configurar Puente
                  </button>
                </div>
              </div>

              {/* Dual-pane Chat Hub */}
              <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[600px]">
                {/* Columna izquierda: Lista de conversaciones */}
                <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col bg-slate-50/40">
                  <div className="p-3.5 border-b border-slate-200 bg-white space-y-2.5">
                    <div className="relative">
                      <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={chatSearch}
                        onChange={(e) => setChatSearch(e.target.value)}
                        placeholder="Buscar chat, empresa o plano..."
                        className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      />
                    </div>
                    <div className="flex items-center gap-1.5">
                      {[
                        { id: 'all', label: 'Todos' },
                        { id: 'unread', label: `No leídos (${unreadWaCount})` },
                        { id: 'blueprints', label: 'Con Planos' },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          onClick={() => setChatFilter(tab.id)}
                          className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-semibold transition-colors ${
                            chatFilter === tab.id
                              ? 'bg-indigo-600 text-white'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto divide-y divide-slate-100 max-h-[340px] lg:max-h-[540px]">
                    {filteredWhatsAppChats.map((chat) => {
                      const isActive = activeWhatsAppChat?.id === chat.id;
                      const lastMsg = chat.messages[chat.messages.length - 1];
                      const blueprintCount = chat.messages.filter((m) => m.attachment).length;
  return (
                        <button
                          key={chat.id}
                          onClick={() => handleSelectWhatsAppChat(chat.id)}
                          className={`w-full text-left p-3.5 transition-colors flex items-start gap-3 ${
                            isActive ? 'bg-indigo-50/80 border-l-4 border-l-indigo-600' : 'hover:bg-white'
                          }`}
                        >
                          <div className="h-9 w-9 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center shrink-0">
                            {chat.contactName
                              .split(' ')
                              .slice(0, 2)
                              .map((w) => w[0])
                              .join('')
                              .toUpperCase()}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-slate-900 truncate">
                                {chat.contactName}
                              </span>
                              <span className="text-[10px] text-slate-400 shrink-0">
                                {chat.lastMessageAt}
                              </span>
                            </div>
                            <p className="text-[11px] font-medium text-indigo-700 truncate">
                              {chat.company} · +{sanitizePhoneForWhatsApp(chat.phone)}
                            </p>
                            <p className="text-xs text-slate-500 truncate mt-0.5">
                              {lastMsg?.text || 'Sin mensajes'}
                            </p>
                            <div className="mt-1.5 flex items-center gap-1.5">
                              {blueprintCount > 0 && (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-semibold">
                                  <Paperclip className="h-2.5 w-2.5" /> {blueprintCount} plano{blueprintCount > 1 ? 's' : ''}
                                </span>
                              )}
                              {chat.unreadCount > 0 && (
                                <span className="px-1.5 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-bold">
                                  {chat.unreadCount} nuevo{chat.unreadCount > 1 ? 's' : ''}
                                </span>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                    {filteredWhatsAppChats.length === 0 && (
                      <div className="p-8 text-center text-xs text-slate-400">
                        No hay conversaciones que coincidan con el filtro.
                      </div>
                    )}
                  </div>
                </div>

                {/* Columna derecha: Conversación activa + Detector de planos */}
                <div className="lg:col-span-8 flex flex-col bg-slate-50/30">
                  {activeWhatsAppChat ? (
                    <>
                      {/* Header del chat activo */}
                      <div className="p-4 bg-white border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-semibold text-slate-900">
                              {activeWhatsAppChat.contactName}
                            </h3>
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-700">
                              {activeWhatsAppChat.city || 'Colombia'}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500">
                            {activeWhatsAppChat.company} · +{sanitizePhoneForWhatsApp(activeWhatsAppChat.phone)}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            onClick={() => {
                              const matchedClient =
                                clients.find((c) => c.id === activeWhatsAppChat.clientId) ||
                                clients.find(
                                  (c) =>
                                    sanitizePhoneForWhatsApp(c.phone) ===
                                    sanitizePhoneForWhatsApp(activeWhatsAppChat.phone)
                                );
                              if (matchedClient) {
                                openQuoterForClient(matchedClient);
                              } else {
                                navigateTo('quoter');
                              }
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                          >
                            <Calculator className="h-3.5 w-3.5" /> Abrir en Cotizador
                          </button>
                          <a
                            href={`https://wa.me/${sanitizePhoneForWhatsApp(activeWhatsAppChat.phone)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700"
                          >
                            <ExternalLink className="h-3.5 w-3.5 text-emerald-600" /> App Externa
                          </a>
                        </div>
                      </div>

                      {/* Franja inteligente: Planos PDF/Imagen detectados en este chat */}
                      {activeWhatsAppChat.messages.some((m) => m.attachment) && (
                        <div className="px-4 py-2.5 bg-indigo-50/90 border-b border-indigo-200 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs text-indigo-900">
                            <Sparkles className="h-4 w-4 text-indigo-600 shrink-0" />
                            <span>
                              <strong>IA Detector:</strong>{' '}
                              {activeWhatsAppChat.messages.filter((m) => m.attachment).length} plano(s)
                              (PDF/Imagen) listos para extraer medidas y cotizar.
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {activeWhatsAppChat.messages
                              .filter((m) => m.attachment)
                              .map((m) => (
                                <button
                                  key={`pin-${m.id}`}
                                  onClick={() =>
                                    analyzeChatAttachmentWithQuoter(activeWhatsAppChat, m.attachment)
                                  }
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-indigo-200 hover:border-indigo-400 text-indigo-700 text-[11px] font-semibold shadow-sm"
                                >
                                  {m.attachment.kind === 'pdf' ? (
                                    <FileText className="h-3 w-3 text-rose-600" />
                                  ) : (
                                    <ImageIcon className="h-3 w-3 text-indigo-600" />
                                  )}
                                  Cotizar {m.attachment.name}
                                </button>
                              ))}
                          </div>
                        </div>
                      )}

                      {/* Historial de mensajes */}
                      <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[380px] lg:max-h-[420px]">
                        {activeWhatsAppChat.messages.map((msg) => {
                          const isOut = msg.direction === 'out';
  return (
                            <div
                              key={msg.id}
                              className={`flex flex-col ${isOut ? 'items-end' : 'items-start'}`}
                            >
                              <div
                                className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-3.5 py-2.5 shadow-sm text-xs leading-relaxed ${
                                  isOut
                                    ? 'bg-indigo-600 text-white rounded-br-sm'
                                    : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm'
                                }`}
                              >
                                <p className="whitespace-pre-line">{msg.text}</p>

                                {msg.attachment && (
                                  <div
                                    className={`mt-2.5 rounded-xl p-2.5 border ${
                                      isOut
                                        ? 'bg-indigo-700/60 border-indigo-400/40 text-white'
                                        : 'bg-slate-50 border-slate-200 text-slate-800'
                                    }`}
                                  >
                                    <div className="flex items-center gap-2.5">
                                      {msg.attachment.kind === 'pdf' ? (
                                        <span className="h-9 w-9 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                                          <FileText className="h-4 w-4" />
                                        </span>
                                      ) : msg.attachment.dataUrl ? (
                                        <img
                                          src={msg.attachment.dataUrl}
                                          alt={msg.attachment.name}
                                          className="h-11 w-14 rounded-lg object-cover bg-slate-950 border border-slate-300 shrink-0"
                                        />
                                      ) : (
                                        <span className="h-9 w-9 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                                          <ImageIcon className="h-4 w-4" />
                                        </span>
                                      )}
                                      <div className="min-w-0 flex-1">
                                        <p className="text-[11px] font-semibold truncate">
                                          {msg.attachment.name}
                                        </p>
                                        <p
                                          className={`text-[10px] ${
                                            isOut ? 'text-indigo-100' : 'text-slate-500'
                                          }`}
                                        >
                                          {msg.attachment.kind === 'pdf'
                                            ? 'Plano PDF detectado'
                                            : 'Imagen / Bosquejo detectado'}
                                        </p>
                                      </div>
                                    </div>
                                    <button
                                      onClick={() =>
                                        analyzeChatAttachmentWithQuoter(
                                          activeWhatsAppChat,
                                          msg.attachment
                                        )
                                      }
                                      className={`mt-2 w-full py-1.5 px-2.5 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                                        isOut
                                          ? 'bg-white text-indigo-700 hover:bg-indigo-50'
                                          : 'bg-indigo-600 text-white hover:bg-indigo-700'
                                      }`}
                                    >
                                      <Sparkles className="h-3.5 w-3.5" /> Analizar Plano con Gemini IA y Cotizar
                                    </button>
                                  </div>
                                )}

                                <p
                                  className={`mt-1 text-[10px] text-right ${
                                    isOut ? 'text-indigo-200' : 'text-slate-400'
                                  }`}
                                >
                                  {msg.time}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                        <div ref={chatMessagesEndRef} />
                      </div>

                      {/* Barra inferior para responder e insertar cotización/adjunto */}
                      <form
                        onSubmit={handleSendWhatsAppChatReply}
                        className="p-3 bg-white border-t border-slate-200 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <input
                              ref={chatAttachmentInputRef}
                              type="file"
                              accept="image/*,.pdf,application/pdf"
                              onChange={handleSendChatAttachment}
                              className="hidden"
                            />
                            <button
                              type="button"
                              onClick={() => chatAttachmentInputRef.current?.click()}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 text-[11px] font-medium text-slate-700"
                            >
                              <Paperclip className="h-3.5 w-3.5 text-slate-500" /> Adjuntar PDF/Plano
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setChatReplyText(
                                  `Hola ${activeWhatsAppChat.contactName}, ya analizamos la pieza *${quoteDraft.partName}* (${quoteDraft.folio}). Valor total (${quoteCalc.activeTaxRate > 0 ? `IVA ${quoteCalc.activeTaxRate}% inc.` : 'Exento'}): ${formatCurrency(quoteCalc.totalWithTax, workshop.currency)}, entrega en ${quoteCalc.estimatedDays} días hábiles.`
                                )
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-indigo-200 bg-indigo-50/60 hover:bg-indigo-100 text-[11px] font-medium text-indigo-700"
                            >
                              <Calculator className="h-3.5 w-3.5" /> Insertar Cotización Actual ({quoteDraft.folio})
                            </button>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={chatReplyText}
                            onChange={(e) => setChatReplyText(e.target.value)}
                            placeholder={`Responder a ${activeWhatsAppChat.contactName} por WhatsApp...`}
                            className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                          />
                          <button
                            type="submit"
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm shrink-0"
                          >
                            <Send className="h-3.5 w-3.5" /> Enviar
                          </button>
                        </div>
                      </form>
                    </>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400 text-xs">
                      <MessageCircle className="h-10 w-10 mb-2 text-slate-300" />
                      Selecciona una conversación para leer mensajes y analizar planos recibidos.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* MÓDULO 2: COTIZADOR GEMINI IA, MATERIALES CO, CNC/CONV/SOLDADURA */}
          {/* ================================================================ */}
          {activeTab === 'quoter' && (
            <div className="space-y-5">
              {/* Cabecera de Cliente, Pieza y Botones de Acción */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                      Cliente / Lead
                    </label>
                    <select
                      value={quoteDraft.clientId}
                      onChange={(e) => setQuoteDraft((p) => ({ ...p, clientId: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs sm:text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      {clients.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.company} — {c.city || 'Colombia'}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                      Descripción Pieza / Trabajo
                    </label>
                    <input
                      type="text"
                      value={quoteDraft.partName}
                      onChange={(e) => setQuoteDraft((p) => ({ ...p, partName: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                      Folio Cotización
                    </label>
                    <input
                      type="text"
                      value={quoteDraft.folio}
                      onChange={(e) => setQuoteDraft((p) => ({ ...p, folio: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs sm:text-sm font-mono font-semibold text-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    onClick={handleSaveQuote}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-medium"
                  >
                    <Check className="h-4 w-4" /> Guardar en CRM
                  </button>
                  <button
                    onClick={() => setPdfModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-medium shadow-sm"
                  >
                    <FileText className="h-4 w-4" /> Generar PDF
                  </button>
                  <button
                    onClick={() => openWhatsAppComposer(selectedQuoteClient, true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-medium shadow-sm"
                  >
                    <MessageCircle className="h-4 w-4" /> WhatsApp
                  </button>
                </div>
              </div>

              {/* Selector de Apartados Específicos del Cotizador */}
              <div className="flex flex-wrap items-center gap-2 bg-white border border-slate-200 rounded-xl p-2 shadow-sm">
                {[
                  { id: 'all', label: 'Vista Completa (Todos los apartados)' },
                  { id: 'gemini', label: '1. Plano & Gemini Vision API' },
                  { id: 'material', label: '2. Geometría & Materiales Colombia' },
                  { id: 'processes', label: '3. CNC, Convencional & Soldaduras' },
                  { id: 'commercial', label: '4. Fletes, Descuento, IVA & Condiciones' },
                ].map((sec) => (
                  <button
                    key={sec.id}
                    onClick={() => setQuoterSection(sec.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      quoterSection === sec.id
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {sec.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                {/* COLUMNA IZQUIERDA (7 cols): APARTADOS ESPECÍFICOS */}
                <div className="xl:col-span-7 space-y-6">
                  {/* APARTADO 1: ANÁLISIS DE PLANO CON GEMINI API */}
                  {(quoterSection === 'all' || quoterSection === 'gemini') && (
                    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <div className="h-9 w-9 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center">
                            <Sparkles className="h-5 w-5" />
                          </div>
                          <div>
                            <h2 className="text-sm font-semibold text-slate-900">
                              Apartado 1 · Análisis de Plano con Gemini Vision API
                            </h2>
                            <p className="text-xs text-slate-500">
                              Motor activo: <strong>{quoteDraft.aiProviderUsed}</strong> · Confianza {aiConfidence}%
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => setShowGeminiQuickModal(true)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold"
                        >
                          <Key className="h-3.5 w-3.5" />
                          {workshop.geminiApiKey ? `API: ${workshop.geminiModel}` : 'Ingresar API Gemini'}
                        </button>
                      </div>

                      {aiError && (
                        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
                          <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                          <span>{aiError}</span>
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="relative rounded-xl border border-slate-200 bg-slate-950 overflow-hidden h-52 flex items-center justify-center">
                          {quoteDraft.blueprintImage ? (
                            quoteDraft.blueprintMimeType === 'application/pdf' ||
                            quoteDraft.blueprintImage.startsWith('data:application/pdf') ? (
                              <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-slate-900 text-white space-y-2.5">
                                <span className="h-12 w-12 rounded-2xl bg-rose-500/20 border border-rose-400/40 text-rose-300 flex items-center justify-center">
                                  <FileText className="h-6 w-6" />
                                </span>
                                <div className="max-w-full px-2">
                                  <p className="text-xs font-semibold truncate">
                                    {quoteDraft.blueprintFileName || `${quoteDraft.blueprintCode}.pdf`}
                                  </p>
                                  <p className="text-[11px] text-emerald-300 mt-0.5">
                                    Plano PDF nativo listo para Gemini Vision IA
                                  </p>
                                </div>
                                <a
                                  href={quoteDraft.blueprintImage}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-medium text-slate-100"
                                >
                                  <ExternalLink className="h-3 w-3" /> Ver PDF completo
                                </a>
                              </div>
                            ) : (
                              <img
                                src={quoteDraft.blueprintImage}
                                alt="Plano técnico"
                                className="w-full h-full object-contain"
                              />
                            )
                          ) : (
                            <div className="text-slate-400 text-xs flex flex-col items-center gap-2">
                              <ImageIcon className="h-8 w-8" />
                              <span>Sin plano cargado</span>
                            </div>
                          )}
                          {isAiScanning && (
                            <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm flex flex-col items-center justify-center p-4 text-center">
                              <RefreshCw className="h-7 w-7 text-indigo-400 animate-spin mb-2" />
                              <p className="text-xs font-semibold text-white">Analizando Plano con IA...</p>
                              <p className="text-[11px] text-indigo-200 mt-1">{aiScanStep}</p>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-col justify-between gap-2.5">
                          <input
                            ref={blueprintInputRef}
                            type="file"
                            accept="image/*,.pdf,application/pdf"
                            onChange={handleBlueprintUpload}
                            className="hidden"
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              onClick={() => blueprintInputRef.current?.click()}
                              className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border-2 border-dashed border-indigo-200 bg-indigo-50/50 hover:bg-indigo-50 text-indigo-700 text-xs font-semibold"
                            >
                              <Upload className="h-4 w-4" /> Subir Plano
                            </button>
                            <button
                              disabled={isAiScanning}
                              onClick={() => executeBlueprintAnalysis(quoteDraft.blueprintImage)}
                              className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold disabled:opacity-50"
                            >
                              <Sparkles className="h-4 w-4" /> Re-analizar IA
                            </button>
                          </div>

                          <div>
                            <label className="block text-[11px] font-medium text-slate-500 mb-1">
                              Instrucción extra para Gemini (ej. &quot;es acero 4140 y lleva soldadura TIG&quot;)
                            </label>
                            <input
                              type="text"
                              value={quoteDraft.geminiExtraPrompt}
                              onChange={(e) =>
                                setQuoteDraft((p) => ({ ...p, geminiExtraPrompt: e.target.value }))
                              }
                              placeholder="Opcional: material solicitado, cantidad o proceso..."
                              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>

                          <div className="space-y-1">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                              Planos Muestra Colombia:
                            </p>
                            {SAMPLE_BLUEPRINTS.map((bp) => (
                              <button
                                key={bp.id}
                                onClick={() => executeBlueprintAnalysis(null, bp)}
                                className={`w-full text-left px-2.5 py-1.5 rounded-lg border text-xs font-medium flex items-center justify-between ${
                                  quoteDraft.blueprintCode === bp.code
                                    ? 'bg-indigo-50 border-indigo-300 text-indigo-700'
                                    : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                                }`}
                              >
                                <span className="truncate">{bp.title}</span>
                                <span className="text-[10px] font-mono text-slate-400 ml-2">{bp.code}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 flex items-start gap-2.5">
                        <Cpu className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <span className="font-semibold text-slate-900">Dictamen Técnico IA: </span>
                          <input
                            type="text"
                            value={quoteDraft.aiNotes}
                            onChange={(e) => setQuoteDraft((p) => ({ ...p, aiNotes: e.target.value }))}
                            className="mt-1 w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* APARTADO 2: GEOMETRÍA, SOBREMATERIAL Y MATERIALES ESTÁNDAR COLOMBIA */}
                  {(quoterSection === 'all' || quoterSection === 'material') && (
                    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                          <Package className="h-4 w-4 text-indigo-600" />
                          Apartado 2 · Geometría, Stock Bruto & Materiales Vigentes en Colombia
                        </h3>
                        <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-50 text-xs">
                          {[
                            { id: 'cylindrical', label: 'Barra Maciza' },
                            { id: 'tubular', label: 'Tubo / Camisa' },
                            { id: 'rectangular', label: 'Platina / Bloque' },
                          ].map((sh) => (
                            <button
                              key={sh.id}
                              onClick={() => setQuoteDraft((p) => ({ ...p, shape: sh.id }))}
                              className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                                quoteDraft.shape === sh.id
                                  ? 'bg-white text-indigo-700 shadow-sm'
                                  : 'text-slate-600'
                              }`}
                            >
                              {sh.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Cotas según formato */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {quoteDraft.shape === 'cylindrical' || quoteDraft.shape === 'tubular' ? (
                          <>
                            <div>
                              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                                Diámetro Ext. (mm)
                              </label>
                              <input
                                type="number"
                                min="5"
                                step="0.5"
                                value={quoteDraft.diameter}
                                onChange={(e) =>
                                  setQuoteDraft((p) => ({ ...p, diameter: Number(e.target.value) }))
                                }
                                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                                Longitud L (mm)
                              </label>
                              <input
                                type="number"
                                min="5"
                                step="0.5"
                                value={quoteDraft.length}
                                onChange={(e) =>
                                  setQuoteDraft((p) => ({ ...p, length: Number(e.target.value) }))
                                }
                                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                                Diám. Interno (mm)
                              </label>
                              <input
                                type="number"
                                min="0"
                                step="0.5"
                                value={quoteDraft.innerDiameter}
                                onChange={(e) =>
                                  setQuoteDraft((p) => ({ ...p, innerDiameter: Number(e.target.value) }))
                                }
                                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold"
                              />
                            </div>
                          </>
                        ) : (
                          <>
                            <div>
                              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                                Largo X (mm)
                              </label>
                              <input
                                type="number"
                                min="5"
                                value={quoteDraft.length}
                                onChange={(e) =>
                                  setQuoteDraft((p) => ({ ...p, length: Number(e.target.value) }))
                                }
                                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                                Ancho Y (mm)
                              </label>
                              <input
                                type="number"
                                min="5"
                                value={quoteDraft.width}
                                onChange={(e) =>
                                  setQuoteDraft((p) => ({ ...p, width: Number(e.target.value) }))
                                }
                                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                                Espesor / Alto Z (mm)
                              </label>
                              <input
                                type="number"
                                min="5"
                                value={quoteDraft.height}
                                onChange={(e) =>
                                  setQuoteDraft((p) => ({ ...p, height: Number(e.target.value) }))
                                }
                                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold"
                              />
                            </div>
                          </>
                        )}
                        <div>
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            Cantidad (Piezas)
                          </label>
                          <input
                            type="number"
                            min="1"
                            value={quoteDraft.quantity}
                            onChange={(e) =>
                              setQuoteDraft((p) => ({ ...p, quantity: Math.max(1, Number(e.target.value)) }))
                            }
                            className="w-full rounded-lg border border-indigo-200 bg-indigo-50/40 px-3 py-2 text-sm font-bold text-indigo-700"
                          />
                        </div>
                      </div>

                      {/* Parámetros editables de sobrematerial y desperdicio */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                        <div>
                          <label className="block text-[11px] font-medium text-slate-600 mb-1">
                            Sobrematerial Largo (mm)
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={quoteDraft.allowanceLengthMm}
                            onChange={(e) =>
                              setQuoteDraft((p) => ({ ...p, allowanceLengthMm: Number(e.target.value) }))
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-600 mb-1">
                            Sobrematerial Ø/Ancho (mm)
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={quoteDraft.allowanceRadialMm}
                            onChange={(e) =>
                              setQuoteDraft((p) => ({ ...p, allowanceRadialMm: Number(e.target.value) }))
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-600 mb-1">
                            Merma Sierra/Corte (%)
                          </label>
                          <input
                            type="number"
                            min="0"
                            max="40"
                            value={quoteDraft.cutScrapPercent}
                            onChange={(e) =>
                              setQuoteDraft((p) => ({ ...p, cutScrapPercent: Number(e.target.value) }))
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold"
                          />
                        </div>
                      </div>

                      {/* Selector por categoría colombiana + lista de materiales */}
                      <div className="space-y-3 pt-1">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-[11px] font-medium text-slate-500 mb-1">
                              Familia de Material (CO)
                            </label>
                            <select
                              value={materialCategoryFilter}
                              onChange={(e) => setMaterialCategoryFilter(e.target.value)}
                              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-800"
                            >
                              {materialCategories.map((cat) => (
                                <option key={cat} value={cat}>
                                  {cat}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-medium text-slate-500 mb-1">
                              Material Estandarizado ({quoteCalc.material.standard})
                            </label>
                            <select
                              value={quoteDraft.materialId}
                              onChange={(e) =>
                                setQuoteDraft((p) => ({
                                  ...p,
                                  materialId: e.target.value,
                                  overrideCostPerKg: '',
                                }))
                              }
                              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-800"
                            >
                              {filteredMaterials.map((m) => (
                                <option key={m.id} value={m.id}>
                                  {m.name} — {m.density} g/cm³ · ${m.costPerKg.toLocaleString('es-CO')}/kg
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* Override precio/kg o material provisto por cliente */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                          <div>
                            <label className="block text-[11px] font-medium text-slate-500 mb-1">
                              Precio/kg Proveedor Local ({workshop.currency} - opcional)
                            </label>
                            <input
                              type="number"
                              min="0"
                              placeholder={`Estándar: ${quoteCalc.material.costPerKg.toLocaleString('es-CO')}`}
                              value={quoteDraft.overrideCostPerKg}
                              onChange={(e) =>
                                setQuoteDraft((p) => ({ ...p, overrideCostPerKg: e.target.value }))
                              }
                              className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold"
                            />
                          </div>
                          <label className="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer text-xs font-medium text-slate-700 mt-4 sm:mt-0">
                            <input
                              type="checkbox"
                              checked={quoteDraft.clientSuppliedMaterial}
                              onChange={(e) =>
                                setQuoteDraft((p) => ({ ...p, clientSuppliedMaterial: e.target.checked }))
                              }
                              className="rounded accent-indigo-600"
                            />
                            Material suministrado por el cliente ($0 en factura)
                          </label>
                        </div>

                        {/* Campos libres si selecciona material personalizado */}
                        {quoteDraft.materialId === 'custom' && (
                          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 p-3 rounded-xl bg-indigo-50/50 border border-indigo-200">
                            <div className="col-span-2">
                              <label className="block text-[10px] font-medium text-indigo-900 mb-1">
                                Nombre Material
                              </label>
                              <input
                                type="text"
                                value={quoteDraft.customMaterialName}
                                onChange={(e) =>
                                  setQuoteDraft((p) => ({ ...p, customMaterialName: e.target.value }))
                                }
                                className="w-full rounded-md border border-indigo-200 bg-white px-2 py-1 text-xs"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-medium text-indigo-900 mb-1">
                                Densidad (g/cm³)
                              </label>
                              <input
                                type="number"
                                step="0.05"
                                value={quoteDraft.customDensity}
                                onChange={(e) =>
                                  setQuoteDraft((p) => ({ ...p, customDensity: Number(e.target.value) }))
                                }
                                className="w-full rounded-md border border-indigo-200 bg-white px-2 py-1 text-xs"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-medium text-indigo-900 mb-1">
                                Maquinab. (0.2-1.4)
                              </label>
                              <input
                                type="number"
                                step="0.05"
                                value={quoteDraft.customMachinability}
                                onChange={(e) =>
                                  setQuoteDraft((p) => ({
                                    ...p,
                                    customMachinability: Number(e.target.value),
                                  }))
                                }
                                className="w-full rounded-md border border-indigo-200 bg-white px-2 py-1 text-xs"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-medium text-indigo-900 mb-1">
                                Costo/kg
                              </label>
                              <input
                                type="number"
                                value={quoteDraft.customCostPerKg}
                                onChange={(e) =>
                                  setQuoteDraft((p) => ({ ...p, customCostPerKg: Number(e.target.value) }))
                                }
                                className="w-full rounded-md border border-indigo-200 bg-white px-2 py-1 text-xs"
                              />
                            </div>
                          </div>
                        )}
                        <p className="text-[11px] text-slate-500">{quoteCalc.material.note}</p>
                      </div>
                    </div>
                  )}

                  {/* APARTADO 3: PROCESOS CNC, CONVENCIONAL Y SOLDADURAS */}
                  {(quoterSection === 'all' || quoterSection === 'processes') && (
                    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                          <Wrench className="h-4 w-4 text-indigo-600" />
                          Apartado 3 · CNC, Mecanizado Convencional y Soldaduras
                        </h3>
                        <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-50 text-xs">
                          {[
                            { id: 'all', label: 'Todos' },
                            { id: 'cnc', label: 'CNC' },
                            { id: 'conventional', label: 'Convencional' },
                            { id: 'welding', label: 'Soldadura' },
                          ].map((t) => (
                            <button
                              key={t.id}
                              onClick={() => setMethodTab(t.id)}
                              className={`px-2.5 py-1 rounded-md font-medium ${
                                methodTab === t.id
                                  ? 'bg-white text-indigo-700 shadow-sm'
                                  : 'text-slate-600'
                              }`}
                            >
                              {t.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {visibleMethods.map((m) => {
                          const selected = quoteDraft.methods.includes(m.id);
                          const rate = workshop[m.rateKey];
                          const override = (quoteDraft.processOverrides || {})[m.id] || {};
  return (
                            <div
                              key={m.id}
                              className={`p-3 rounded-xl border transition-all ${
                                selected
                                  ? 'bg-indigo-50/60 border-indigo-400 shadow-sm'
                                  : 'bg-white border-slate-200 hover:border-slate-300'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => toggleMachiningMethod(m.id)}
                                className="w-full text-left"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
                                    {m.isWelding && <Flame className="h-3.5 w-3.5 text-amber-600" />}
                                    {m.name}
                                  </span>
                                  <span
                                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                                      selected
                                        ? 'bg-indigo-600 text-white'
                                        : 'bg-slate-100 text-slate-600'
                                    }`}
                                  >
                                    {formatCurrency(rate, workshop.currency).replace(` ${workshop.currency}`, '')}/h
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-500 mt-1 leading-snug">{m.description}</p>
                              </button>

                              {/* Campos para introducir/ajustar tiempos reales por proceso */}
                              {selected && (
                                <div className="mt-2.5 pt-2 border-t border-indigo-200/70 grid grid-cols-2 gap-2">
                                  <div>
                                    <label className="block text-[10px] text-indigo-900 font-medium">
                                      Setup (min)
                                    </label>
                                    <input
                                      type="number"
                                      min="0"
                                      placeholder="Auto"
                                      value={override.setupMin ?? ''}
                                      onChange={(e) =>
                                        updateProcessOverride(m.id, 'setupMin', e.target.value)
                                      }
                                      className="w-full rounded border border-indigo-200 bg-white px-2 py-1 text-xs font-semibold"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[10px] text-indigo-900 font-medium">
                                      Ciclo/pza (min)
                                    </label>
                                    <input
                                      type="number"
                                      min="0"
                                      step="0.5"
                                      placeholder="Auto"
                                      value={override.cycleMin ?? ''}
                                      onChange={(e) =>
                                        updateProcessOverride(m.id, 'cycleMin', e.target.value)
                                      }
                                      className="w-full rounded border border-indigo-200 bg-white px-2 py-1 text-xs font-semibold"
                                    />
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Sub-apartado de Parámetros de Mecanizado */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
                        <div>
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            Tolerancia GD&T
                          </label>
                          <select
                            value={quoteDraft.toleranceId}
                            onChange={(e) => setQuoteDraft((p) => ({ ...p, toleranceId: e.target.value }))}
                            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium"
                          >
                            {TOLERANCE_LEVELS.map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            Acabado Ra
                          </label>
                          <select
                            value={quoteDraft.finishId}
                            onChange={(e) => setQuoteDraft((p) => ({ ...p, finishId: e.target.value }))}
                            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium"
                          >
                            {SURFACE_FINISHES.map((f) => (
                              <option key={f.id} value={f.id}>
                                {f.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            Barrenos / Roscas
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={quoteDraft.holesCount}
                            onChange={(e) =>
                              setQuoteDraft((p) => ({ ...p, holesCount: Number(e.target.value) }))
                            }
                            className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            Complejidad (0.8-2.2)
                          </label>
                          <input
                            type="number"
                            min="0.8"
                            max="2.2"
                            step="0.05"
                            value={quoteDraft.complexity}
                            onChange={(e) =>
                              setQuoteDraft((p) => ({ ...p, complexity: Number(e.target.value) }))
                            }
                            className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold"
                          />
                        </div>
                      </div>

                      {/* Sub-apartado específico de Soldadura */}
                      {hasAnyWeldingSelected && (
                        <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200 space-y-3">
                          <div className="flex items-center gap-2 text-xs font-semibold text-amber-900">
                            <Flame className="h-4 w-4 text-amber-600" />
                            Datos Específicos de Soldadura & Pailería
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            <div>
                              <label className="block text-[11px] text-amber-900 mb-1">
                                Long. Cordón / pza (cm)
                              </label>
                              <input
                                type="number"
                                min="0"
                                value={quoteDraft.weldLengthCm}
                                onChange={(e) =>
                                  setQuoteDraft((p) => ({ ...p, weldLengthCm: Number(e.target.value) }))
                                }
                                className="w-full rounded-lg border border-amber-200 bg-white px-2.5 py-1.5 text-xs font-semibold"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] text-amber-900 mb-1">
                                Número de Pases
                              </label>
                              <input
                                type="number"
                                min="1"
                                max="6"
                                value={quoteDraft.weldPasses}
                                onChange={(e) =>
                                  setQuoteDraft((p) => ({ ...p, weldPasses: Number(e.target.value) }))
                                }
                                className="w-full rounded-lg border border-amber-200 bg-white px-2.5 py-1.5 text-xs font-semibold"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] text-amber-900 mb-1">
                                Material de Aporte
                              </label>
                              <input
                                type="text"
                                value={quoteDraft.weldFiller}
                                onChange={(e) =>
                                  setQuoteDraft((p) => ({ ...p, weldFiller: e.target.value }))
                                }
                                className="w-full rounded-lg border border-amber-200 bg-white px-2.5 py-1.5 text-xs"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] text-amber-900 mb-1">
                                Gas / Preparación
                              </label>
                              <input
                                type="text"
                                value={quoteDraft.weldGas}
                                onChange={(e) =>
                                  setQuoteDraft((p) => ({ ...p, weldGas: e.target.value }))
                                }
                                className="w-full rounded-lg border border-amber-200 bg-white px-2.5 py-1.5 text-xs"
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* APARTADO 4: COSTOS EXTRA, LOGÍSTICA Y CONDICIONES COMERCIALES */}
                  {(quoterSection === 'all' || quoterSection === 'commercial') && (
                    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                      <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                        <Sliders className="h-4 w-4 text-indigo-600" />
                        Apartado 4 · Costos Extras, Logística, Margen y Condiciones Comerciales
                      </h3>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            Dispositivos / Ensayos ({workshop.currency})
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={quoteDraft.extraCost}
                            onChange={(e) =>
                              setQuoteDraft((p) => ({ ...p, extraCost: Number(e.target.value) }))
                            }
                            className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            Transporte / Envío ({workshop.currency})
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={quoteDraft.shippingCost}
                            onChange={(e) =>
                              setQuoteDraft((p) => ({ ...p, shippingCost: Number(e.target.value) }))
                            }
                            className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            Descuento Comercial (%)
                          </label>
                          <input
                            type="number"
                            min="0"
                            max="50"
                            value={quoteDraft.discountPercent}
                            onChange={(e) =>
                              setQuoteDraft((p) => ({ ...p, discountPercent: Number(e.target.value) }))
                            }
                            className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            Margen Cotización (% - opc.)
                          </label>
                          <input
                            type="number"
                            min="0"
                            max="150"
                            placeholder={`Taller: ${workshop.marginPercent}%`}
                            value={quoteDraft.customMarginPercent}
                            onChange={(e) =>
                              setQuoteDraft((p) => ({ ...p, customMarginPercent: e.target.value }))
                            }
                            className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            Días Entrega (opc.)
                          </label>
                          <input
                            type="number"
                            min="1"
                            placeholder={`Auto: ${quoteCalc.estimatedDays} días`}
                            value={quoteDraft.manualDeliveryDays}
                            onChange={(e) =>
                              setQuoteDraft((p) => ({ ...p, manualDeliveryDays: e.target.value }))
                            }
                            className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold"
                          />
                        </div>
                        <label className="flex items-center gap-2 p-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer mt-4 sm:mt-0">
                          <input
                            type="checkbox"
                            checked={quoteDraft.taxExempt}
                            onChange={(e) =>
                              setQuoteDraft((p) => ({ ...p, taxExempt: e.target.checked }))
                            }
                            className="rounded accent-indigo-600"
                          />
                          Exento de IVA (Zona Franca / Exportación)
                        </label>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            Forma de Pago (PDF)
                          </label>
                          <input
                            type="text"
                            value={quoteDraft.paymentTerms}
                            onChange={(e) =>
                              setQuoteDraft((p) => ({ ...p, paymentTerms: e.target.value }))
                            }
                            className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            Observaciones Comerciales (PDF)
                          </label>
                          <input
                            type="text"
                            value={quoteDraft.commercialNotes}
                            onChange={(e) =>
                              setQuoteDraft((p) => ({ ...p, commercialNotes: e.target.value }))
                            }
                            className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* COLUMNA DERECHA (5 cols): RESUMEN CENTRALIZADO EN VIVO */}
                <div className="xl:col-span-5 space-y-5">
                  <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm sticky top-20 space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600">
                          Liquidación en Tiempo Real
                        </span>
                        <h3 className="text-xl font-bold text-slate-900 mt-0.5">
                          {formatCurrency(quoteCalc.totalWithTax, workshop.currency)}
                        </h3>
                        <p className="text-xs text-slate-500">
                          Unitario antes de IVA:{' '}
                          <strong className="text-slate-800">
                            {formatCurrency(quoteCalc.unitPriceSubtotal, workshop.currency)}
                          </strong>
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
                          <Clock className="h-3.5 w-3.5" /> {quoteCalc.estimatedDays} días hábiles
                        </span>
                        <p className="text-[11px] text-slate-500 mt-1">
                          Margen neto: <strong>{quoteCalc.netMarginEffective}%</strong>
                        </p>
                      </div>
                    </div>

                    {/* Alertas en vivo de Inteligencia Centralizada */}
                    {centralIntel.alerts.length > 0 && (
                      <div className="space-y-1.5">
                        {centralIntel.alerts.slice(0, 2).map((al, idx) => (
                          <div
                            key={idx}
                            className={`px-3 py-2 rounded-lg border text-[11px] flex items-start gap-2 ${
                              al.level === 'warning'
                                ? 'bg-amber-50 border-amber-200 text-amber-900'
                                : al.level === 'danger'
                                ? 'bg-rose-50 border-rose-200 text-rose-900'
                                : 'bg-indigo-50/70 border-indigo-200 text-indigo-900'
                            }`}
                          >
                            <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                            <div>
                              <strong>{al.title}:</strong> {al.detail}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Stock y Peso */}
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                      <div className="flex items-center justify-between text-xs gap-2">
                        <span className="font-semibold text-slate-800">Stock Bruto</span>
                        <span className="font-mono text-[11px] font-semibold text-indigo-700 text-right">
                          {quoteCalc.rawStockLabel}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                        <div className="bg-white p-2 rounded-lg border border-slate-200/70">
                          <p className="text-[10px] text-slate-500">Peso Total</p>
                          <p className="text-xs font-bold text-slate-900">{quoteCalc.totalMaterialKg} kg</p>
                        </div>
                        <div className="bg-white p-2 rounded-lg border border-slate-200/70">
                          <p className="text-[10px] text-slate-500">Viruta Est.</p>
                          <p className="text-xs font-bold text-amber-600">{quoteCalc.scrapPercent}%</p>
                        </div>
                        <div className="bg-white p-2 rounded-lg border border-slate-200/70">
                          <p className="text-[10px] text-slate-500">Material</p>
                          <p className="text-xs font-bold text-slate-900">
                            {formatCurrency(quoteCalc.totalMaterialCost, workshop.currency).replace(
                              ` ${workshop.currency}`,
                              ''
                            )}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Procesos */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                        <span>Ruta (CNC / Convencional / Soldadura)</span>
                        <span className="text-indigo-600">{quoteCalc.totalMachiningHours} h totales</span>
                      </div>
                      <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden max-h-48 overflow-y-auto">
                        {quoteCalc.operationsBreakdown.map((op) => (
                          <div key={op.id} className="p-2.5 bg-white flex items-center justify-between text-xs">
                            <div>
                              <p className="font-medium text-slate-800">{op.name}</p>
                              <p className="text-[11px] text-slate-500">
                                {op.groupLabel} · Setup {op.setupMin}m · {op.cycleMinPerPart}m/pza · {op.totalHours}h
                              </p>
                            </div>
                            <span className="font-semibold text-slate-900">
                              {formatCurrency(op.cost, workshop.currency)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Totales */}
                    <div className="space-y-1.5 text-xs border-t border-slate-100 pt-3">
                      <div className="flex justify-between text-slate-600">
                        <span>Costo directo (Mat + Procesos + Consumibles)</span>
                        <span>{formatCurrency(quoteCalc.directCost, workshop.currency)}</span>
                      </div>
                      {quoteCalc.discountAmount > 0 && (
                        <div className="flex justify-between text-emerald-700">
                          <span>Descuento ({quoteDraft.discountPercent}%)</span>
                          <span>-{formatCurrency(quoteCalc.discountAmount, workshop.currency)}</span>
                        </div>
                      )}
                      <div className="flex justify-between font-medium text-slate-800">
                        <span>Subtotal (margen {quoteCalc.activeMargin}%)</span>
                        <span>{formatCurrency(quoteCalc.subtotal, workshop.currency)}</span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>IVA ({quoteCalc.activeTaxRate}%)</span>
                        <span>{formatCurrency(quoteCalc.taxAmount, workshop.currency)}</span>
                      </div>
                      <div className="flex justify-between text-sm font-bold text-slate-900 border-t border-slate-200 pt-2">
                        <span>Total Oferta</span>
                        <span className="text-indigo-700">
                          {formatCurrency(quoteCalc.totalWithTax, workshop.currency)}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        onClick={() => setPdfModalOpen(true)}
                        className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                      >
                        <Eye className="h-4 w-4" /> Vista Previa PDF
                      </button>
                      <button
                        onClick={() => openWhatsAppComposer(selectedQuoteClient, true)}
                        className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                      >
                        <Send className="h-4 w-4" /> Enviar WhatsApp
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* MÓDULO 3: GESTIÓN DE CLIENTES                                    */}
          {/* ================================================================ */}
          {activeTab === 'clients' && (
            <div className="space-y-4">
              <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={clientSearch}
                    onChange={(e) => setClientSearch(e.target.value)}
                    placeholder="Buscar por cliente, empresa, ciudad, WhatsApp o pieza..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50/70 text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-slate-500 flex items-center gap-1 mr-1">
                    <Filter className="h-3.5 w-3.5" /> Estado:
                  </span>
                  {['Todos', 'Activo', 'En negociación', 'Perdido'].map((st) => (
                    <button
                      key={st}
                      onClick={() => setClientStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        clientStatusFilter === st
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                  <button
                    onClick={() => {
                      setEditingClient(null);
                      setClientModalOpen(true);
                    }}
                    className="ml-auto md:ml-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium"
                  >
                    <Plus className="h-3.5 w-3.5" /> Agregar
                  </button>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        <th className="py-3.5 px-4">Cliente / Empresa</th>
                        <th className="py-3.5 px-4">Trabajo / Pieza</th>
                        <th className="py-3.5 px-4">Origen</th>
                        <th className="py-3.5 px-4">Estado</th>
                        <th className="py-3.5 px-4 text-right">Valor Est.</th>
                        <th className="py-3.5 px-4 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {filteredClients.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-12 text-center text-sm text-slate-500">
                            No se encontraron clientes con los filtros actuales.
                          </td>
                        </tr>
                      ) : (
                        filteredClients.map((client) => (
                          <tr key={client.id} className="hover:bg-slate-50/90 transition-colors">
                            <td className="py-3.5 px-4">
                              <div className="font-semibold text-slate-900">{client.name}</div>
                              <div className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5 mt-0.5">
                                <span>{client.company}</span>
                                <span className="text-slate-300">·</span>
                                <span className="text-indigo-600 font-medium">{client.city || 'Colombia'}</span>
                                <span className="text-slate-300">·</span>
                                <span className="font-mono text-[11px]">+{client.phone}</span>
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="text-xs font-medium text-slate-800">
                                {client.lastPart || 'Sin pieza asignada'}
                              </div>
                              <div className="text-[11px] text-slate-400 mt-0.5">
                                Actualizado: {client.updatedAt}
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-700">
                                {client.source}
                              </span>
                            </td>
                            <td className="py-3.5 px-4">
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                  CLIENT_STATUS_STYLES[client.status] || CLIENT_STATUS_STYLES.Activo
                                }`}
                              >
                                {client.status}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right font-semibold text-slate-900">
                              {formatCurrency(client.estimatedValue, workshop.currency)}
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={() => openQuoterForClient(client)}
                                  title="Cotizar pieza"
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-medium"
                                >
                                  <Calculator className="h-3.5 w-3.5" />
                                  <span className="hidden xl:inline">Cotizar</span>
                                </button>
                                <button
                                  onClick={() => openWhatsAppComposer(client, false)}
                                  title="WhatsApp"
                                  className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700"
                                >
                                  <MessageCircle className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => {
                                    setEditingClient(client);
                                    setClientModalOpen(true);
                                  }}
                                  title="Editar"
                                  className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-800"
                                >
                                  <Edit3 className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteClient(client.id)}
                                  title="Eliminar"
                                  className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* MÓDULO 4: PIPELINE KANBAN                                        */}
          {/* ================================================================ */}
          {activeTab === 'pipeline' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm">
                <p className="text-xs text-slate-600">
                  Arrastra tarjetas entre columnas o usa <strong className="text-slate-900">← / →</strong> para mover oportunidades.
                </p>
                <span className="text-xs font-semibold text-indigo-600">
                  Total Pipeline: {formatCurrency(centralIntel.pipelineValue, workshop.currency)}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6 gap-4 items-start">
                {PIPELINE_STAGES.map((stage, stageIdx) => {
                  const stageClients = clients.filter((c) => c.stage === stage.id);
                  const stageTotal = stageClients.reduce(
                    (sum, c) => sum + (Number(c.estimatedValue) || 0),
                    0
                  );
                  const isDragOver = dragOverStage === stage.id;

  return (
                    <div
                      key={stage.id}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragOverStage(stage.id);
                      }}
                      onDragLeave={() => setDragOverStage(null)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setDragOverStage(null);
                        if (draggedClientId) {
                          moveClientStage(draggedClientId, stage.id);
                          setDraggedClientId(null);
                        }
                      }}
                      className={`rounded-xl border p-3 min-h-[260px] transition-all ${
                        isDragOver
                          ? 'bg-indigo-50/70 border-indigo-400 ring-2 ring-indigo-200'
                          : 'bg-slate-100/70 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2 px-1">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${stage.dot}`} />
                          <h3 className="text-xs font-semibold text-slate-800 truncate">{stage.label}</h3>
                        </div>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                          {stageClients.length}
                        </span>
                      </div>
                      <p className="text-[11px] font-medium text-slate-500 px-1 mb-3">
                        {formatCurrency(stageTotal, workshop.currency)}
                      </p>

                      <div className="space-y-2.5">
                        {stageClients.map((client) => (
                          <div
                            key={client.id}
                            draggable
                            onDragStart={() => setDraggedClientId(client.id)}
                            onDragEnd={() => {
                              setDraggedClientId(null);
                              setDragOverStage(null);
                            }}
                            className="bg-white border border-slate-200 rounded-xl p-3 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all cursor-grab active:cursor-grabbing"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-slate-900 truncate">{client.company}</p>
                                <p className="text-[11px] text-slate-500 truncate">
                                  {client.name} · {client.city || 'CO'}
                                </p>
                              </div>
                            </div>
                            <p className="mt-2 text-[11px] text-slate-700 bg-slate-50 rounded-lg px-2 py-1.5 border border-slate-100 line-clamp-2">
                              {client.lastPart || 'Trabajo metalmecánico'}
                            </p>
                            <div className="mt-2.5 flex items-center justify-between">
                              <span className="text-xs font-bold text-indigo-700">
                                {formatCurrency(client.estimatedValue, workshop.currency)}
                              </span>
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => openQuoterForClient(client)}
                                  title="Cotizar"
                                  className="p-1 rounded hover:bg-indigo-50 text-indigo-600"
                                >
                                  <Calculator className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  onClick={() => openWhatsAppComposer(client, false)}
                                  title="WhatsApp"
                                  className="p-1 rounded hover:bg-emerald-50 text-emerald-600"
                                >
                                  <MessageCircle className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                            <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between gap-1">
                              <button
                                disabled={stageIdx === 0}
                                onClick={() =>
                                  moveClientStage(client.id, PIPELINE_STAGES[stageIdx - 1].id)
                                }
                                className="flex-1 py-1 rounded-md border border-slate-200 text-[11px] font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-35 flex items-center justify-center gap-0.5"
                              >
                                <ChevronLeft className="h-3 w-3" /> Ant.
                              </button>
                              <button
                                disabled={stageIdx === PIPELINE_STAGES.length - 1}
                                onClick={() =>
                                  moveClientStage(client.id, PIPELINE_STAGES[stageIdx + 1].id)
                                }
                                className="flex-1 py-1 rounded-md border border-slate-200 text-[11px] font-medium text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-35 flex items-center justify-center gap-0.5"
                              >
                                Sig. <ChevronRight className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* MÓDULO 5: CONFIGURACIÓN (GEMINI API, LOGO, TARIFAS CO Y DB)      */}
          {/* ================================================================ */}
          {activeTab === 'settings' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Identidad Colombiana & Logo Editable */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
                  <Building2 className="h-5 w-5 text-indigo-600" />
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900">
                      Identidad del Taller (Colombia) & Logo Modificable
                    </h2>
                    <p className="text-xs text-slate-500">
                      Se refleja al instante en el Sidebar y las cotizaciones PDF
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <WorkshopBrandBadge workshop={workshop} />
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={logoInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                    <button
                      onClick={() => logoInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium"
                    >
                      <Upload className="h-3.5 w-3.5" /> Subir Logo
                    </button>
                    {workshop.logoUrl && (
                      <button
                        onClick={() => setWorkshop((p) => ({ ...p, logoUrl: '' }))}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-600 hover:text-rose-600"
                      >
                        Quitar
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">URL de Logo</label>
                    <input
                      type="url"
                      placeholder="https://.../logo.png"
                      value={workshop.logoUrl.startsWith('data:') ? '' : workshop.logoUrl}
                      onChange={(e) => setWorkshop((p) => ({ ...p, logoUrl: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Icono si no hay imagen
                    </label>
                    <div className="flex gap-2">
                      {[
                        { id: 'cpu', label: 'CNC' },
                        { id: 'wrench', label: 'Taller' },
                        { id: 'layers', label: '5 Ejes' },
                      ].map((preset) => (
                        <button
                          key={preset.id}
                          onClick={() =>
                            setWorkshop((p) => ({ ...p, logoPreset: preset.id, logoUrl: '' }))
                          }
                          className={`flex-1 py-2 rounded-lg border text-xs font-medium ${
                            workshop.logoPreset === preset.id && !workshop.logoUrl
                              ? 'bg-indigo-50 border-indigo-400 text-indigo-700'
                              : 'bg-white border-slate-200 text-slate-600'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Razón Social</label>
                    <input
                      type="text"
                      value={workshop.name}
                      onChange={(e) => setWorkshop((p) => ({ ...p, name: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">NIT</label>
                    <input
                      type="text"
                      value={workshop.nit}
                      onChange={(e) => setWorkshop((p) => ({ ...p, nit: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Ciudad / Sede</label>
                    <input
                      type="text"
                      value={workshop.city}
                      onChange={(e) => setWorkshop((p) => ({ ...p, city: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      WhatsApp (+57)
                    </label>
                    <input
                      type="text"
                      value={workshop.phone}
                      onChange={(e) => setWorkshop((p) => ({ ...p, phone: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Dirección de Planta
                  </label>
                  <input
                    type="text"
                    value={workshop.address}
                    onChange={(e) => setWorkshop((p) => ({ ...p, address: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              {/* Apartado Gemini API + Tarifas Hora-Máquina Colombia */}
              <div className="space-y-6">
                {/* Tarjeta Gemini Vision API */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2.5">
                      <Key className="h-5 w-5 text-indigo-600" />
                      <div>
                        <h2 className="text-sm font-semibold text-slate-900">
                          Conexión Google Gemini API (Análisis de Planos)
                        </h2>
                        <p className="text-xs text-slate-500">
                          Tu clave se guarda localmente en este navegador para analizar planos en vivo
                        </p>
                      </div>
                    </div>
                    <a
                      href="https://aistudio.google.com/apikey"
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-semibold text-indigo-600 hover:underline flex items-center gap-1"
                    >
                      Obtener Key <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Gemini API Key
                      </label>
                      <div className="flex gap-2">
                        <input
                          type={showApiKeyPlain ? 'text' : 'password'}
                          placeholder="AIzaSy..."
                          value={workshop.geminiApiKey}
                          onChange={(e) =>
                            setWorkshop((p) => ({ ...p, geminiApiKey: e.target.value }))
                          }
                          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono"
                        />
                        <button
                          type="button"
                          onClick={() => setShowApiKeyPlain((v) => !v)}
                          className="px-2.5 rounded-lg border border-slate-200 text-xs text-slate-600 hover:bg-slate-50"
                        >
                          {showApiKeyPlain ? 'Ocultar' : 'Ver'}
                        </button>
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-xs font-medium text-slate-600">Modelo</label>
                        <button
                          type="button"
                          disabled={loadingGeminiModels}
                          onClick={async () => {
                            setLoadingGeminiModels(true);
                            try {
                              const list = await fetchAvailableGeminiModels(workshop.geminiApiKey);
                              if (list.length > 0) {
                                setAvailableGeminiModels(list);
                                if (!list.some((m) => m.id === workshop.geminiModel)) {
                                  setWorkshop((p) => ({ ...p, geminiModel: list[0].id }));
                                }
                                notify(`${list.length} modelos Gemini detectados con tu API Key.`);
                              }
                            } catch (err) {
                              notify(err.message, 'error');
                            } finally {
                              setLoadingGeminiModels(false);
                            }
                          }}
                          className="text-[11px] font-semibold text-indigo-600 hover:underline disabled:opacity-50"
                        >
                          {loadingGeminiModels ? 'Detectando...' : 'Detectar modelos'}
                        </button>
                      </div>
                      <select
                        value={workshop.geminiModel}
                        onChange={(e) => setWorkshop((p) => ({ ...p, geminiModel: e.target.value }))}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium bg-white"
                      >
                        {availableGeminiModels.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Tarifas CNC, Convencional y Soldadura */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                  <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
                    <Gauge className="h-5 w-5 text-indigo-600" />
                    <div>
                      <h2 className="text-sm font-semibold text-slate-900">
                        Tarifas Hora-Máquina Colombia & Capacidad
                      </h2>
                      <p className="text-xs text-slate-500">
                        Valores en {workshop.currency}/hora para CNC, Convencional y Soldadura
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">Moneda</label>
                      <select
                        value={workshop.currency}
                        onChange={(e) => setWorkshop((p) => ({ ...p, currency: e.target.value }))}
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-semibold"
                      >
                        <option value="COP">COP ($)</option>
                        <option value="USD">USD (US$)</option>
                        <option value="EUR">EUR (€)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">Margen (%)</label>
                      <input
                        type="number"
                        value={workshop.marginPercent}
                        onChange={(e) =>
                          setWorkshop((p) => ({ ...p, marginPercent: Number(e.target.value) }))
                        }
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">IVA DIAN (%)</label>
                      <input
                        type="number"
                        value={workshop.taxRate}
                        onChange={(e) =>
                          setWorkshop((p) => ({ ...p, taxRate: Number(e.target.value) }))
                        }
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Capacidad/sem (h)
                      </label>
                      <input
                        type="number"
                        value={workshop.weeklyCapacityHours}
                        onChange={(e) =>
                          setWorkshop((p) => ({
                            ...p,
                            weeklyCapacityHours: Number(e.target.value),
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-semibold"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-60 overflow-y-auto pr-1">
                    {MACHINING_METHODS.map((m) => (
                      <div key={m.id}>
                        <label className="block text-[10px] font-medium text-slate-500 mb-1 truncate">
                          {m.name}
                        </label>
                        <input
                          type="number"
                          min="1000"
                          value={workshop[m.rateKey]}
                          onChange={(e) =>
                            setWorkshop((p) => ({ ...p, [m.rateKey]: Number(e.target.value) }))
                          }
                          className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Conexión WhatsApp en Tiempo Real (Simulador / Evolution API / Meta Cloud API + Supabase) */}
              <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2.5">
                    <MessageCircle className="h-5 w-5 text-emerald-600" />
                    <div>
                      <h2 className="text-sm font-semibold text-slate-900">
                        Conexión WhatsApp en Tiempo Real (Chat Interno + Detector PDF/Planos)
                      </h2>
                      <p className="text-xs text-slate-500">
                        Elige entre modo simulador local, tu servidor QR Evolution API o Meta Cloud API vía Supabase
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: 'simulator', label: 'Simulador Local' },
                      { id: 'evolution', label: 'Evolution API (QR)' },
                      { id: 'cloud_api', label: 'Meta Cloud + Supabase' },
                    ].map((mode) => (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setWorkshop((p) => ({ ...p, whatsappMode: mode.id }))}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                          workshop.whatsappMode === mode.id
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {mode.label}
                      </button>
                    ))}
                  </div>
                </div>

                {workshop.whatsappMode === 'simulator' && (
                  <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span>
                      En <strong>Simulador Local</strong> puedes leer, responder y probar la recepción automática de planos PDF/imagen dentro de{' '}
                      <strong>WhatsApp Chats</strong>. Para conectar tu línea real en segundo plano sin bloqueos del navegador, selecciona Evolution API o Meta Cloud + Supabase.
                    </span>
                    <button
                      onClick={() => navigateTo('whatsapp')}
                      className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-amber-900 font-semibold shrink-0 hover:bg-amber-100"
                    >
                      Ir a WhatsApp Chats
                    </button>
                  </div>
                )}

                {workshop.whatsappMode === 'evolution' && (
                  <div className="space-y-4">
                    <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-950 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span>
                        <strong>Arquitectura SaaS (0 instalación en el PC del cliente):</strong> solo tú alojas{' '}
                        <strong>1 servidor central Evolution API</strong> en la nube (Railway/Render/VPS o{' '}
                        <code className="font-mono bg-white/80 px-1 rounded">VITE_EVOLUTION_API_URL</code>). Cada taller cliente solo entra al CRM, genera su instancia única y escanea su QR.
                      </span>
                      {SAAS_EVO_URL && (
                        <span className="px-2.5 py-1 rounded-full bg-white border border-emerald-300 text-emerald-800 font-semibold shrink-0">
                          Servidor SaaS preconfigurado ✓
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          URL Servidor Cloud Evolution API
                        </label>
                        <input
                          type="url"
                          placeholder="https://evolution-tu-saas.up.railway.app"
                          value={workshop.waEvolutionUrl || ''}
                          onChange={(e) => setWorkshop((p) => ({ ...p, waEvolutionUrl: e.target.value }))}
                          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          ID Instancia Única del Cliente
                        </label>
                        <input
                          type="text"
                          placeholder={buildWorkshopInstanceSlug(workshop)}
                          value={workshop.waEvolutionInstance || ''}
                          onChange={(e) =>
                            setWorkshop((p) => ({ ...p, waEvolutionInstance: e.target.value }))
                          }
                          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          API Key Maestra / Instancia
                        </label>
                        <input
                          type="password"
                          placeholder={SAAS_EVO_KEY ? 'Preconfigurada en servidor SaaS' : 'Tu API Key Cloud'}
                          value={workshop.waEvolutionApiKey || ''}
                          onChange={(e) =>
                            setWorkshop((p) => ({ ...p, waEvolutionApiKey: e.target.value }))
                          }
                          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Polling en Vivo (segundos)
                        </label>
                        <input
                          type="number"
                          min={4}
                          max={60}
                          value={workshop.waPollSeconds || 8}
                          onChange={(e) =>
                            setWorkshop((p) => ({
                              ...p,
                              waPollSeconds: Math.max(4, Number(e.target.value) || 8),
                            }))
                          }
                          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const slug = buildWorkshopInstanceSlug(workshop);
                          setWorkshop((p) => ({
                            ...p,
                            waEvolutionInstance: slug,
                            waEvolutionUrl: p.waEvolutionUrl || SAAS_EVO_URL || '',
                            waEvolutionApiKey: p.waEvolutionApiKey || SAAS_EVO_KEY || '',
                          }));
                          notify(`Instancia asignada para este taller: ${slug}`);
                        }}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700"
                      >
                        Generar Instancia Única ({buildWorkshopInstanceSlug(workshop)})
                      </button>
                      <button
                        type="button"
                        disabled={evoStatus.loading}
                        onClick={async () => {
                          setEvoStatus({ loading: true, state: '', qrBase64: '', pairingCode: '', error: '' });
                          try {
                            const res = await WhatsAppService.connectEvolutionInstance(workshop);
                            setEvoStatus({
                              loading: false,
                              state: res.state,
                              qrBase64: res.qrBase64 || '',
                              pairingCode: res.pairingCode || '',
                              error: '',
                            });
                            if (res.state === 'open') {
                              notify('WhatsApp conectado en Evolution API (estado: open).');
                            } else {
                              notify('Código QR generado. Escanéalo desde tu WhatsApp.');
                            }
                          } catch (err) {
                            setEvoStatus({
                              loading: false,
                              state: 'error',
                              qrBase64: '',
                              pairingCode: '',
                              error: err.message,
                            });
                            notify(err.message, 'error');
                          }
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold disabled:opacity-50"
                      >
                        <Smartphone className="h-3.5 w-3.5" /> Conectar / Mostrar QR
                      </button>
                      <button
                        type="button"
                        disabled={evoStatus.loading}
                        onClick={async () => {
                          setEvoStatus((p) => ({ ...p, loading: true, error: '' }));
                          try {
                            const res = await WhatsAppService.checkEvolutionState(workshop);
                            setEvoStatus((p) => ({
                              ...p,
                              loading: false,
                              state: res.state,
                              qrBase64: res.state === 'open' ? '' : p.qrBase64,
                            }));
                            notify(`Estado de instancia: ${res.state}`);
                          } catch (err) {
                            setEvoStatus((p) => ({ ...p, loading: false, error: err.message }));
                            notify(err.message, 'error');
                          }
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700"
                      >
                        <RefreshCw className={`h-3.5 w-3.5 ${evoStatus.loading ? 'animate-spin' : ''}`} /> Verificar Estado
                      </button>
                      {evoStatus.state && (
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                            evoStatus.state === 'open'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : evoStatus.state === 'connecting'
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}
                        >
                          Estado: {evoStatus.state}
                        </span>
                      )}
                    </div>

                    {evoStatus.error && (
                      <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
                        {evoStatus.error} — Asegúrate de tener corriendo <code className="font-mono">evolution-api/docker-compose.yml</code> con <code className="font-mono">CORS_ORIGIN=*</code>.
                      </div>
                    )}

                    {evoStatus.qrBase64 && (
                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center gap-4">
                        <img
                          src={evoStatus.qrBase64}
                          alt="QR WhatsApp Evolution API"
                          className="h-44 w-44 rounded-xl border border-slate-200 bg-white p-2 shrink-0"
                        />
                        <div className="space-y-1.5 text-xs text-slate-600">
                          <p className="font-semibold text-slate-900">
                            Escanea este QR desde tu teléfono:
                          </p>
                          <p>1. Abre WhatsApp en tu celular → <strong>Dispositivos vinculados</strong>.</p>
                          <p>2. Toca <strong>Vincular un dispositivo</strong> y escanea este código.</p>
                          <p>3. Luego presiona <strong>Verificar Estado</strong> y entra a <strong>WhatsApp Chats</strong> para leer/responder y analizar planos PDF/imagen en vivo.</p>
                          {evoStatus.pairingCode && (
                            <p className="font-mono text-indigo-700 font-semibold pt-1">
                              Código de emparejamiento: {evoStatus.pairingCode}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {workshop.whatsappMode === 'cloud_api' && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Meta Phone Number ID
                      </label>
                      <input
                        type="text"
                        placeholder="1049283719283..."
                        value={workshop.waCloudPhoneId || ''}
                        onChange={(e) =>
                          setWorkshop((p) => ({ ...p, waCloudPhoneId: e.target.value }))
                        }
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Meta Cloud Access Token
                      </label>
                      <input
                        type="password"
                        placeholder="EAAG..."
                        value={workshop.waCloudToken || ''}
                        onChange={(e) => setWorkshop((p) => ({ ...p, waCloudToken: e.target.value }))}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Intervalo Polling Supabase (seg)
                      </label>
                      <input
                        type="number"
                        min={3}
                        max={60}
                        value={workshop.waPollSeconds || 8}
                        onChange={(e) =>
                          setWorkshop((p) => ({
                            ...p,
                            waPollSeconds: Math.max(3, Number(e.target.value) || 8),
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono"
                      />
                    </div>
                    <p className="md:col-span-3 text-[11px] text-slate-500">
                      Configura también tu URL y Anon Key de Supabase abajo y crea la tabla <code className="font-mono bg-slate-100 px-1 rounded">whatsapp_messages</code> del SQL incluido para recibir en tiempo real los webhooks entrantes con planos PDF/imagen.
                    </p>
                  </div>
                )}
              </div>

              {/* Base de Datos + PWA */}
              <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2.5">
                    <Database className="h-5 w-5 text-indigo-600" />
                    <div>
                      <h2 className="text-sm font-semibold text-slate-900">
                        Base de Datos (Supabase / PostgreSQL) & Respaldo JSON
                      </h2>
                      <p className="text-xs text-slate-500">
                        Arquitectura desacoplada lista para sincronización cloud y app instalable (PC/Móvil)
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={handleInstallPwa}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-semibold"
                    >
                      <Smartphone className="h-3.5 w-3.5" />
                      {isAppInstalled ? 'PWA Instalada ✓' : 'Instalar App'}
                    </button>
                    <button
                      onClick={handleExportBackup}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium"
                    >
                      <Download className="h-3.5 w-3.5" /> Exportar JSON
                    </button>
                    <input
                      ref={importJsonRef}
                      type="file"
                      accept=".json"
                      onChange={handleImportBackup}
                      className="hidden"
                    />
                    <button
                      onClick={() => importJsonRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium"
                    >
                      <Upload className="h-3.5 w-3.5" /> Importar JSON
                    </button>
                    <button
                      onClick={() => {
                        DbAdapter.reset();
                        setWorkshop(DEFAULT_WORKSHOP);
                        setClients(INITIAL_CLIENTS);
                        setQuotes(INITIAL_QUOTES);
                        setWhatsappChats(INITIAL_WHATSAPP_CHATS);
                        notify('Datos restaurados al perfil Colombia demo.');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-xs font-medium text-rose-700"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Restablecer Demo
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Supabase Project URL
                    </label>
                    <input
                      type="url"
                      placeholder="https://xyzcompany.supabase.co"
                      value={workshop.supabaseUrl}
                      onChange={(e) => setWorkshop((p) => ({ ...p, supabaseUrl: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Supabase Anon Key
                    </label>
                    <input
                      type="password"
                      placeholder="eyJhbGciOi..."
                      value={workshop.supabaseAnonKey}
                      onChange={(e) =>
                        setWorkshop((p) => ({ ...p, supabaseAnonKey: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={async () => {
                        if (!workshop.supabaseUrl || !workshop.supabaseAnonKey) {
                          notify('Ingresa Project URL y Anon/Publishable Key de Supabase.', 'info');
                          return;
                        }
                        try {
                          const res = await DbAdapter.syncToSupabase(workshop, { clients, quotes });
                          setWorkshop((p) => ({ ...p, cloudConnected: true }));
                          notify(`Sincronizado en Supabase: ${res.syncedClients} clientes y ${res.syncedQuotes} cotizaciones.`);
                        } catch (err) {
                          notify(err.message, 'error');
                        }
                      }}
                      className="flex-1 py-2 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                    >
                      <ShieldCheck className="h-4 w-4 text-emerald-400" /> Subir a Supabase
                    </button>
                    <button
                      onClick={async () => {
                        try {
                          const pulled = await DbAdapter.pullFromSupabase(workshop);
                          if (pulled.clients.length > 0) setClients(pulled.clients);
                          if (pulled.quotes.length > 0) setQuotes(pulled.quotes);
                          setWorkshop((p) => ({ ...p, cloudConnected: true }));
                          notify(`Descargados ${pulled.clients.length} clientes y ${pulled.quotes.length} cotizaciones.`);
                        } catch (err) {
                          notify(err.message, 'error');
                        }
                      }}
                      className="py-2 px-3 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold"
                    >
                      Traer de Cloud
                    </button>
                    <button
                      onClick={() => setShowSqlSchema((v) => !v)}
                      className="py-2 px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium"
                    >
                      {showSqlSchema ? 'Ocultar SQL' : 'Ver SQL'}
                    </button>
                  </div>
                </div>

                {showSqlSchema && (
                  <div className="relative rounded-xl bg-slate-950 text-slate-100 p-4 font-mono text-[11px] overflow-x-auto">
                    <button
                      onClick={() => handleCopyText(SUPABASE_SQL_SCHEMA, 'sql')}
                      className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] flex items-center gap-1"
                    >
                      {copiedId === 'sql' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      Copiar SQL
                    </button>
                    <pre className="leading-relaxed">{SUPABASE_SQL_SCHEMA}</pre>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'saas_admin' && isSuperadmin && (
            <SaasAdminView
              session={authSession}
              supabaseUrl={workshop.supabaseUrl || SAAS_SUPABASE_URL}
              supabaseKey={workshop.supabaseAnonKey || SAAS_SUPABASE_ANON}
            />
          )}
        </main>
      </div>

      {/* ================================================================== */}
      {/* MODAL RÁPIDO: CONFIGURAR Y PROBAR GEMINI API KEY                   */}
      {/* ================================================================== */}
      {showGeminiQuickModal && (
        <div className="no-print fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="h-9 w-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
                  <Sparkles className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Google Gemini Vision API
                  </h3>
                  <p className="text-xs text-slate-500">
                    Analiza planos reales (PNG/JPG/WEBP) y extrae cotas y procesos
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowGeminiQuickModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  API Key de Google AI Studio
                </label>
                <input
                  type={showApiKeyPlain ? 'text' : 'password'}
                  placeholder="AIzaSy..."
                  value={workshop.geminiApiKey}
                  onChange={(e) => setWorkshop((p) => ({ ...p, geminiApiKey: e.target.value }))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <div className="mt-1.5 flex items-center justify-between text-[11px]">
                  <button
                    type="button"
                    onClick={() => setShowApiKeyPlain((v) => !v)}
                    className="text-slate-500 hover:text-slate-800"
                  >
                    {showApiKeyPlain ? 'Ocultar clave' : 'Mostrar clave'}
                  </button>
                  <a
                    href="https://aistudio.google.com/apikey"
                    target="_blank"
                    rel="noreferrer"
                    className="text-indigo-600 font-medium hover:underline flex items-center gap-1"
                  >
                    Crear API Key gratis <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-medium text-slate-600">
                    Modelo Gemini Vision
                  </label>
                  <button
                    type="button"
                    disabled={loadingGeminiModels}
                    onClick={async () => {
                      setLoadingGeminiModels(true);
                      try {
                        const list = await fetchAvailableGeminiModels(workshop.geminiApiKey);
                        if (list.length > 0) {
                          setAvailableGeminiModels(list);
                          if (!list.some((m) => m.id === workshop.geminiModel)) {
                            setWorkshop((p) => ({ ...p, geminiModel: list[0].id }));
                          }
                          notify(`${list.length} modelos Gemini detectados.`);
                        }
                      } catch (err) {
                        notify(err.message, 'error');
                      } finally {
                        setLoadingGeminiModels(false);
                      }
                    }}
                    className="text-[11px] font-semibold text-indigo-600 hover:underline disabled:opacity-50"
                  >
                    {loadingGeminiModels ? 'Detectando...' : 'Detectar modelos activos'}
                  </button>
                </div>
                <select
                  value={workshop.geminiModel}
                  onChange={(e) => setWorkshop((p) => ({ ...p, geminiModel: e.target.value }))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium bg-white"
                >
                  {availableGeminiModels.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setShowGeminiQuickModal(false)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700"
              >
                Cerrar
              </button>
              <button
                onClick={() => {
                  setShowGeminiQuickModal(false);
                  navigateTo('quoter');
                  executeBlueprintAnalysis(quoteDraft.blueprintImage);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
              >
                <Sparkles className="h-3.5 w-3.5" /> Guardar y Analizar Plano
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* MODAL: NUEVO / EDITAR CLIENTE COLOMBIA                             */}
      {/* ================================================================== */}
      {clientModalOpen && (
        <div className="no-print fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-slate-900">
                {editingClient ? 'Editar Cliente / Lead' : 'Nuevo Cliente / Lead (Colombia)'}
              </h3>
              <button
                onClick={() => {
                  setClientModalOpen(false);
                  setEditingClient(null);
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveClientForm} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Nombre Contacto *
                  </label>
                  <input
                    name="name"
                    required
                    defaultValue={editingClient?.name || ''}
                    placeholder="Ing. Camilo Restrepo"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Empresa *</label>
                  <input
                    name="company"
                    required
                    defaultValue={editingClient?.company || ''}
                    placeholder="Industrias Metálicas S.A.S."
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Ciudad</label>
                  <input
                    name="city"
                    defaultValue={editingClient?.city || 'Bogotá D.C.'}
                    placeholder="Medellín / Cali / Bogotá"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    WhatsApp (+57)
                  </label>
                  <input
                    name="phone"
                    defaultValue={editingClient?.phone || '573'}
                    placeholder="573104829103"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Fuente</label>
                  <select
                    name="source"
                    defaultValue={editingClient?.source || 'WhatsApp Directo'}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white"
                  >
                    <option value="WhatsApp Directo">WhatsApp Directo</option>
                    <option value="Referidos">Referidos</option>
                    <option value="Cotizador Web">Cotizador Web</option>
                    <option value="Licitación B2B">Licitación B2B</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Estado</label>
                  <select
                    name="status"
                    defaultValue={editingClient?.status || 'En negociación'}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white"
                  >
                    <option value="Activo">Activo</option>
                    <option value="En negociación">En negociación</option>
                    <option value="Perdido">Perdido</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Trabajo / Pieza
                  </label>
                  <input
                    name="lastPart"
                    defaultValue={editingClient?.lastPart || ''}
                    placeholder="Eje SAE 4140 + Cuñero"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Valor Estimado ({workshop.currency})
                  </label>
                  <input
                    name="estimatedValue"
                    type="number"
                    min="0"
                    defaultValue={editingClient?.estimatedValue || 2500000}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setClientModalOpen(false);
                    setEditingClient(null);
                  }}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                >
                  {editingClient ? 'Guardar Cambios' : 'Crear Lead'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* MODAL: COMPOSITOR WHATSAPP                                         */}
      {/* ================================================================== */}
      {waModalClient && (
        <div className="no-print fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="h-9 w-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <MessageCircle className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Enviar WhatsApp a {waModalClient.name}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {waModalClient.company} · +{sanitizePhoneForWhatsApp(waModalClient.phone)}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setWaModalClient(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <textarea
              rows={8}
              value={waCustomMessage}
              onChange={(e) => setWaCustomMessage(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs sm:text-sm text-slate-800 leading-relaxed focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                onClick={() => handleCopyText(waCustomMessage, 'wa-msg')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700"
              >
                {copiedId === 'wa-msg' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                Copiar Texto
              </button>
              <div className="flex gap-2">
                <button
                  onClick={() => setWaModalClient(null)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700"
                >
                  Cerrar
                </button>
                <button
                  onClick={launchWhatsAppLink}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                >
                  <Send className="h-3.5 w-3.5" /> Abrir en WhatsApp
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* MODAL: GENERADOR & VISTA PREVIA PDF OFICIAL COLOMBIA               */}
      {/* ================================================================== */}
      {pdfModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-6 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden my-auto">
            <div className="no-print px-5 py-3.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-indigo-400" />
                <span className="text-sm font-semibold">
                  Documento PDF de Cotización — {quoteDraft.folio}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleSendQuotePdfViaWhatsApp}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold"
                >
                  <Send className="h-3.5 w-3.5" /> Enviar PDF por WhatsApp
                </button>
                <button
                  onClick={handleDownloadRealPdf}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold"
                >
                  <Download className="h-3.5 w-3.5" /> Descargar PDF
                </button>
                <button
                  onClick={handleDownloadQuoteHtml}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium"
                >
                  <FileText className="h-3.5 w-3.5" /> HTML
                </button>
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium"
                >
                  <Printer className="h-3.5 w-3.5" /> Imprimir
                </button>
                <button
                  onClick={() => setPdfModalOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div id="printable-quote-pdf" className="p-6 sm:p-10 bg-white text-slate-900 space-y-6">
              <div className="flex flex-col sm:flex-row justify-between gap-4 border-b-2 border-indigo-600 pb-5">
                <div className="flex items-start gap-3.5">
                  <div className="h-12 w-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center overflow-hidden shrink-0">
                    {workshop.logoUrl ? (
                      <img
                        src={workshop.logoUrl}
                        alt={workshop.name}
                        className="h-full w-full object-cover bg-white"
                      />
                    ) : workshop.logoPreset === 'wrench' ? (
                      <Wrench className="h-6 w-6" />
                    ) : workshop.logoPreset === 'layers' ? (
                      <Layers className="h-6 w-6" />
                    ) : (
                      <Cpu className="h-6 w-6" />
                    )}
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">{workshop.name}</h2>
                    <p className="text-xs text-slate-500">{workshop.tagline}</p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      NIT: {workshop.nit} · {workshop.regime} · {workshop.address}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      WhatsApp: +{sanitizePhoneForWhatsApp(workshop.phone)} · {workshop.email}
                    </p>
                  </div>
                </div>
                <div className="sm:text-right">
                  <span className="inline-block px-3 py-1 rounded-md bg-indigo-50 text-indigo-700 text-xs font-bold uppercase tracking-wider">
                    Cotización Oficial
                  </span>
                  <p className="text-lg font-mono font-bold text-slate-900 mt-1">{quoteDraft.folio}</p>
                  <p className="text-xs text-slate-500">
                    {workshop.city} · {new Date().toLocaleDateString('es-CO')} · Vigencia: 15 días
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="sm:col-span-2 space-y-1 text-xs">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Cotizado Para
                  </p>
                  <p className="text-sm font-bold text-slate-900">{selectedQuoteClient.company}</p>
                  <p className="text-slate-700">
                    Atención: {selectedQuoteClient.name} ({selectedQuoteClient.city || 'Colombia'})
                  </p>
                  <p className="text-slate-600">
                    WhatsApp: +{sanitizePhoneForWhatsApp(selectedQuoteClient.phone)} ·{' '}
                    {selectedQuoteClient.email}
                  </p>
                  <div className="pt-2 flex flex-wrap gap-2 text-[11px]">
                    <span className="px-2 py-0.5 rounded bg-white border border-slate-200 font-medium">
                      Material: <strong>{quoteCalc.material.name}</strong>
                    </span>
                    <span className="px-2 py-0.5 rounded bg-white border border-slate-200 font-medium">
                      Stock: <strong>{quoteCalc.rawStockLabel}</strong>
                    </span>
                    <span className="px-2 py-0.5 rounded bg-white border border-slate-200 font-medium">
                      Tolerancia: <strong>{quoteCalc.tolerance.badge}</strong>
                    </span>
                    <span className="px-2 py-0.5 rounded bg-white border border-slate-200 font-medium">
                      Acabado: <strong>{quoteCalc.finish.label.split(' ')[0]} {quoteCalc.finish.label.split(' ')[1]}</strong>
                    </span>
                  </div>
                </div>
                {quoteDraft.blueprintImage && (
                  <div className="rounded-lg border border-slate-300 bg-slate-950 h-28 overflow-hidden flex items-center justify-center">
                    {quoteDraft.blueprintMimeType === 'application/pdf' ||
                    quoteDraft.blueprintImage.startsWith('data:application/pdf') ? (
                      <div className="p-3 text-center text-white space-y-1">
                        <FileText className="h-6 w-6 text-rose-300 mx-auto" />
                        <p className="text-[10px] font-semibold truncate max-w-[160px]">
                          {quoteDraft.blueprintFileName || `${quoteDraft.blueprintCode}.pdf`}
                        </p>
                        <span className="inline-block px-1.5 py-0.5 rounded bg-rose-500/20 text-[9px] text-rose-200">
                          Plano PDF adjunto
                        </span>
                      </div>
                    ) : (
                      <img
                        src={quoteDraft.blueprintImage}
                        alt="Plano"
                        className="w-full h-full object-contain"
                      />
                    )}
                  </div>
                )}
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900 text-white">
                    <tr>
                      <th className="py-2.5 px-3">Concepto / Procesos Incluidos</th>
                      <th className="py-2.5 px-3 text-center">Especificación Técnica</th>
                      <th className="py-2.5 px-3 text-center">Cantidad</th>
                      <th className="py-2.5 px-3 text-right">Importe</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    <tr>
                      <td className="py-2.5 px-3 font-semibold text-slate-900">
                        Fabricación: {quoteDraft.partName} ({quoteDraft.blueprintCode})
                      </td>
                      <td className="py-2.5 px-3 text-center text-slate-600">
                        {quoteCalc.material.standard} ·{' '}
                        {quoteDraft.clientSuppliedMaterial
                          ? 'Material del cliente'
                          : `${quoteCalc.totalMaterialKg} kg bruto`}
                      </td>
                      <td className="py-2.5 px-3 text-center font-semibold">
                        {quoteDraft.quantity} pzas
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold">
                        {formatCurrency(quoteCalc.subtotal, workshop.currency)}
                      </td>
                    </tr>
                    {quoteCalc.operationsBreakdown.map((op) => (
                      <tr key={op.id} className="bg-slate-50/50 text-slate-600">
                        <td className="py-2 px-3 pl-6">
                          • {op.groupLabel}: <strong>{op.name}</strong>
                        </td>
                        <td className="py-2 px-3 text-center">
                          {op.isWelding
                            ? `Cordón ${quoteDraft.weldLengthCm} cm (${quoteDraft.weldPasses} pases) · ${quoteDraft.weldFiller}`
                            : `Setup ${op.setupMin} min + Ciclo ${op.cycleMinPerPart} min/pza`}
                        </td>
                        <td className="py-2 px-3 text-center">{op.totalHours} h</td>
                        <td className="py-2 px-3 text-right text-slate-500">Incluido</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-col sm:flex-row justify-between gap-6 pt-2">
                <div className="text-[11px] text-slate-500 space-y-1 max-w-md">
                  <p className="font-semibold text-slate-800 text-xs">Condiciones Comerciales:</p>
                  <p>• Tiempo de entrega: {quoteCalc.estimatedDays} días hábiles tras orden de compra.</p>
                  <p>• Forma de pago: {quoteDraft.paymentTerms}.</p>
                  <p>• {quoteDraft.commercialNotes}</p>
                </div>
                <div className="w-full sm:w-72 space-y-1.5 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <div className="flex justify-between text-slate-600">
                    <span>Precio Unitario (sin IVA):</span>
                    <span className="font-medium">
                      {formatCurrency(quoteCalc.unitPriceSubtotal, workshop.currency)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal:</span>
                    <span className="font-medium">
                      {formatCurrency(quoteCalc.subtotal, workshop.currency)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>IVA ({quoteCalc.activeTaxRate}%):</span>
                    <span className="font-medium">
                      {formatCurrency(quoteCalc.taxAmount, workshop.currency)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-indigo-700 border-t border-slate-300 pt-2">
                    <span>Total Neto:</span>
                    <span>{formatCurrency(quoteCalc.totalWithTax, workshop.currency)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
