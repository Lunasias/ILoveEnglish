-- ฟังก์ชันภายใน เรียกผ่าน study.handle ที่ตรวจผู้ใช้แล้วเท่านั้น
create function study.grade(r uuid) returns void language plpgsql set search_path=study,pg_temp as $$
begin
  -- ค่าว่างนับเป็นผิด ตรวจจากเฉลยจริง ไม่รับคะแนนจากเบราว์เซอร์
  update answers a set ok=coalesce(a.selected=q.correct,false)
  from questions q where a.attempt_id=r and q.id=a.question_id;
  update attempts set submitted=least(now(),expires), updated=now(),
    score=(select count(*) from answers where attempt_id=r and ok)
  where id=r and submitted is null;
end $$;

create function study.start_round(u uuid, p jsonb) returns uuid language plpgsql set search_path=study,pg_temp as $$
declare
  m text:=p->>'mode'; r uuid; label text; ids uuid[]; sid uuid:=(p->>'set')::uuid;
begin
  if m='practice' then
    select title into label from practice_sets where id=sid and status='published';
    select array_agg(id order by position) into ids from questions where set_id=sid;
  elsif m='review' then
    label:='ทบทวนข้อที่พลาด';
    select array_agg(a.question_id order by a.position) into ids
    from answers a join attempts t on t.id=a.attempt_id
    where t.user_id=u and t.id=(p->>'source')::uuid and t.submitted is not null and not a.ok;
  elsif m in ('exam','placement') then
    label:=case when m='exam' then 'สอบจำลอง' else 'วัดระดับ' end;
    -- สอบสุ่มทักษะละ 10 ข้อ วัดระดับสุ่มทักษะละ 2 ข้อในแต่ละระดับ
    with pool as (
      select q.id,s.skill,s.level,s.id as sid,q.position,
        row_number() over(partition by s.skill,
          case when m='placement' then s.level end order by random()) as n
      from questions q join practice_sets s on s.id=q.set_id where s.status='published'
    )
    select array_agg(id order by skill desc,level,pool.sid,position) into ids
    from pool where n<=case when m='exam' then 10 else 2 end;
    if cardinality(ids)<>(case when m='exam' then 20 else 16 end) then
      raise exception 'จำนวนโจทย์ยังไม่ครบทุกทักษะ';
    end if;
  end if;
  if label is null or coalesce(cardinality(ids),0)=0 then raise exception 'ไม่พบชุดที่พร้อมฝึก'; end if;
  insert into attempts(user_id,mode,title,total,expires) values
    (u,m,label,cardinality(ids),case when m='exam' then now()+interval '20 minutes' end)
    returning id into r;
  insert into answers(attempt_id,question_id,position)
    select r,item,ord-1 from unnest(ids) with ordinality as x(item,ord);
  return r;
end $$;

-- ดึงคำถามของเจ้าของรอบ เฉลยจะแสดงเมื่อส่งแล้วเท่านั้น
create function study.round_data(r uuid,u uuid) returns jsonb language sql set search_path=study,pg_temp as $$
select to_jsonb(t)||jsonb_build_object('server_time',clock_timestamp(),'items',(
  select jsonb_agg(jsonb_build_object(
    'id',q.id,'set',s.id,'prompt',q.prompt,'choices',q.choices,'selected',a.selected,
    'skill',s.skill,'level',s.level,'topic',s.topic,'title',s.title,
    'saved',exists(select 1 from bookmarks b where b.user_id=u and b.question_id=q.id)
  )||case when t.submitted is not null then jsonb_build_object(
    'correct',q.correct,'ok',a.ok,'explanation',q.explanation,'transcript',s.transcript,'audio',s.audio)
    else '{}'::jsonb end order by a.position)
  from answers a join questions q on q.id=a.question_id join practice_sets s on s.id=q.set_id
  where a.attempt_id=t.id))
from attempts t where t.id=r and t.user_id=u
$$;

