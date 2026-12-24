import {artwork} from './lessons.js'
import { $,db,state,actions,api,esc,btn,icon,badge,bar,modal,page,toast,run,pct,modes } from './ui.js'
import { createSaver } from './autosave.js'
import { recommend,clock } from './rules.js'

// เสียงจากไฟล์ที่แอดมินอัปโหลด หรืออ่านบทพูดภาษาอังกฤษด้วยเสียงของเครื่อง
let player,utterance,playId=0
export function stopAudio(){
  playId++
  player?.pause()
  player=null
  if(utterance)window.speechSynthesis.cancel()
  utterance=null
  const status=$('#playing')
  if(status)status.textContent=''
}
export function listen(audio,speech){
  stopAudio()
  const status=$('#playing')
  const id=playId
  const started=()=>{
    if(status&&id===playId)status.innerHTML='<i></i><i></i><i></i><i></i> กำลังเล่นเสียง…'
  }
  const done=()=>{if(status&&id===playId)status.textContent=''}
  const fail=()=>{if(id!==playId)return;done();toast('เล่นเสียงไม่ได้ ลองเปิดเสียงเครื่องและตรวจว่ามีเสียงอ่านภาษาอังกฤษ')}
  if(audio){
    player=new Audio(db.storage.from('lessons').getPublicUrl(audio).data.publicUrl)
    player.onplaying=started
    player.onended=done
    player.play().catch(fail)
  }else{
    if(!window.speechSynthesis)return fail()
    utterance=new SpeechSynthesisUtterance(speech)
    utterance.lang='en-US'
    utterance.rate=Number($('#speed')?.value||1)
    utterance.onstart=started
    utterance.onend=done
    utterance.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))fail()}
    window.speechSynthesis.speak(utterance)
  }
  if(player)player.playbackRate=Number($('#speed')?.value||1)
}
actions.speed=value=>{
  if(player)player.playbackRate=Number(value)
  if(utterance&&window.speechSynthesis.speaking)toast('ใช้ความเร็วใหม่เมื่อเริ่มฟังครั้งถัดไป')
}
actions.stop=stopAudio
actions.sound=()=>{
  listen(null,'Welcome to I Love English. Can you hear me clearly?')
  const heard=$('#heard')
  if(heard&&utterance){
    utterance.onstart=()=>{heard.disabled=false}
  }
  if($('dialog').open)$('dialog').addEventListener('close',stopAudio,{once:true})
  else state.cleanup=stopAudio
}
actions.intro=mode=>{
  const exam=mode==='exam'
  const pending=state.home.history.find(t=>t.mode===mode&&!t.submitted)
  modal(`<div class="stack"><span class="tile orange">${icon(exam?'Timer':'Compass',32)}</span>
    <h2>${exam?'สอบจำลอง · Mock Exam':'วัดระดับ · Placement Test'}</h2>
    <p>${exam?'20 ข้อ แบ่งเป็น Listening 10 ข้อ และ Grammar 10 ข้อ ใช้เวลา 20 นาที ฟังได้ 2 ครั้งต่อคลิป เวลาจะเดินต่อแม้ปิดหน้าเว็บ และระบบจะส่งเมื่อหมดเวลา':'16 ข้อ ทักษะละ 8 ข้อ ไม่จับเวลา ฟังซ้ำได้ ตอบให้ครบเพื่อดูระดับที่แนะนำแยกตามทักษะ'}</p>
    <small>แบบฝึกที่จัดทำขึ้นเอง คะแนนใช้วางแผนฝึกเท่านั้น</small>
    ${btn(icon('Volume2')+'ทดสอบเสียง','sound','secondary')}
    ${exam?'<label><input type="checkbox" id="heard" disabled> ได้ยินเสียงชัดและพร้อมเริ่มสอบ</label>':''}
    ${btn(pending?'ทำต่อ':'เริ่ม'+modes[mode],pending?'open:'+pending.id:'start:'+mode)}
    ${btn(exam?'ยกเลิก':'ข้าม เลือกฝึกเอง','close','link')}</div>`)
}
actions.start=async(mode,id)=>{
  if(mode==='exam'&&!$('#heard')?.checked)throw Error('กรุณาทดสอบเสียงและยืนยันก่อนเริ่ม')
  stopAudio()
  const p={mode}
  if(mode==='practice')p.set=id
  if(mode==='review')p.source=id
  show(await api('start',p))
}
actions.open=async(round,question)=>show(await api('open',{round}),question)
function show(t,question){
  state.round?.saver?.stop()
  state.round=t
  const i=t.items.findIndex(q=>q.id===question)
  if(t.submitted)return i<0?actions.result():actions.solution(i)
  if(t.expires)t.end=Date.now()+Date.parse(t.expires)-Date.parse(t.server_time)
  t.saver=createSaver(t,data=>api('save',data),status=>{
    if(state.round===t)saveStatus(status)
  })
  if(i>=0)return actions.go(i)
  quiz()
}
function current(){
  return state.round.items[state.round.current_pos]
}
function bookmark(q){
  return `<button class="link" data-act="mark" aria-pressed="${q.saved}">${icon('Bookmark',19,q.saved)}${q.saved?'บันทึกไว้แล้ว':'บันทึกข้อ'}</button>`
}
actions.mark=async()=>{
  const q=current()
  await api('bookmark',{question:q.id,saved:!q.saved})
  q.saved=!q.saved
  $('#bookmark').innerHTML=bookmark(q)
}
function audioBox(q,t){
  if(q.skill!=='Listening')return ''
  const exam=t.mode==='exam'&&!t.submitted
  const left=2-(t.plays[q.set]||0)
  const group=t.items.flatMap((item,i)=>item.set===q.set?[i+1]:[])
  return `<section class="soundbox"><b>${esc(q.title)}</b>
    <small>คลิปสำหรับข้อ ${group.join(', ')} · <span id="left">${exam?'เหลือ '+left+' ครั้ง':'ฟังซ้ำได้'}</span></small>
    <div class="row">${btn(icon('Play',16,true)+'ฟังเสียง','play')+btn('หยุด','stop','secondary')}
    ${exam?'':'<select aria-label="ความเร็ว" id="speed" data-change="speed"><option value="1">1×</option><option value=".75">0.75×</option><option value="1.25">1.25×</option></select>'}
    <small id="playing" role="status"></small></div></section>`
}
actions.play=async()=>{
  const t=state.round,q=current()
  if(t.submitted)return listen(q.audio,q.transcript)
  // เก็บเสียงที่เคยเปิดในหน่วยความจำเฉพาะรอบฝึก สอบจำลองยังตรวจสิทธิ์ทุกครั้ง
  t.clips??=new Map()
  const data=t.clips.get(q.set)||await api('play',{round:t.id,question:q.id})
  if(t.mode!=='exam')t.clips.set(q.set,data)
  if(t.mode==='exam'){
    t.plays[q.set]=data.count
    $('#left').textContent='เหลือ '+(2-data.count)+' ครั้ง'
  }
  listen(data.audio,data.speech)
}
function palette(t){
  return `<div class="numbers">${t.items.map((q,i)=>{
    const color=t.submitted?(q.ok?'right':'wrong'):q.selected===null?'':'answered'
    return btn((i+1)+(t.submitted?(q.ok?' ✓':' ×'):''),(t.submitted?'solution:':'go:')+i,
      color+(t.current_pos===i?' here':''))
  }).join('')}</div>`
}
function options(q,graded=false){
  return `<h3 lang="en">${esc(q.prompt)}</h3><div class="stack choices">${q.choices.map((v,i)=>{
    const mine=i===q.selected
    const color=graded?(i===q.correct?'right':mine?'wrong':''):mine?'chosen':''
    const label=`<b>${'ABCD'[i]}</b><span>${esc(v)}</span>${mine?'<small>ที่เลือก</small>':''}${graded&&i===q.correct?'<strong>ถูก</strong>':''}`
    return graded?`<div class="option ${color}">${label}</div>`:btn(label,'answer:'+i,'option '+color)
  }).join('')}</div>`
}
function quiz(){
  const t=state.round,q=current(),i=t.current_pos,exam=t.mode==='exam'
  const count=t.items.filter(x=>x.selected!==null).length
  page(`<div class="roundHead row between">${artwork(q,'thumb')}<h2 class="grow">${esc(t.title)}</h2>
    ${exam?'<b class="tag orange" id="timer"></b>':btn('ออกไปทำต่อภายหลัง','home','link')}</div>
    <div class="quiz"><article class="card stack">
      <div class="row between">${badge(q)} <b>ข้อ ${i+1} / ${t.total}</b>
        <span id="bookmark">${exam?'':bookmark(q)}</span></div>
      ${audioBox(q,t)}<div id="options">${options(q)}</div>
      <div class="row between">${i?btn('← ก่อนหน้า','go:'+(i-1),'secondary'):''}
      <span class="muted" id="saved" role="status">${icon('CloudCheck',18)} บันทึกแล้ว</span>
      ${i+1<t.total?btn('ถัดไป →','go:'+(i+1)):btn('ตรวจคำตอบก่อนส่ง','check')}</div>
    </article><aside class="card stack"><b id="count">ตอบแล้ว ${count}/${t.total} ข้อ</b>
    ${bar(count,t.total)}<div id="palette">${palette(t)}</div><small>สีส้มคือข้อที่ตอบแล้ว แตะหมายเลขเพื่อไปยังข้อนั้น</small><small class="shortcut">กด 1–4 เพื่อเลือกคำตอบ<br>กด ← หรือ → เพื่อเปลี่ยนข้อ</small>
    ${btn('ตรวจและส่งคำตอบ','check','secondary')}</aside></div>`,'quiz')
  if(t.saver.pending())saveStatus('saving')
  // ใช้เวลาคงเหลือจากเซิร์ฟเวอร์ เมื่อรีเฟรชจึงไม่เริ่มนับใหม่
  let timer
  if(exam){
    const tick=()=>{
      const remaining=(t.end-Date.now())/1000
      $('#timer').textContent='เหลือ '+clock(remaining)
      if(remaining<=0)run('finish')
    }
    timer=setInterval(tick,1000)
    tick()
  }
  // เปิดคีย์ลัดเฉพาะตอนอยู่หน้าโจทย์ ปิดเมื่อผู้ใช้เปลี่ยนหน้า
  function shortcut(event){
    if(event.repeat||event.altKey||event.metaKey||event.ctrlKey||event.shiftKey)return
    if($('dialog').open||event.target.closest('select,input,textarea,[contenteditable]'))return
    const key=event.key
    if(/^[1-4]$/.test(key))run('answer:'+(Number(key)-1))
    if(key==='ArrowLeft'&&i>0)run('go:'+(i-1))
    if(key==='ArrowRight'&&i+1<t.total)run('go:'+(i+1))
  }
  function warnIfBusy(event){
    if(t.saver.pending()){
      event.preventDefault()
      event.returnValue=true
    }
  }
  function syncHidden(){
    if(document.hidden)t.saver.sync()
  }
  window.addEventListener('beforeunload',warnIfBusy)
  window.addEventListener('online',t.saver.sync)
  document.addEventListener('visibilitychange',syncHidden)
  document.addEventListener('keydown',shortcut)
  state.cleanup=()=>{
    window.removeEventListener('beforeunload',warnIfBusy)
    window.removeEventListener('online',t.saver.sync)
    document.removeEventListener('visibilitychange',syncHidden)
    document.removeEventListener('keydown',shortcut)
    clearInterval(timer)
    stopAudio()
  }
}
function saveStatus(status){
  const box=$('#saved')
  if(!box)return
  if(status==='saving')box.textContent='กำลังบันทึก…'
  if(status==='failed')box.innerHTML=btn('ยังไม่บันทึก · ลองอีกครั้ง','retrySave','retry')
  if(status==='saved')box.innerHTML='<span class="success">'+icon('CloudCheck',18)+' บันทึกแล้ว</span>'
}
actions.retrySave=()=>state.round.saver.sync()

