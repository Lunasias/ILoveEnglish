// รหัสชุดฝึกต่างกันในแต่ละฐานข้อมูล จึงจับคู่จากชื่อบทและระดับ
const covers=new Map([
  ['meeting a classmate','classmates'],
  ['lunch at the cafe','cafe'],
  ['room changes','hallway'],
  ['a weekend train trip','train'],
  ['campus announcements','library'],
  ['a group project update','project'],
  ['online lectures','lecture'],
  ['evaluating a pilot scheme','bikes'],
  ['present simple','morning'],
  ['verb to be','classroom'],
  ['comparisons','city'],
  ['past simple','bus'],
  ['subject verb agreement','orchestra'],
  ['past conditionals','airport'],
  ['relative clauses','river'],
  ['at the station','train'],
  ['ordering coffee','cafe']
])
const byTopic=[
  [/train|rail|station|รถไฟ/,'train'],[/coffee|cafe|lunch|food|restaurant|อาหาร/,'cafe'],
  [/airport|flight|plane|สนามบิน/,'airport'],[/bike|cycling/,'bikes'],
  [/library|book|ห้องสมุด/,'library'],[/lecture|online/,'lecture'],
  [/classmate|friend|greeting/,'classmates'],[/project|group/,'project'],
  [/campus|school|university|classroom/,'classroom'],[/travel|trip|holiday/,'album']
]
export function cover({title='',level='',skill}={}){
  const key=title.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[\s–—-]+/g,' ').trim()
  let scene=key==='past simple'&&level==='B1'?'album':covers.get(key)
  if(!scene)scene=byTopic.find(([pattern])=>pattern.test(key))?.[1]
  if(!scene){
    const pool=skill==='Grammar'?['morning','classroom','library','project']:['classmates','hallway','lecture','city']
    const seed=Array.from(key+level).reduce((n,c)=>(n*31+c.codePointAt(0))>>>0,0)
    scene=pool[seed%pool.length]
  }
  return '/lesson-'+scene+'.webp'
}
export function artwork(lesson,style='cover'){
  return `<img class="${style}" src="${cover(lesson)}" alt="" ${style==='thumb'?'loading="lazy"':''}>`
}

// จัดบทภายในทักษะเดียวกันตามระดับ แล้วเรียงตามลำดับชื่อจาก API
export function curriculum(sets,skill){
  return sets.filter(s=>s.skill===skill).sort((a,b)=>a.level.localeCompare(b.level))
}
export function featuredLesson({sets,history},level){
  const pending=history.find(t=>!t.submitted)
  if(pending)return {pending,lesson:sets.find(s=>s.id===pending.sid)}
  const attempts=history.filter(t=>t.mode==='practice')
  const completed=new Set(attempts.map(t=>t.sid))
  const latest=sets.find(s=>s.id===attempts[0]?.sid)
  const ordered=curriculum(sets,latest?.skill||'Listening')
  const fresh=s=>!completed.has(s.id)
  const lesson=ordered.find(s=>fresh(s)&&s.level===(latest?.level||level))||
    ordered.find(fresh)||sets.find(fresh)||ordered.find(s=>s.id!==latest?.id)||sets[0]
  return {lesson}
}
