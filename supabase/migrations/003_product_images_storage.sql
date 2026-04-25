-- تخزين صور المنتجات للوحة الإدارة (رفع ملفات → رابط عام)
-- نفّذ في SQL Editor أو عبر supabase db push

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- قراءة عامة للصور (الواجهة الأمامية تعرضها بدون تسجيل دخول)
drop policy if exists "product_images_public_read" on storage.objects;
create policy "product_images_public_read"
  on storage.objects for select
  to public
  using (bucket_id = 'product-images');

-- الرفع يتم عبر API بمفتاح service_role (يتجاوز RLS)؛ لا نفتح insert للعموم
