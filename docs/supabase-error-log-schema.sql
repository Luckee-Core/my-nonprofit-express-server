-- Included in docs/supabase-setup.sql — run that file instead for one-shot setup.
-- Typed error tables

CREATE TABLE IF NOT EXISTS thunk_errors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  event TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('fatal', 'error', 'warning')),
  message TEXT NOT NULL,
  stack TEXT,
  thunk_name TEXT,
  collection TEXT,
  entity_id TEXT,
  user_id UUID,
  app_slug TEXT NOT NULL DEFAULT 'my-nonprofit-console',
  environment TEXT NOT NULL DEFAULT 'development',
  release TEXT
);

CREATE INDEX IF NOT EXISTS thunk_errors_created_at_idx ON thunk_errors (created_at DESC);

CREATE TABLE IF NOT EXISTS api_errors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  event TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('fatal', 'error', 'warning')),
  message TEXT NOT NULL,
  stack TEXT,
  route_path TEXT NOT NULL,
  http_method TEXT,
  http_status INTEGER,
  app_slug TEXT NOT NULL DEFAULT 'my-nonprofit-express-server',
  environment TEXT NOT NULL DEFAULT 'development',
  release TEXT
);

CREATE INDEX IF NOT EXISTS api_errors_created_at_idx ON api_errors (created_at DESC);
