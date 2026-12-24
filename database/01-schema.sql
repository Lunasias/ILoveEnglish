-- เก็บตารางใน schema ที่ไม่เปิดให้หน้าเว็บอ่านตรง ๆ
create schema study;
revoke all on schema study from public;
grant usage on schema study to authenticated;

create table study.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null, goal int not null default 10 check(goal between 1 and 100),
  role text not null default 'student' check(role in ('admin','student'))
);
create table study.practice_sets (
  id uuid primary key default gen_random_uuid(),
  title text not null, skill text not null check(skill in ('Listening','Grammar')),
  level text not null check(level in ('A1','A2','B1','B2')),
  category text not null, topic text not null,
  audio text, transcript text, status text not null default 'draft'
    check(status in ('draft','published','archived')),
  version int not null default 1, updated timestamptz default now()
);
create table study.questions (
  id uuid primary key default gen_random_uuid(),
  set_id uuid not null references study.practice_sets, position int not null,
  prompt text not null, choices jsonb not null check(jsonb_array_length(choices)=4),
  correct int not null check(correct between 0 and 3), explanation text not null,
  unique(set_id,position)
);
create table study.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references study.profiles on delete cascade,
  mode text not null check(mode in ('practice','exam','placement','review')),
  title text not null, started timestamptz default now(), updated timestamptz default now(),
  expires timestamptz, submitted timestamptz, score int, total int default 0,
  current_pos int default 0, plays jsonb default '{}'
);
create index attempts_owner on study.attempts(user_id,updated desc);
create table study.answers (
  attempt_id uuid references study.attempts on delete cascade,
  question_id uuid references study.questions, position int not null,
  selected int check(selected between 0 and 3), ok boolean,
  primary key(attempt_id,question_id), unique(attempt_id,position)
);
create index answers_question on study.answers(question_id);
create table study.bookmarks (
  user_id uuid references study.profiles on delete cascade,
  question_id uuid references study.questions, created timestamptz default now(),
  primary key(user_id,question_id)
);
create index bookmarks_question on study.bookmarks(question_id);

-- รายชื่อผู้ดูแลเป็นค่าตั้งภายในฐานข้อมูล ไม่ส่งอีเมลขึ้น GitHub
create table study.admin_allowlist(email text primary key);
do $$
declare t text;
begin
  foreach t in array array['profiles','practice_sets','questions','attempts','answers','bookmarks','admin_allowlist'] loop
    execute format('alter table study.%I enable row level security',t);
    execute format('revoke all on study.%I from anon, authenticated, public',t);
  end loop;
end $$;
alter default privileges in schema study revoke execute on functions from public;

-- สิทธิ์ผู้ดูแลมาจากบัญชีที่ยืนยันอีเมลแล้วเท่านั้น
create function study.is_admin() returns boolean
language sql stable security definer set search_path='' as $$
  select exists(select 1 from auth.users u join study.admin_allowlist a on lower(u.email)=a.email
    where u.id=auth.uid() and u.email_confirmed_at is not null)
$$;
revoke all on function study.is_admin() from public,anon;
grant execute on function study.is_admin() to authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('lessons','lessons',true,10485760,array['audio/mpeg','audio/wav','audio/x-wav','audio/mp4','audio/ogg']);
create policy lesson_upload on storage.objects for insert to authenticated
with check(bucket_id='lessons' and (select study.is_admin()));
