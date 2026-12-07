-- Ordre des sections des fiches lecture et animé, par compte.

ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS detail_section_orders JSONB;

COMMENT ON COLUMN profiles.detail_section_orders IS
  'Ordre des blocs sous la couverture : { "work": [...], "anime": [...] }.';
