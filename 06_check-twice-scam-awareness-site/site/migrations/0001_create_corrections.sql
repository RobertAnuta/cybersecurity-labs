-- Anonymous "Spotted a mistake?" messages. No name, email, IP address, user agent or cookie is stored.
CREATE TABLE IF NOT EXISTS corrections (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  page TEXT NOT NULL CHECK (page IN ('', '/report/', '/learn/', '/library/', '/toolkit/', '/privacy/')),
  message TEXT NOT NULL CHECK (length(message) BETWEEN 10 AND 1000)
);

CREATE INDEX IF NOT EXISTS idx_corrections_created_at ON corrections (created_at);
