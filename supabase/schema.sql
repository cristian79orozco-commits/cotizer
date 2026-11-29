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
  subscription_status TEXT DEFAULT 'pending_approval',
  subscription_plan TEXT DEFAULT 'standard',
  subscription_until TIMESTAMPTZ,
  contact_whatsapp TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Migración segura para tablas existentes
ALTER TABLE workshop_settings ADD COLUMN IF NOT EXISTS subscription_status TEXT DEFAULT 'pending_approval';
ALTER TABLE workshop_settings ADD COLUMN IF NOT EXISTS subscription_plan TEXT DEFAULT 'standard';
ALTER TABLE workshop_settings ADD COLUMN IF NOT EXISTS subscription_until TIMESTAMPTZ;
ALTER TABLE workshop_settings ADD COLUMN IF NOT EXISTS contact_whatsapp TEXT DEFAULT '';
ALTER TABLE workshop_settings ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();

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

-- Seguridad RLS estricta con control de Licenciamiento SaaS:
ALTER TABLE workshop_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS allow_all_workshop_settings ON workshop_settings;
DROP POLICY IF EXISTS allow_all_clients ON clients;
DROP POLICY IF EXISTS allow_all_quotes ON quotes;
DROP POLICY IF EXISTS allow_all_whatsapp_messages ON whatsapp_messages;

-- 1. Políticas para Workshop Settings:
-- Los dueños pueden leer su propio taller
DROP POLICY IF EXISTS owner_workshop_settings ON workshop_settings;
CREATE POLICY owner_workshop_settings ON workshop_settings
  FOR SELECT TO authenticated
  USING (auth.uid() = owner_id OR auth.jwt() ->> 'email' = 'coprog@gmail.com');

-- Los dueños pueden registrar su taller inicial
DROP POLICY IF EXISTS owner_workshop_settings_insert ON workshop_settings;
CREATE POLICY owner_workshop_settings_insert ON workshop_settings
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = owner_id);

-- Los dueños pueden actualizar datos de su taller, y el Superadmin puede actualizar cualquier taller
DROP POLICY IF EXISTS owner_workshop_settings_update ON workshop_settings;
CREATE POLICY owner_workshop_settings_update ON workshop_settings
  FOR UPDATE TO authenticated
  USING (auth.uid() = owner_id OR auth.jwt() ->> 'email' = 'coprog@gmail.com')
  WITH CHECK (auth.uid() = owner_id OR auth.jwt() ->> 'email' = 'coprog@gmail.com');

-- Trigger de protección: los clientes no pueden auto-aprobarse cambiándose subscription_status
CREATE OR REPLACE FUNCTION prevent_unauthorized_status_change()
RETURNS TRIGGER AS $$
BEGIN
  IF (auth.jwt() ->> 'email' <> 'coprog@gmail.com' OR auth.jwt() ->> 'email' IS NULL) THEN
    -- Conservar los valores originales de suscripción si el que actualiza no es el Superadmin
    NEW.subscription_status := OLD.subscription_status;
    NEW.subscription_until := OLD.subscription_until;
    NEW.subscription_plan := OLD.subscription_plan;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS tr_protect_workshop_subscription ON workshop_settings;
CREATE TRIGGER tr_protect_workshop_subscription
  BEFORE UPDATE ON workshop_settings
  FOR EACH ROW
  EXECUTE FUNCTION prevent_unauthorized_status_change();

-- 2. Políticas para Clientes (Solo accesibles si la suscripción está 'active' o es Superadmin)
DROP POLICY IF EXISTS owner_clients ON clients;
CREATE POLICY owner_clients ON clients
  FOR ALL TO authenticated
  USING (
    auth.uid() = owner_id 
    AND (
      auth.jwt() ->> 'email' = 'coprog@gmail.com'
      OR EXISTS (
        SELECT 1 FROM workshop_settings 
        WHERE owner_id = auth.uid() 
        AND subscription_status = 'active'
      )
    )
  )
  WITH CHECK (
    auth.uid() = owner_id 
    AND (
      auth.jwt() ->> 'email' = 'coprog@gmail.com'
      OR EXISTS (
        SELECT 1 FROM workshop_settings 
        WHERE owner_id = auth.uid() 
        AND subscription_status = 'active'
      )
    )
  );

-- 3. Políticas para Cotizaciones (Solo accesibles si la suscripción está 'active' o es Superadmin)
DROP POLICY IF EXISTS owner_quotes ON quotes;
CREATE POLICY owner_quotes ON quotes
  FOR ALL TO authenticated
  USING (
    auth.uid() = owner_id 
    AND (
      auth.jwt() ->> 'email' = 'coprog@gmail.com'
      OR EXISTS (
        SELECT 1 FROM workshop_settings 
        WHERE owner_id = auth.uid() 
        AND subscription_status = 'active'
      )
    )
  )
  WITH CHECK (
    auth.uid() = owner_id 
    AND (
      auth.jwt() ->> 'email' = 'coprog@gmail.com'
      OR EXISTS (
        SELECT 1 FROM workshop_settings 
        WHERE owner_id = auth.uid() 
        AND subscription_status = 'active'
      )
    )
  );

-- 4. Políticas para WhatsApp
DROP POLICY IF EXISTS owner_whatsapp_messages ON whatsapp_messages;
CREATE POLICY owner_whatsapp_messages ON whatsapp_messages
  FOR ALL TO authenticated
  USING (
    auth.uid() = owner_id 
    AND (
      auth.jwt() ->> 'email' = 'coprog@gmail.com'
      OR EXISTS (
        SELECT 1 FROM workshop_settings 
        WHERE owner_id = auth.uid() 
        AND subscription_status = 'active'
      )
    )
  )
  WITH CHECK (
    auth.uid() = owner_id 
    AND (
      auth.jwt() ->> 'email' = 'coprog@gmail.com'
      OR EXISTS (
        SELECT 1 FROM workshop_settings 
        WHERE owner_id = auth.uid() 
        AND subscription_status = 'active'
      )
    )
  );

-- Activar automáticamente la cuenta del Superadmin en workshop_settings
UPDATE workshop_settings
SET subscription_status = 'active',
    subscription_plan = 'superadmin',
    subscription_until = NOW() + INTERVAL '10 years'
WHERE email = 'coprog@gmail.com' OR owner_id IN (
  SELECT id FROM auth.users WHERE email = 'coprog@gmail.com'
);

-- =============================================================
-- AUTO-CONFIRMACIÓN AUTOMÁTICA DE TODOS LOS FUTUROS REGISTROS
-- =============================================================
-- Con este trigger, NUNCA más tendrás que confirmar un correo a mano:
-- Todo usuario nuevo que se registre queda confirmado al instante en Supabase Auth.
CREATE OR REPLACE FUNCTION public.auto_confirm_new_users()
RETURNS TRIGGER AS $$
BEGIN
  NEW.email_confirmed_at := COALESCE(NEW.email_confirmed_at, NOW());
  NEW.confirmed_at := COALESCE(NEW.confirmed_at, NOW());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS tr_auto_confirm_users ON auth.users;
CREATE TRIGGER tr_auto_confirm_users
  BEFORE INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.auto_confirm_new_users();

-- Confirmar también a todos los que ya estén registrados hasta este momento:
UPDATE auth.users
SET email_confirmed_at = NOW(), confirmed_at = NOW()
WHERE email_confirmed_at IS NULL;
