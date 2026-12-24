import { close,$,db,actions,state,brand,api,refresh,btn,icon,toast,page,modal,esc,bar,levels,select,skillIcon,run } from './ui.js'
import './practice.js'
import './progress.js'
import './admin.js'

// ใช้แบบฟอร์มเดียวสำหรับล็อกอิน สมัคร และกู้รหัสผ่าน
const titles={login:'เข้าสู่ระบบ',signup:'สมัครสมาชิก',forgot:'ลืมรหัสผ่าน?',reset:'ตั้งรหัสผ่านใหม่'}
function field(label,name,type='text',login=false){
  const pass=type==='password'
  return `<label>${label}<span class="field">${icon(pass?'LockKeyhole':type==='email'?'Mail':'User',19)}
    <input name="${name}" type="${type}" required maxlength="${name==='name'?50:254}"
      ${pass?'minlength="8"':''} autocomplete="${pass?(login?'current-password':'new-password'):name}">
    ${pass?btn('<span aria-label="แสดงหรือซ่อนรหัสผ่าน">'+icon('Eye',18)+'</span>','eye:'+name,'bare'):''}</span></label>`
}
actions.eye=name=>{
  const input=$('input[name="'+name+'"]')
  input.type=input.type==='text'?'password':'text'
}
actions.auth=(mode='login')=>{
  close()
  $('dialog').innerHTML=''
  state.cleanup?.()
  state.cleanup=null
  const repeat=['signup','reset'].includes(mode)
  $('#app').innerHTML=`<div class="auth">
    <section>${brand}<img class="authPic" src="/hero.webp" alt=""><div><h2>KMITL English Exit Exam</h2>Listening & Grammar</div></section>
    <form data-form="authenticate:${mode}" class="stack">
      <h1>${titles[mode]}</h1>
      ${mode==='signup'?field('ชื่อที่แสดง','name'):''}
      ${mode==='forgot'?'<p>กรอกอีเมลเพื่อรับลิงก์ตั้งรหัสผ่านใหม่</p>':''}
      ${mode!=='reset'?field('อีเมล','email','email'):''}
      ${mode!=='forgot'?field(mode==='reset'?'รหัสผ่านใหม่':'รหัสผ่าน','password','password',mode==='login'):''}
      ${repeat?field('ยืนยันรหัสผ่าน','confirm','password')+'<small>อย่างน้อย 8 ตัวอักษร</small>':''}
      ${mode==='login'?btn('ลืมรหัสผ่าน?','auth:forgot','link end'):''}
      <button class="primary big">${({signup:'สร้างบัญชี',reset:'บันทึกรหัสผ่านใหม่',forgot:'ส่งลิงก์รีเซ็ตรหัสผ่าน'})[mode]||titles[mode]}</button>
      <div class="center">${mode==='login'?'ยังไม่มีบัญชี? '+btn('สมัครสมาชิก','auth:signup','link'):btn('กลับไปเข้าสู่ระบบ','auth:login','link')}</div>
      <p class="error" role="alert"></p>
    </form></div>`
}
actions.authenticate=async(mode,{email,password,confirm,name})=>{
  if(confirm&&password!==confirm)throw Error('รหัสผ่านสองช่องไม่ตรงกัน')
  if(name&&!name.trim())throw Error('กรุณาระบุชื่อ')
  const redirectTo=location.origin+'/'
  const tasks={
    login:()=>db.auth.signInWithPassword({email,password}),
    signup:()=>db.auth.signUp({email,password,options:{data:{name:name.trim()},emailRedirectTo:redirectTo}}),
    forgot:()=>db.auth.resetPasswordForEmail(email,{redirectTo}),
    reset:()=>db.auth.updateUser({password})
  }
  const {error,data}=await tasks[mode]()
  if(error){
    const messages={invalid_credentials:'อีเมลหรือรหัสผ่านไม่ถูกต้อง',email_not_confirmed:'กรุณายืนยันอีเมลก่อน',over_email_send_rate_limit:'ส่งอีเมลถึงขีดจำกัดแล้ว โปรดลองภายหลัง'}
    $('.error').textContent=messages[error.code]||error.message
    return
  }
  if(mode==='forgot'||(mode==='signup'&&!data.session)){
    actions.auth()
    $('.error').textContent='ตรวจกล่องจดหมายและโฟลเดอร์สแปม เปิดลิงก์ที่ได้รับ แล้วกลับมาเข้าสู่ระบบ'
    return
  }
  await actions.home()
}
actions.logout=async()=>{
  await db.auth.signOut({scope:'local'})
  state.home=null
  state.round=null
  actions.auth()
}

