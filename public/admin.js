import {artwork} from './lessons.js'
import { $,actions,api,page,modal,btn,icon,esc,db,toast,badge,levels,select } from './ui.js'
import { listen,stopAudio } from './practice.js'

// ผู้ดูแลแก้เนื้อหาผ่านคำสั่ง admin เท่านั้น ฐานข้อมูลตรวจสิทธิ์ซ้ำทุกครั้ง
const labels={draft:'ฉบับร่าง',published:'เผยแพร่แล้ว',archived:'เก็บถาวร'}
let sets,lesson,preview
actions.admin=async()=>{
  sets=await api('adminList')
  page(`<div class="row between"><h1>คลังชุดฝึก</h1>${btn(icon('Plus')+'สร้างชุดฝึก','edit','dark')}</div>
    <div class="row filters">${select('skill',['ทุกทักษะ','Listening','Grammar'],'','library')}
    ${select('level',['ทุกระดับ',...levels],'','library')}
    ${select('status',['ทุกสถานะ',...Object.values(labels)],'','library')}
    <input type="search" aria-label="ค้นหาชุด" placeholder="ค้นหาชุดฝึก" id="search"></div>
    <section class="card list" id="library"></section>`,'admin')
  $('#search').oninput=actions.library
  actions.library()
}
actions.library=()=>{
  const matches=(k,v)=>{const field=$('[name="'+k+'"]');return !field.selectedIndex||field.value===v}
  const list=sets.filter(s=>matches('skill',s.skill)&&matches('level',s.level)&&matches('status',labels[s.status])
    &&s.title.toLowerCase().includes($('#search').value.toLowerCase()))
  $('#library').innerHTML=list.map(s=>`<div class="row item">${artwork(s,"thumb")}<div class="grow">${badge(s)}
    <h3>${esc(s.title)}</h3><small>${esc(s.topic)} · รุ่น ${s.version} · ${labels[s.status]}</small></div>
    ${btn(s.status==='archived'?'คัดลอก':'แก้ไข','edit:'+s.id,'secondary')}
    ${s.status!=='archived'?btn('เก็บถาวร','archive:'+s.id,'link danger'):''}</div>`).join('')||'ไม่พบชุดฝึก'
}
actions.archive=id=>modal(`<h2>เก็บชุดนี้ถาวร?</h2><p>ผู้เรียนจะเริ่มชุดนี้ใหม่ไม่ได้ แต่ประวัติยังอยู่</p>${btn('ยืนยัน','archiveNow:'+id,'dark')}`)
actions.archiveNow=async id=>{await api('adminArchive',{id});await actions.admin()}

function questionForm(i,q={}){
  return `<section class="card stack"><h3>ข้อ ${i+1}</h3>
    <label>โจทย์<input name="prompt${i}" value="${esc(q.prompt)}"></label>
    <small>กดวงกลมหน้าตัวเลือกที่ถูกต้อง</small>
    ${[0,1,2,3].map(j=>`<div class="row">
      <input type="radio" name="correct${i}" value="${j}" aria-label="เฉลย ${'ABCD'[j]}" ${q.correct===j?'checked':''}>
      <input class="grow" name="c${i}_${j}" placeholder="ตัวเลือก ${'ABCD'[j]}" value="${esc(q.choices?.[j])}"></div>`).join('')}
    <label>คำอธิบายภาษาไทย<textarea name="explanation${i}">${esc(q.explanation)}</textarea></label></section>`
}
actions.edit=async id=>{
  lesson=id?await api('adminGet',{id}):{skill:'Listening',level:'A1',items:[]}
  page(`<form class="narrow stack" id="editor" data-form="preview">
    <h1>${id?'แก้ไข':'สร้าง'}ชุดฝึก</h1>
    ${lesson.status==='published'?'<p>เผยแพร่ทันทีเพื่อแทนรุ่นเก่า หรือบันทึกร่างเป็นชุดแยก</p>':''}
    <section class="card stack"><div class="row"><label>ทักษะ${select('skill',['Listening','Grammar'],lesson.skill,'switchSkill')}</label>
    <label>ระดับ${select('level',levels,lesson.level)}</label></div>
    <label>ชื่อชุด<input name="title" value="${esc(lesson.title)}" required></label>
    <label>หมวด<input name="category" value="${esc(lesson.category)}" required></label>
    <label>หัวข้อที่ใช้วิเคราะห์<input name="topic" value="${esc(lesson.topic)}" required></label>
    <div id="audioFields"><label>บทถอดเสียงภาษาอังกฤษ<textarea name="transcript" rows="5">${esc(lesson.transcript)}</textarea></label>
    <label>เสียง MP3 ไม่เกิน 10 MB · ไม่ใส่ไฟล์จะใช้เสียงอ่าน<input type="file" name="clip" accept="audio/mpeg,.mp3"></label>
    ${lesson.audio?'<label><input type="checkbox" name="detach"> เลิกใช้ไฟล์เดิมและใช้เสียงอ่าน</label>':''}</div></section>
    ${Array.from({length:5},(_,i)=>questionForm(i,lesson.items[i])).join('')}
    <div class="row tools">${btn('กลับ','admin','link')+btn('บันทึกร่าง','draft','secondary')}
    <button class="dark">ตรวจตัวอย่าง</button></div></form>`,'admin')
  actions.switchSkill(lesson.skill)
  stateCleanup()
}
function stateCleanup(){
  $('#dialog').addEventListener('close',stopAudio,{once:true})
}
actions.switchSkill=v=>$('#audioFields').hidden=v!=='Listening'

