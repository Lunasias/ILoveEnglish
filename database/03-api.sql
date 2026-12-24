-- ทุกคำสั่งผ่านจุดเดียว ใช้ id จาก Supabase Auth ไม่รับ user_id จากลูกค้า
create function study.handle(cmd text,p jsonb) returns jsonb
language plpgsql security definer set search_path=study,pg_temp as $$
declare
  u uuid:=auth.uid(); r uuid:=(p->>'round')::uuid; qid uuid:=(p->>'question')::uuid;
  t attempts; active uuid; expired uuid; lesson practice_sets; played int;
begin
  if u is null then raise exception 'กรุณาเข้าสู่ระบบ'; end if;
  -- จัดคิวงานของผู้ใช้เดียวกัน ป้องกันส่งซ้ำจากหลายแท็บ
  perform pg_advisory_xact_lock(hashtextextended(u::text,0));
  insert into profiles(id,name,role)
    select u, left(coalesce(nullif(trim(raw_user_meta_data->>'name'),''),split_part(email,'@',1),'Student'),50),
      case when study.is_admin() then 'admin' else 'student' end from auth.users where id=u
  on conflict(id) do update set role=excluded.role where profiles.role<>excluded.role;
  for expired in select id from attempts where user_id=u and submitted is null and expires<=now()
  loop perform study.grade(expired); end loop;
  select id into active from attempts where user_id=u and mode='exam' and submitted is null;
  if active is not null and cmd<>'home' and (r is distinct from active or cmd not in ('open','play','save','submit'))
    then raise exception 'กรุณาทำข้อสอบที่ค้างอยู่ให้เสร็จก่อน'; end if;

  if cmd='home' then return study.home(u); end if;
  if cmd like 'admin%' then return study.manage(cmd,p); end if;
  if cmd='profile' then
    update profiles set name=coalesce(nullif(left(trim(p->>'name'),50),''),name),
      goal=coalesce((p->>'goal')::int,goal) where id=u;
    return 'true';
  end if;
  if cmd='bookmark' then
    if not exists(select 1 from answers a join attempts h on h.id=a.attempt_id
      where h.user_id=u and a.question_id=qid) then raise exception 'ไม่พบโจทย์'; end if;
    if (p->>'saved')::boolean then insert into bookmarks values(u,qid,now()) on conflict do nothing;
    else delete from bookmarks where user_id=u and question_id=qid; end if;
    return 'true';
  end if;
  if cmd='start' then r:=study.start_round(u,p); end if;
  select * into t from attempts where id=r and user_id=u for update;
  if not found then raise exception 'ไม่พบรอบของบัญชีนี้'; end if;
  if cmd in ('open','start') then return study.round_data(r,u); end if;
  if t.submitted is not null then
    if cmd='submit' then return study.round_data(r,u); end if;
    raise exception 'ส่งคำตอบแล้ว';
  end if;
  if cmd='submit' then
    if t.mode='placement' and exists(select 1 from answers where attempt_id=r and selected is null)
     then raise exception 'กรุณาตอบให้ครบทุกข้อ'; end if;
    perform study.grade(r);
    return study.round_data(r,u);
  end if;
  if not exists(select 1 from answers where attempt_id=r and question_id=qid)
    then raise exception 'ไม่พบข้อนี้ในรอบ'; end if;
  if cmd='save' then
    if p?'choice' then
      update answers set selected=(p->>'choice')::int where attempt_id=r and question_id=qid;
    end if;
    update attempts set updated=now(),current_pos=(select position from answers
      where attempt_id=r and question_id=qid) where id=r;
    return 'true';
  elsif cmd='play' then
    select s.* into strict lesson from questions q join practice_sets s on s.id=q.set_id
    where q.id=qid and s.skill='Listening';
    played:=coalesce((t.plays->>lesson.id::text)::int,0);
    if t.mode='exam' then
      if played>=2 then raise exception 'ฟังคลิปนี้ครบ 2 ครั้งแล้ว'; end if;
      update attempts set plays=plays||jsonb_build_object(lesson.id::text,played+1) where id=r;
    end if;
    return jsonb_build_object('audio',lesson.audio,'speech',case when lesson.audio is null then lesson.transcript end,
      'count',played+1);
  end if;
  raise exception 'คำสั่งไม่ถูกต้อง';
end $$;

-- เปิดให้เรียกเฉพาะช่องทางที่ตรวจสิทธิ์แล้ว
revoke all on all functions in schema study from public,anon,authenticated;
grant execute on function study.is_admin(),study.handle(text,jsonb) to authenticated;
create function public.study_action(cmd text,p jsonb default '{}') returns jsonb
language sql security invoker set search_path='' as $$select study.handle(cmd,p)$$;
revoke all on function public.study_action(text,jsonb) from public,anon;
grant execute on function public.study_action(text,jsonb) to authenticated;
notify pgrst,'reload schema';