-- หน้าแรกใช้ข้อมูลสรุป ไม่ส่งเฉลยหรือบทถอดเสียงมาด้วย
create function study.home(u uuid) returns jsonb language sql set search_path=study,pg_temp as $$
select jsonb_build_object(
 'profile',(select to_jsonb(p)-'id' from profiles p where id=u),
 'sets',coalesce((select jsonb_agg(to_jsonb(s)-'transcript'-'audio' order by s.title)
   from practice_sets s where status='published'),'[]'),
 'history',coalesce((select jsonb_agg(to_jsonb(t)||jsonb_build_object('sid',
   (select q.set_id from answers a join questions q on q.id=a.question_id
     where a.attempt_id=t.id and a.position=0)) order by t.updated desc)
   from attempts t where user_id=u),'[]'),
 'today',(select count(distinct question_id) from attempts t join answers a on a.attempt_id=t.id
   where t.user_id=u and t.mode='practice' and a.selected is not null
   and (t.submitted at time zone 'Asia/Bangkok')::date=(now() at time zone 'Asia/Bangkok')::date),
 'topics',coalesce((select jsonb_agg(to_jsonb(stats)) from (
   select skill,level,topic,count(*) as total,count(*) filter(where ok) as score from (
     select distinct on (q.id) s.skill,s.level,s.topic,a.ok from attempts t
     join answers a on a.attempt_id=t.id join questions q on q.id=a.question_id
     join practice_sets s on s.id=q.set_id where t.user_id=u and t.mode='practice' and t.submitted is not null
     order by q.id,t.submitted desc
   ) latest group by skill,level,topic
 ) stats),'[]'),
 'marks',coalesce((select jsonb_agg(jsonb_build_object(
   'id',q.id,'prompt',q.prompt,'skill',s.skill,'level',s.level,'title',s.title,
   'round', (select t.id from attempts t join answers a on a.attempt_id=t.id
     where t.user_id=u and a.question_id=q.id order by t.submitted desc nulls last limit 1)
   ) order by b.created desc) from bookmarks b join questions q on q.id=b.question_id
   join practice_sets s on s.id=q.set_id where b.user_id=u),'[]')
)
$$;

-- งานจัดการเนื้อหา แก้ชุดที่เคยเผยแพร่ด้วยการคัดลอกเป็นรุ่นใหม่
create function study.manage(cmd text,p jsonb) returns jsonb language plpgsql set search_path=study,pg_temp as $$
declare
  sid uuid:=(p->>'id')::uuid; old practice_sets; item jsonb; pos int:=0;
  state text:=case when p->>'status'='published' then 'published' else 'draft' end;
begin
  if not study.is_admin() then raise exception 'เฉพาะผู้ดูแล'; end if;
  if cmd='adminList' then
    return coalesce((select jsonb_agg(to_jsonb(s) order by updated desc) from practice_sets s),'[]');
  end if;
  if sid is not null then
    select * into strict old from practice_sets where id=sid for update;
    if cmd='adminGet' then
      return to_jsonb(old)||jsonb_build_object('items',coalesce((select jsonb_agg(to_jsonb(q) order by position)
      from questions q where set_id=sid),'[]'));
    elsif cmd='adminArchive' then
      update practice_sets set status='archived' where id=sid;
      return 'true';
    end if;
  end if;
  if cmd<>'adminSave' or nullif(trim(p->>'title'),'') is null or nullif(trim(p->>'topic'),'') is null
    then raise exception 'กรอกชื่อชุดและหัวข้อ'; end if;
  if state='published' and (coalesce(jsonb_array_length(p->'items'),0)<>5 or
    (p->>'skill'='Listening' and nullif(trim(p->>'transcript'),'') is null)) then
    raise exception 'ต้องมี 5 ข้อและบทถอดเสียงสำหรับชุดฟัง';
  end if;
  if old.status='draft' then
    delete from questions where set_id=sid;
  else
    if state='published' then update practice_sets set status='archived' where id=sid; end if;
    sid:=gen_random_uuid();
  end if;
  insert into practice_sets(id,title,skill,level,category,topic,audio,transcript,status,version)
  values(sid,p->>'title',p->>'skill',p->>'level',p->>'category',p->>'topic',
    nullif(p->>'audio',''),p->>'transcript',state,coalesce(old.version,0)+case when old.status='draft' then 0 else 1 end)
  on conflict(id) do update set title=excluded.title,skill=excluded.skill,level=excluded.level,
    category=excluded.category,topic=excluded.topic,audio=excluded.audio,transcript=excluded.transcript,
    status=excluded.status,updated=now();
  for item in select value from jsonb_array_elements(p->'items') loop
    if state='published' and (nullif(trim(item->>'prompt'),'') is null or nullif(trim(item->>'explanation'),'') is null
     or (select count(distinct lower(trim(value))) from jsonb_array_elements_text(item->'choices') where trim(value)<>'')<>4)
    then raise exception 'กรอกโจทย์ ตัวเลือกไม่ซ้ำ 4 ข้อ และคำอธิบายให้ครบ'; end if;
    insert into questions(set_id,position,prompt,choices,correct,explanation)
    values(sid,pos,item->>'prompt',item->'choices',(item->>'correct')::int,item->>'explanation');
    pos:=pos+1;
  end loop;
  return to_jsonb(sid);
end $$;

