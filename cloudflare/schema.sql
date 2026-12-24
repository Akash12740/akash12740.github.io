-- Public job postings only. Do not store personal information here.
CREATE TABLE IF NOT EXISTS public_feed (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  snapshot TEXT NOT NULL
);
