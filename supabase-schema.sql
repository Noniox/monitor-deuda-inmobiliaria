-- ============================================
-- Monitor de Deuda Inmobiliaria - SQL Schema
-- ============================================
-- Ejecutar este script en Supabase SQL Editor
-- Dashboard > SQL Editor > New Query

-- 1. Tabla de configuración del usuario
CREATE TABLE IF NOT EXISTS user_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  property_price DECIMAL(12,2) NOT NULL,
  down_payment_percent DECIMAL(5,2) NOT NULL,
  construction_months INTEGER NOT NULL,
  interest_rate DECIMAL(5,2) NOT NULL,
  mortgage_years INTEGER DEFAULT 20,
  extra_contributions DECIMAL(12,2) DEFAULT 0,
  drive_folder_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

-- 2. Tabla de pagos procesados
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  payment_date DATE NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  reference TEXT,
  pdf_file_id TEXT,
  pdf_file_name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Habilitar Row Level Security (RLS)
ALTER TABLE user_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- 4. Políticas de seguridad - Solo usuarios autenticados pueden ver/modificar sus propios datos
CREATE POLICY "Users can view own config" ON user_config
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own config" ON user_config
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own config" ON user_config
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own config" ON user_config
  FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own payments" ON payments
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own payments" ON payments
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own payments" ON payments
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own payments" ON payments
  FOR DELETE USING (auth.uid() = user_id);

-- 5. Índices para mejor rendimiento
CREATE INDEX IF NOT EXISTS idx_user_config_user_id ON user_config(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_user_id ON payments(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_date ON payments(payment_date DESC);

-- ============================================
-- VERIFICACIÓN
-- ============================================
-- Ejecuta esto para verificar que las tablas se crearon correctamente:
-- SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';
