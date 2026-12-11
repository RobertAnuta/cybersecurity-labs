-- Contact form messages. No IP address, user agent or cookie is stored.
CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  reason TEXT NOT NULL CHECK (reason IN ('correction', 'question', 'feedback', 'other', 'privacy')),
  message TEXT NOT NULL CHECK (length(message) BETWEEN 10 AND 2000),
  reply_email TEXT
);

CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages (created_at);
