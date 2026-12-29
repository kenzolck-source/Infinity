CREATE TABLE IF NOT EXISTS infinity_v1 (
  owner TEXT NOT NULL PRIMARY KEY,
  revision TEXT NOT NULL,
  saved INTEGER NOT NULL,
  payload TEXT NOT NULL CHECK(length(payload) BETWEEN 40 AND 786432),
  challenge TEXT UNIQUE,
  envelope TEXT CHECK(length(envelope) = 80),
  expires INTEGER NOT NULL DEFAULT 0
) WITHOUT ROWID;
