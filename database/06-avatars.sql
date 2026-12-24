-- รูปส่วนตัวเก็บได้บัญชีละหนึ่งไฟล์ ทุกคำขอต้องตรงกับรหัสผู้ใช้ที่ล็อกอิน
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('avatars','avatars',false,524288,array['image/webp']);

create policy own_profile_image on storage.objects for all to authenticated
using (bucket_id='avatars' and name=(select auth.uid())::text||'/profile.webp')
with check (bucket_id='avatars' and name=(select auth.uid())::text||'/profile.webp');
