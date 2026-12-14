-- Run once in the Neon SQL editor before deploying with DATABASE_URL.
CREATE TABLE IF NOT EXISTS inquiries (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