// หน้าหลักเลือกทำต่อจากรอบล่าสุด และบังคับกลับเข้าสอบถ้ายังมีเวลาเหลือ
actions.home=async()=>{
  const {profile,history,today}=await refresh()
  state.round=null
  const pending=history.filter(t=>!t.submitted)
  const exam=pending.find(t=>t.mode==='exam')
  if(exam)return actions.open(exam.id)
  const last=pending[0]
  const card=(title,sub,i,action,color='orange')=>btn(
    `<span class="tile ${color}">${icon(i,35)}</span><span><b>${title}</b><small>${sub}</small></span>${icon('ChevronRight')}`,action,'card mode')
  page(`<section class="hero">
    <div><strong>KMITL ENGLISH EXIT EXAM</strong><h1>สวัสดี ${esc(profile.name)}</h1>
    <p>${last?esc(last.title)+' · ข้อ '+(last.current_pos+1)+' จาก '+last.total:'เลือกทักษะที่อยากฝึก หรือเริ่มจากการวัดระดับ'}</p>
    ${btn(icon('Play',18,true)+(last?'ทำต่อจากเดิม':'เริ่มวัดระดับ'),last?'open:'+last.id:'intro:placement')}</div>
    <img src="/hero.webp" alt=""></section>
    <section class="card row goal">${icon('Target',34)}<h3>เป้าหมายวันนี้</h3><b>${today}/${profile.goal} ข้อ</b>${bar(today,profile.goal)}${btn(icon('Pencil',18)+'ตั้งเป้า','goal','link')}</section>
    <h2>เลือกโหมด</h2><div class="grid">
    ${card('Listening',skillSummary('Listening','ฟังและจับใจความ'),'Headphones','pick:Listening')}
    ${card('Grammar',skillSummary('Grammar','ไวยากรณ์'),'BookOpen','pick:Grammar','blue')}
    ${card('วัดระดับ','Placement Test','Compass','intro:placement','plain')}
    ${card('สอบจำลอง','Mock Exam','Timer','intro:exam','plain')}</div>
    <div class="row between section"><h2>การฝึกล่าสุด</h2>${btn('ดูทั้งหมด →','history','link')}</div>
    ${actions.rows(history.slice(0,3))}<footer>ILoveEnglish · แบบฝึกหัดจัดทำขึ้นเพื่อการศึกษาโดยอิสระ</footer>`)
}
function skillSummary(skill,label){
  const {history,sets}=state.home
  const last=history.find(t=>t.mode==='practice'&&t.submitted&&sets.some(s=>s.id===t.sid&&s.skill===skill))
  return label+' · '+preferred(skill)+(last?' · ล่าสุด '+last.score+'/'+last.total:'')
}
function preferred(skill){
  const {history,sets}=state.home
  for(const t of history){
    const lesson=sets.find(s=>s.id===t.sid&&s.skill===skill)
    if(t.mode==='practice'&&lesson)return lesson.level
  }
  const level=localStorage.getItem(state.user+skill)
  return levels.includes(level)?level:'A1'
}
actions.account=()=>{
  const p=state.home.profile
  page(`<section class="narrow stack"><h1>บัญชีของฉัน</h1>
  <form data-form="profile" class="card stack"><b>${esc(state.email)}</b>
  <label>ชื่อที่แสดง<input required name="name" maxlength="50" value="${esc(p.name)}"></label>
  <button class="primary">บันทึก</button></form>
  ${btn('เป้าหมายรายวัน · '+p.goal+' ข้อ','goal','secondary')}
  ${btn(icon('Bookmark')+'ข้อที่บันทึกไว้','history:marks','secondary')}
  ${p.role==='admin'?btn(icon('ShieldCheck')+'จัดการคลังชุดฝึก','admin','dark'):''}
  ${btn(icon('LogOut')+'ออกจากระบบ','logout','link danger')}</section>`)
}
actions.goal=()=>modal(`<h2>ตั้งเป้าหมายรายวัน</h2><p>นับข้อที่ตอบและส่งแล้วในโหมดฝึก ไม่นับข้อซ้ำ</p>
<form class="stack" data-form="profile"><div class="row">${[5,10,20].map(n=>btn(n+' ข้อ','target:'+n,'secondary')).join('')}</div>
<label>จำนวนข้อต่อวัน<input type="number" min="1" max="100" name="goal" value="${state.home.profile.goal}" required></label>
<button class="primary">บันทึกเป้าหมาย</button></form>`)
actions.target=n=>$('[name=goal]').value=n
actions.profile=async data=>{await api('profile',data);await actions.home();toast('บันทึกแล้ว')}