// อัปเดตเฉพาะส่วนที่เห็นทันที ไม่ต้องรอเน็ตก่อนกดข้อถัดไป
actions.answer=n=>{
  const t=state.round,q=current()
  if(q.selected===Number(n))return t.saver.sync()
  q.selected=Number(n)
  const count=t.items.filter(x=>x.selected!==null).length
  $('#options').innerHTML=options(q)
  $('#count').textContent='ตอบแล้ว '+count+'/'+t.total+' ข้อ'
  $('progress').value=count
  $('#palette').innerHTML=palette(t)
  t.saver.answer(q.id,q.selected)
}
actions.go=n=>{
  const t=state.round
  t.current_pos=Number(n)
  t.saver.move(current().id)
  quiz()
}
actions.check=()=>{
  const t=state.round
  const blanks=t.items.flatMap((q,i)=>q.selected===null?[i+1]:[])
  modal(`<section class="stack"><h2>ตรวจคำตอบก่อนส่ง</h2>
    <p>ตอบแล้ว ${t.total-blanks.length} จาก ${t.total} ข้อ</p>
    ${blanks.length?'เว้นไว้ '+blanks.length+' ข้อ<div class="numbers">'+blanks.map(n=>btn(n,'go:'+(n-1),'secondary')).join('')+'</div>':''}
    ${blanks.length&&t.mode==='placement'?'<b>กรุณาตอบให้ครบก่อนรับคำแนะนำ</b>':'<small>ข้อที่เว้นไว้ได้ 0 คะแนน เมื่อส่งแล้วจะแก้ไขไม่ได้</small>'+btn('ยืนยันส่งคำตอบ','finish')}
    ${btn('กลับไปตรวจอีกครั้ง','close','secondary')}</section>`)
}
actions.finish=async()=>{
  const round=state.round
  // เมื่อหมดเวลาแล้วให้เซิร์ฟเวอร์สรุปจากคำตอบที่ส่งทันเท่านั้น
  if(!round.end||Date.now()<round.end){
    try{await round.saver.flush()}
    catch(error){
      if(error.message!=='ส่งคำตอบแล้ว')throw Error('ยังส่งไม่ได้ กรุณาตรวจอินเทอร์เน็ตแล้วกดยืนยันอีกครั้ง')
    }
  }
  const t=await api('submit',{round:round.id})
  // อัปเดตรอบล่าสุดทันทีเมื่อกลับไปเลือกชุดฝึกจากหน้าผล
  const recent={id:t.id,mode:t.mode,title:t.title,sid:t.items[0].set,submitted:t.submitted,score:t.score,total:t.total}
  state.home.history=[recent,...state.home.history.filter(x=>x.id!==t.id)]
  if(t.mode==='placement'){
    for(const skill of ['Listening','Grammar']){
      const n=t.items.filter(q=>q.skill===skill&&q.ok).length
      localStorage.setItem(state.user+skill,recommend(n))
    }
  }
  show(t)
  if(t.score===t.total)celebrate()
}

