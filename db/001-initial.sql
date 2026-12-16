BEGIN;
CREATE TABLE IF NOT EXISTS enquiries (
  request_id uuid PRIMARY KEY,
  name varchar(100) NOT NULL,
  email varchar(254) NOT NULL,
  business varchar(150) NOT NULL,
  market varchar(100) NOT NULL,
  interest varchar(100) NOT NULL,
  website text,
  challenge varchar(2000) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS enquiries_created_idx ON enquiries (created_at DESC);
CREATE TABLE IF NOT EXISTS enquiry_limits (
  key varchar(64) PRIMARY KEY,
  expires_at timestamptz NOT NULL,
  hits smallint NOT NULL CHECK (hits > 0)
);
CREATE INDEX IF NOT EXISTS enquiry_limits_expires_idx ON enquiry_limits (expires_at);
COMMIT;
