-- Add missing columns to users table per ER diagram
ALTER TABLE users ADD COLUMN IF NOT EXISTS telefone VARCHAR(20);
ALTER TABLE users ADD COLUMN IF NOT EXISTS cpf VARCHAR(14) UNIQUE;

-- Add reset_token columns if not already present (from migration 004)
ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token_expires TIMESTAMPTZ;

-- Create configuracoes_usuario table per ER diagram
CREATE TABLE IF NOT EXISTS configuracoes_usuario (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  idioma VARCHAR(10) DEFAULT 'pt-BR',
  tema VARCHAR(20) DEFAULT 'dark',
  fuso_horario VARCHAR(50) DEFAULT 'America/Sao_Paulo',
  criado_em TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  atualizado_em TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_config_user_id ON configuracoes_usuario(user_id);
