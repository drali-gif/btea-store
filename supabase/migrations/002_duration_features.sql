-- مميزات كل مدة (اختياري) — JSON مثل: {"1m":["…"],"3m":["…"]}
alter table public.products
  add column if not exists duration_features jsonb;