// ฉลองคะแนนเต็มเฉพาะตอนส่งรอบใหม่ ไม่เล่นซ้ำทุกครั้งที่เปิดประวัติ
function celebrate(){
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const box=$('.score')
  for(let i=0;i<24;i++){
    const dot=document.createElement('i')
    dot.className='spark'
    const angle=i*Math.PI/12
    dot.style.setProperty('--dx',Math.cos(angle)*box.clientWidth*.57+'px')
    dot.style.setProperty('--dy',Math.sin(angle)*box.clientHeight*.75+'px')
    box.append(dot)
    dot.onanimationend=()=>dot.remove()
  }
}
actions.result=()=>{
  const t=state.round,blank=t.items.filter(q=>q.selected===null).length
  const placement=t.mode==='placement'
  const detail=['Listening','Grammar'].map(skill=>{
    const qs=t.items.filter(q=>q.skill===skill)
    if(!qs.length)return ''
    const score=qs.filter(q=>q.ok).length
    const level=placement?recommend(score):qs[0].level
    return `<div class="row"><b>${skill}</b><span>${score}/${qs.length}</span>${bar(score,qs.length)}
      ${placement?btn('ฝึก '+level,'pick:'+skill+':'+level,'secondary'):''}</div>`
  }).join('')
  const first=t.items[0]
  const next=placement?'ดูชุดฝึกที่แนะนำด้านบน':btn('เลือกชุดถัดไป','pick:'+first.skill+':'+first.level,'secondary')
  page(`<div class="narrow stack"><h1>${t.mode==='practice'?'ผลการฝึก':t.mode==='review'?'ผลการทบทวน':'ผลการ'+modes[t.mode]}</h1>
    <section class="card stack"><div class="score center">${artwork(t.mode==='practice'?first:{title:'At the Station'})}<small>${esc(t.title)}</small>
    <h1>${t.score} / ${t.total} · ${pct(t.score,t.total)}%</h1>
    ถูก ${t.score} · ผิด ${t.total-t.score-blank} · เว้นไว้ ${blank}
    ${t.score===t.total?'<b class="praise">ถูกครบทุกข้อแล้ว!</b>':''}</div>${detail}
    ${placement?'<small>ระดับแนะนำสำหรับเริ่มฝึก เปลี่ยนเองได้ คะแนนนี้ไม่มีผลรับรองระดับภาษา</small>':''}
    </section><section class="card stack"><h3>เลือกข้อเพื่อดูเฉลย</h3>${palette(t)}
    ${btn('ดูเฉลยและคำอธิบาย','solution:0')}
    ${t.score<t.total?btn('ทบทวนเฉพาะข้อที่พลาด ('+(t.total-t.score)+')','start:review:'+t.id,'secondary' ):next}
    ${btn('ดูประวัติและสถิติ','history','link')}</section></div>`,'history')
}
actions.solution=n=>{
  const t=state.round,i=Number(n)
  t.current_pos=i
  const q=current()
  page(`<section class="narrow stack"><div class="roundHead row between">${artwork(q,"thumb")}<h2 class="grow">เฉลยข้อ ${i+1} / ${t.total}</h2>${btn('กลับไปดูคะแนน','result','link')}</div>
    <article class="card stack"><div class="row between">${badge(q)}<strong>${q.ok?'✓ ถูก':q.selected===null?'เว้นว่าง':'× ผิด'}</strong>
    <span id="bookmark">${bookmark(q)}</span></div>${audioBox(q,t)}
    ${q.transcript?'<details><summary>บทถอดเสียง</summary><p>'+esc(q.transcript)+'</p></details>':''}
    ${options(q,true)}<div class="tip"><b>เฉลย ${'ABCD'[q.correct]}</b><p>${esc(q.explanation)}</p></div>
    ${palette(t)}<div class="row between">${i?btn('← ก่อนหน้า','solution:'+(i-1),'secondary'):''}
    ${i+1<t.total?btn('ถัดไป →','solution:'+(i+1)):btn('กลับไปดูคะแนน','result')}</div></article></section>`,'history')
  state.cleanup=stopAudio
}
