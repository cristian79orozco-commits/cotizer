-- Esquema PostgreSQL / Supabase (MechFlow CRM Colombia)
-- Ejecuta este script completo en: Supabase Dashboard -> SQL Editor -> New Query -> Run

CREATE TABLE IF NOT EXISTS workshop_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  nit TEXT,
  city TEXT,
  phone TEXT,
  email TEXT,
  address TEXT,
  currency TEXT DEFAULT 'COP',
  tax_rate NUMERIC DEFAULT 19,
  margin_percent NUMERIC DEFAULT 32,
  rates_json JSONB DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS clients (
  id TEXT PRIMARY KEY,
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
  folio TEXT UNIQUE NOT NULL,
  client_id TEXT REFERENCES clients(id) ON DELETE SET NULL,
  company TEXT,
  part_name TEXT NOT NULL,
  material_id TEXT,
  material_name TEXT,
  quantity INTEGER DEFAULT 1,
  total_machining_hours NUMERIC DEFAULT 0,
  subtotal NUMERIC DEFAULT 0,
  total_amount NUMERIC DEFAULT 0,
  status TEXT DEFAULT 'Enviada',
  draft_json JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS whatsapp_messages (
  id TEXT PRIMARY KEY,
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

CREATE INDEX IF NOT EXISTS idx_whatsapp_messages_phone ON whatsapp_messages (phone);
CREATE INDEX IF NOT EXISTS idx_quotes_client_id ON quotes (client_id);

-- Permisos de rol REST para Publishable Key (anon) y usuarios autenticados
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE workshop_settings, clients, quotes, whatsapp_messages TO anon, authenticated;

-- Habilitar acceso REST básico (ajusta con Supabase Auth si habilitas multi-tenant por usuario)
ALTER TABLE workshop_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_messages ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'workshop_settings' AND policyname = 'allow_all_workshop_settings') THEN
    CREATE POLICY allow_all_workshop_settings ON workshop_settings FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'clients' AND policyname = 'allow_all_clients') THEN
    CREATE POLICY allow_all_clients ON clients FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'quotes' AND policyname = 'allow_all_quotes') THEN
    CREATE POLICY allow_all_quotes ON quotes FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'whatsapp_messages' AND policyname = 'allow_all_whatsapp_messages') THEN
    CREATE POLICY allow_all_whatsapp_messages ON whatsapp_messages FOR ALL USING (true) WITH CHECK (true);
  END IF;
END $$;
