import {artwork} from './lessons.js'
import { $,state,actions,refresh,api,page,btn,icon,select,esc,badge,bar,pct,levels,modes } from './ui.js'
import { weak } from './rules.js'

// หน้าหลักและหน้าประวัติใช้แถวข้อมูลแบบเดียวกัน
actions.rows=list=>{
  const sets=state.home.sets
  const dateFormat=new Intl.DateTimeFormat('th-TH',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Bangkok'})
  const iconByMode={placement:'Compass',exam:'Timer',review:'RotateCcw'}
  return `<div class="attempts">${list.map(t=>{
    const lesson=sets.find(s=>s.id===t.sid)
    const skill=t.mode==='practice'?lesson?.skill:null
    const symbol=iconByMode[t.mode]||(skill==='Listening'?'Headphones':'BookOpen')
    const status=t.submitted?`${t.score}/${t.total}`:'ค้างไว้'
    const row=`<span class="attemptTitle"><span>${icon(symbol)}</span><b>${esc(t.title)}</b></span>
      <span class="kind">${skill||modes[t.mode]}</span><time>${dateFormat.format(new Date(t.updated))}</time>
      <span class="result">${status}</span><span class="open">${t.submitted?'ดูผล':'ทำต่อ'}${icon('ChevronRight')}</span>`
    return btn(row,'open:'+t.id,'attempt')
  }).join('')||'<p class="empty">ยังไม่มีประวัติการฝึก</p>'}</div>`
}
const tabs={list:'ประวัติการฝึก',stats:'สถิติและจุดอ่อน',marks:'ข้อที่บันทึกไว้'}
const skills=['ทุกทักษะ','Listening','Grammar']
let home
actions.history=async(tab='list')=>{
  home=await refresh()
  const exam=home.history.find(t=>t.mode==='exam'&&!t.submitted)
  if(exam)return actions.open(exam.id)
  const topics=[...new Set(home.sets.map(s=>s.topic))]
  page(`<h1>ประวัติและสถิติ</h1><nav class="tabs">${Object.entries(tabs).map(([k,v])=>btn(v,'history:'+k,k===tab?'active':'')).join('')}</nav>
    <div class="row filters">
    ${select('ทักษะ',skills,'','filter:'+tab)}
    ${tab==='marks'?'':select('ระดับ',['ทุกระดับ',...levels],'','filter:'+tab)+select('หัวข้อ',['ทุกหัวข้อ',...topics],'','filter:'+tab)}
    ${tab==='list'?select('โหมด',['ทุกโหมด',...Object.values(modes)],'','filter:list'):''}
    </div><div id="summary"></div>`,'history')
  actions.filter(tab)
}
actions.filter=tab=>{
  const value=name=>$('[name="'+name+'"]')?.value
  const skill=value('ทักษะ'),level=value('ระดับ'),topic=value('หัวข้อ'),mode=value('โหมด')
  const all=skill==='ทุกทักษะ'&&level==='ทุกระดับ'&&topic==='ทุกหัวข้อ'
  const matches=s=>s&&(skill==='ทุกทักษะ'||s.skill===skill)&&(level==='ทุกระดับ'||s.level===level)&&(topic==='ทุกหัวข้อ'||s.topic===topic)
  const sets=new Map(home.sets.map(s=>[s.id,s]))
  const rows=home.history.filter(t=>all||(t.mode==='practice'&&matches(sets.get(t.sid))))
  let html
  if(tab==='list'){
    html=`<p>ตัวกรองทักษะ ระดับ และหัวข้อใช้กับรอบฝึกปกติ</p>${actions.rows(rows.filter(t=>mode==='ทุกโหมด'||mode===modes[t.mode]))}`
  }else if(tab==='marks'){
    const marks=home.marks.filter(q=>skill==='ทุกทักษะ'||skill===q.skill)
    html=`<section class="card list">${marks.map(q=>`<div class="row item">${artwork(q,"thumb")}
      <div class="grow">${badge(q)}<h3>${esc(q.prompt)}</h3><small>${esc(q.title)}</small></div>
      ${btn('เปิดข้อ','open:'+q.round+':'+q.id)+btn('นำออก','remove:'+q.id,'link')}</div>`).join('')||'ยังไม่มีข้อที่บันทึกไว้'}</section>`
  }else{
    // สถิติรวมถ่วงน้ำหนักด้วยจำนวนข้อ ส่วนการหาจุดอ่อนใช้ผลล่าสุดต่อข้อ
    const completed=rows.filter(t=>t.mode==='practice'&&t.submitted)
    const sum=field=>completed.reduce((n,t)=>n+t[field],0)
    const topics=home.topics.filter(matches).sort((a,b)=>a.score/a.total-b.score/b.total)
    html=`<section class="card"><small>ความแม่นยำจากการฝึกปกติที่ส่งแล้ว · ${completed.length} รอบ</small>
      <h1>${sum('total')?pct(sum('score'),sum('total'))+'%':'—'}</h1>ถูก ${sum('score')} จาก ${sum('total')} ข้อ</section>
      <h2>หัวข้อที่ควรฝึก</h2><p>ใช้ผลล่าสุดของแต่ละข้อ แนะนำเมื่อทำอย่างน้อย 5 ข้อและถูกต่ำกว่า 60%</p>
      <section class="card list">${topics.map(s=>{
        const lesson=home.sets.find(x=>x.topic===s.topic&&x.level===s.level&&x.skill===s.skill)
        const advice=s.total<5?'ฝึกเพิ่มอีก '+(5-s.total)+' ข้อ':weak(s)?'ควรฝึกเพิ่ม':'ผ่านเกณฑ์ฝึก'
        return `<div class="row item">${artwork(lesson||s,"thumb")}<div class="grow">${badge(s)}<h3>${esc(s.topic)}</h3>
        <small>${advice} · ${s.score}/${s.total} ข้อ (${pct(s.score,s.total)}%)</small>${bar(s.score,s.total)}</div>
        ${lesson?btn('ฝึกหัวข้อนี้','start:practice:'+lesson.id,weak(s)?'primary':'secondary'):''}</div>`
      }).join('')||'ลองส่งชุดฝึกปกติ 5 ข้อเพื่อเริ่มวิเคราะห์'}</section>`
  }
  $('#summary').innerHTML=html
}
actions.remove=async question=>{
  await api('bookmark',{question,saved:false})
  await actions.history('marks')
}
