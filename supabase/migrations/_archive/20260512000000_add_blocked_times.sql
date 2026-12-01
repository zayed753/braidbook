CREATE TABLE blocked_times (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  braider_id UUID NOT NULL REFERENCES profiles(profile_id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'Blocked time',
  notes TEXT,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  is_all_day BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CHECK (end_time > start_time)
);

ALTER TABLE blocked_times ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own blocked times" ON blocked_times FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE profile_id = blocked_times.braider_id AND user_id = auth.uid())
);

CREATE POLICY "Braiders manage blocked times" ON blocked_times FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE profile_id = blocked_times.braider_id AND user_id = auth.uid())
);

CREATE INDEX idx_blocked_times_braider ON blocked_times(braider_id);
CREATE INDEX idx_blocked_times_start ON blocked_times(start_time);

ALTER PUBLICATION supabase_realtime ADD TABLE blocked_times;