// รวมข้อมูลจากฟอร์ม 5 ข้อให้เป็นอาร์เรย์ก่อนส่งไปยัง PostgreSQL
async function readLesson(status){
  const f=Object.fromEntries(new FormData($('#editor')))
  const listening=f.skill==='Listening'
  const publish=status==='published'
  const items=[]
  for(let i=0;i<5;i++){
    const choices=[0,1,2,3].map(j=>f['c'+i+'_'+j].trim())
    const prompt=f['prompt'+i].trim(),explanation=f['explanation'+i].trim()
    if(publish&&(!prompt||!explanation||choices.includes('')||new Set(choices).size!==4||!f['correct'+i]))
      throw Error('ตรวจข้อ '+(i+1)+' ให้ครบทั้งตัวเลือก เฉลย และคำอธิบาย')
    items.push({prompt,explanation,choices,correct:Number(f['correct'+i]||0)})
  }
  if(!f.title.trim()||!f.topic.trim()||!f.category.trim())throw Error('กรอกชื่อชุด หมวด และหัวข้อก่อน')
  if(publish&&listening&&!f.transcript.trim())throw Error('ใส่บทถอดเสียงก่อนเผยแพร่')
  let audio=f.detach?'':lesson.audio
  if(listening&&f.clip.size){
    if(f.clip.size>10485760||!f.clip.name.toLowerCase().endsWith('.mp3'))throw Error('ใช้ MP3 ไม่เกิน 10 MB')
    if(lesson.upload!==f.clip){
      const path=crypto.randomUUID()+'.mp3'
      const {error}=await db.storage.from('lessons').upload(path,f.clip,{contentType:'audio/mpeg'})
      if(error)throw error
      lesson.upload=f.clip
      lesson.path=path
    }
    audio=lesson.path
  }
  return {id:lesson.id,skill:f.skill,level:f.level,title:f.title.trim(),category:f.category.trim(),
    topic:f.topic.trim(),audio:listening?audio:'',transcript:listening?f.transcript.trim():'',items,status}
}
async function save(data){
  await api('adminSave',data)
  await actions.admin()
  toast(data.status==='draft'?'บันทึกร่างแล้ว':'เผยแพร่เรียบร้อย')
}
actions.draft=async()=>save(await readLesson('draft'))
actions.preview=async()=>{
  preview=await readLesson('published')
  modal(`<div class="stack"><h2>ตัวอย่างก่อนเผยแพร่</h2>${artwork(preview,"previewCover")}${badge(preview)}<b>${esc(preview.title)}</b>
  ${preview.transcript?btn('ลองฟังเสียง','sample','secondary')+'<p>'+esc(preview.transcript)+'</p>':''}
  ${preview.items.map((q,i)=>`<section class="card"><b>${i+1}. ${esc(q.prompt)}</b>
    ${q.choices.map((c,j)=>`<p>${'ABCD'[j]}. ${esc(c)} ${j===q.correct?'✓':''}</p>`).join('')}
    <small>${esc(q.explanation)}</small></section>`).join('')}
    ${btn('ยืนยันเผยแพร่','publish','dark')+btn('กลับไปแก้ไข','close','secondary')}</div>`)
  stateCleanup()
}
actions.sample=()=>listen(preview.audio,preview.transcript)
actions.publish=()=>save(preview)