// ใช้หน้าชุดฝึกเดียวกัน กรองข้อมูลตามทักษะ ระดับและหมวด
actions.pick=(skill,level=preferred(skill),category='ทั้งหมด')=>{
  const {sets,history}=state.home
  const pool=sets.filter(s=>s.skill===skill&&s.level===level)
  const list=pool.filter(s=>category==='ทั้งหมด'||s.category===category)
  const listening=skill==='Listening'
  page(`<div class="banner row between ${listening?'orange':'blue'}"><div>
    <h1>${skill} <span>${skillIcon(skill)}</span></h1><p>${listening?'ฝึกฟังและจับใจความ':'ฝึกไวยากรณ์และโครงสร้างประโยค'}</p>
    ${listening?btn(icon('Volume2')+'ทดสอบเสียง','sound','secondary'):''}</div>
    ${listening?'<img src="/hero.webp" alt="">':icon('BookOpen',100)}</div>
    <h2>เลือกระดับ</h2><div class="levels">${levels.map(l=>btn('<b>'+l+'</b><small>'+sets.filter(s=>s.skill===skill&&s.level===l).length+' ชุด</small>','pick:'+skill+':'+l,l===level?'chosen':'secondary')).join('')}</div>
    <section class="row section between"><h2>เลือกชุดฝึก</h2>
    ${select('หมวด',['ทั้งหมด',...new Set(pool.map(s=>s.category))],category,'pick:'+skill+':'+level)}</section>
    <section class="card list">${list.map(s=>{
      const t=history.find(t=>t.mode==='practice'&&t.sid===s.id)
      const resume=t&&!t.submitted
      return `<div class="row item">${skillIcon(skill)}<div class="grow"><b>${esc(s.title)}</b><small>${esc(s.category)} · 5 ข้อ · ประมาณ 5 นาที</small></div>
      <span>${!t?'':resume?'ข้อ '+(t.current_pos+1)+'/5':t.score+'/5'}</span>
      ${btn(!t?'เริ่มฝึก':resume?'ทำต่อ':'ฝึกอีกครั้ง',resume?'open:'+t.id:'start:practice:'+s.id)}</div>`
    }).join('')||'ยังไม่มีชุดในระดับนี้ ลองเลือกระดับอื่น'}</section>`)
}

// Supabase รับลิงก์ยืนยันอีเมลและกู้รหัสผ่านจาก URL
const recovery=location.hash.includes('type=recovery')
db.auth.onAuthStateChange((event,session)=>{
  state.user=session?.user.id
  state.email=session?.user.email
  if(event==='PASSWORD_RECOVERY') actions.auth('reset')
  if(event==='SIGNED_OUT'){state.home=null;state.round=null;actions.auth()}
})
async function boot(){
  const {data:{session}}=await db.auth.getSession()
  if(!session)return actions.auth()
  if(recovery)return actions.auth('reset')
  $('#app').innerHTML='<div class="center pad">กำลังเปิดข้อมูล… '+btn('ลองใหม่','home','secondary')+'</div>'
  await run('home')
}
boot().catch(()=>{actions.auth();toast('กรุณาเข้าสู่ระบบใหม่')})
