-- Esquema Multi-Taller (Auth + RLS por Administrador) para MechFlow CRM Colombia
-- Ejecuta este script en Supabase -> SQL Editor -> New Query -> Run

CREATE TABLE IF NOT EXISTS workshop_settings (
  id TEXT PRIMARY KEY,
  owner_id UUID UNIQUE DEFAULT auth.uid(),
  name TEXT NOT NULL,
  tagline TEXT,
  nit TEXT,
  city TEXT,
  regime TEXT,
  phone TEXT,
  email TEXT,
  address TEXT,
  logo_url TEXT,
  logo_preset TEXT DEFAULT 'cpu',
  currency TEXT DEFAULT 'COP',
  tax_rate NUMERIC DEFAULT 19,
  margin_percent NUMERIC DEFAULT 32,
  weekly_capacity_hours NUMERIC DEFAULT 160,
  rates_json JSONB DEFAULT '{}'::jsonb,
  config_json JSONB DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS clients (
  id TEXT PRIMARY KEY,
  owner_id UUID DEFAULT auth.uid(),
  name TEXT NOT NULL,
  company TEXT NOT NULL,
  city TEXT DEFAULT 'Bogotá D.C.',
  phone TEXT,
  email TEXT,
  source TEXT DEFAULT 'WhatsApp Directo',
  status TEXT DEFAULT 'Activo',
  stage TEXT DEFAULT 'nuevo',
  estimated_value NUMERIC DEFAULT 0,
  last_part TEXT,
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS quotes (
  id TEXT PRIMARY KEY,
  owner_id UUID DEFAULT auth.uid(),
  folio TEXT NOT NULL,
  client_id TEXT REFERENCES clients(id) ON DELETE SET NULL,
  company TEXT,
  part_name TEXT NOT NULL,
  material_id TEXT,
  material_name TEXT,
  quantity INTEGER DEFAULT 1,
  total_machining_hours NUMERIC DEFAULT 0,
  subtotal NUMERIC DEFAULT 0,
  total_amount NUMERIC DEFAULT 0,
  status TEXT DEFAULT 'Cotizada PDF',
  draft_json JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS whatsapp_messages (
  id TEXT PRIMARY KEY,
  owner_id UUID DEFAULT auth.uid(),
  client_id TEXT REFERENCES clients(id) ON DELETE SET NULL,
  phone TEXT NOT NULL,
  contact_name TEXT,
  direction TEXT CHECK (direction IN ('in', 'out')) NOT NULL,
  message_text TEXT,
  media_kind TEXT CHECK (media_kind IN ('image', 'pdf')),
  media_name TEXT,
  media_url TEXT,
  blueprint_detected BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Migración segura si ya habías ejecutado la versión v1 sin owner_id
ALTER TABLE workshop_settings ADD COLUMN IF NOT EXISTS owner_id UUID DEFAULT auth.uid();
ALTER TABLE workshop_settings ADD COLUMN IF NOT EXISTS tagline TEXT;
ALTER TABLE workshop_settings ADD COLUMN IF NOT EXISTS regime TEXT;
ALTER TABLE workshop_settings ADD COLUMN IF NOT EXISTS logo_url TEXT;
ALTER TABLE workshop_settings ADD COLUMN IF NOT EXISTS logo_preset TEXT DEFAULT 'cpu';
ALTER TABLE workshop_settings ADD COLUMN IF NOT EXISTS weekly_capacity_hours NUMERIC DEFAULT 160;
ALTER TABLE workshop_settings ADD COLUMN IF NOT EXISTS config_json JSONB DEFAULT '{}'::jsonb;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS owner_id UUID DEFAULT auth.uid();
ALTER TABLE quotes ADD COLUMN IF NOT EXISTS owner_id UUID DEFAULT auth.uid();
ALTER TABLE whatsapp_messages ADD COLUMN IF NOT EXISTS owner_id UUID DEFAULT auth.uid();

-- Permitir folios iguales entre talleres distintos (único por owner_id + folio)
ALTER TABLE quotes DROP CONSTRAINT IF EXISTS quotes_folio_key;
CREATE UNIQUE INDEX IF NOT EXISTS idx_quotes_owner_folio ON quotes (owner_id, folio);
CREATE INDEX IF NOT EXISTS idx_clients_owner ON clients (owner_id);
CREATE INDEX IF NOT EXISTS idx_quotes_owner ON quotes (owner_id);
CREATE INDEX IF NOT EXISTS idx_whatsapp_owner_phone ON whatsapp_messages (owner_id, phone);

-- Permisos de rol para Supabase Auth (authenticated) y anon
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE workshop_settings, clients, quotes, whatsapp_messages TO authenticated;
GRANT SELECT, INSERT ON TABLE whatsapp_messages TO anon;

-- Seguridad RLS estricta: cada administrador solo ve y edita los datos de su propio taller
ALTER TABLE workshop_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS allow_all_workshop_settings ON workshop_settings;
DROP POLICY IF EXISTS allow_all_clients ON clients;
DROP POLICY IF EXISTS allow_all_quotes ON quotes;
DROP POLICY IF EXISTS allow_all_whatsapp_messages ON whatsapp_messages;

DROP POLICY IF EXISTS owner_workshop_settings ON workshop_settings;
CREATE POLICY owner_workshop_settings ON workshop_settings
  FOR ALL TO authenticated
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS owner_clients ON clients;
CREATE POLICY owner_clients ON clients
  FOR ALL TO authenticated
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS owner_quotes ON quotes;
CREATE POLICY owner_quotes ON quotes
  FOR ALL TO authenticated
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS owner_whatsapp_messages ON whatsapp_messages;
CREATE POLICY owner_whatsapp_messages ON whatsapp_messages
  FOR ALL TO authenticated
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);
