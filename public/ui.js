import icons from './icons.js'
import {createClient} from '@supabase/supabase-js'
import {url,key} from './config.js'

// เก็บสถานะหน้าที่เปิดไว้ในหน่วยความจำ ข้อมูลถาวรอ่านจาก Supabase
export const db=createClient(url,key)
export const state={home:null, round:null, user:null, busy:false}
export const $=s=>document.querySelector(s)
export const actions={}
export const modes={practice:'ฝึกปกติ',placement:'วัดระดับ',exam:'สอบจำลอง',review:'ทบทวน'}
export const levels=['A1','A2','B1','B2']
export const brand='<div class="brand"><img src="/logo.svg" alt="">ILoveEnglish</div>'

const isDark=()=>document.documentElement.dataset.theme==='dark'
export function themeButton(){
  return `<button type="button" class="themeButton" data-act="theme" aria-label="โหมดมืด"
    aria-pressed="${isDark()}" title="${isDark()?'เปลี่ยนเป็นโหมดสว่าง':'เปลี่ยนเป็นโหมดมืด'}">
    ${icon(isDark()?'Sun':'Moon')}</button>`
}
actions.theme=()=>{
  const theme=isDark()?'light':'dark'
  document.documentElement.dataset.theme=theme
  try { localStorage.setItem('ile-theme',theme) } catch {}
  // เปลี่ยนเฉพาะปุ่มเพื่อให้เสียง ตัวจับเวลา และแบบฟอร์มทำงานต่อ
  $('.themeButton').outerHTML=themeButton()
  $('.themeButton').focus({preventScroll:true})
}

export function avatar(){
  return `<img data-avatar alt="" class="${state.photo?'custom':''}" src="${state.photo||'/listener.webp'}">`
}

// ป้องกันข้อความจากผู้ใช้และโจทย์ถูกตีความเป็น HTML
export const esc=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;')
  .replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
export function icon(name,size=22,filled=false){
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24"
    stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
    fill="${filled?'currentColor':'none'}">${icons[name]||'<path d="M5 5l14 14M19 5 5 19"/>'}</svg>`
}
export function btn(label,action,style='primary'){
  return `<button type="button" class="${style}" data-act="${esc(action)}">${label}</button>`
}
export const skillIcon=s=>icon(s==='Listening'?'Headphones':'BookOpen',28)
export const badge=s=>`<span class="tag ${s.skill==='Listening'?'orange':'blue'}">${skillIcon(s.skill)} ${esc(s.skill)} ${esc(s.level)}</span>`
export function select(name,list,value,action=''){
  return `<select name="${name}" aria-label="${name}" data-change="${action}">${list.map(x=>`<option ${x===value?'selected':''}>${esc(x)}</option>`).join('')}</select>`
}
export const pct=(n,total)=>total?Math.round(n/total*100):0
export const bar=(n,total)=>`<progress value="${n}" max="${total||1}"></progress>`
let noticeTimer
export function toast(message){
  clearTimeout(noticeTimer)
  const div=$('#notice')
  const parent=$('dialog').open?$('dialog'):document.body
  parent.append(div)
  div.textContent=message
  div.hidden=false
  noticeTimer=setTimeout(()=>div.hidden=true,4300)
}
export function close(){
  document.body.append($('#notice'))
  $('dialog').close()
}
export function modal(html){
  close()
  $('dialog').innerHTML=btn('<span aria-label="ปิด">'+icon('X')+'</span>','close','bare close')+html
  $('dialog').showModal()
}
actions.close=close
export function page(content,active='home'){
  close()
  state.cleanup?.()
  state.cleanup=null
  if(active==='quiz'&&state.round?.mode==='exam'){
    $('#app').innerHTML=`<header><div class="wrap nav">${brand}<div class="navActions">สอบจำลอง ${themeButton()}</div></div></header><main class="wrap">${content}</main>`
    window.scrollTo(0,0)
    return
  }
  const admin=active==='admin'
  const tabs=admin?[['admin','คลังชุดฝึก'],['home','ดูหน้าเว็บ']]:[['home','หน้าหลัก'],['history','ประวัติการฝึก']]
  $('#app').innerHTML=`<header><div class="wrap nav">
    <div class="wordmark">${btn(brand,'home','bare')}${admin?'<strong class="admin">Admin</strong>':''}</div>
    <nav aria-label="เมนูหลัก">${tabs.map(([id,label])=>btn(label,id,id===active?'active':'')).join('')}</nav>
    <div class="navActions">${themeButton()}
      ${btn(`<span class="avatar" role="img" aria-label="บัญชีของฉัน">${avatar()}</span><span class="user">${esc(state.home.profile.name)}</span>${icon('ChevronDown',16)}`,'account','bare accountMenu')}
    </div>
  </div></header><main class="wrap">${content}</main>`
  window.scrollTo(0,0)
}

// แนบหลักฐานการล็อกอินให้ Node.js ตรวจทุกคำขอ
let homeUser,homeTime=0
export async function api(cmd,p={}){
  const {data:{session}}=await db.auth.getSession()
  if(!session) throw Error('กรุณาเข้าสู่ระบบอีกครั้ง')
  if(session.user.id!==state.user)throw Error('บัญชีเปลี่ยนแล้ว กรุณาโหลดหน้าเว็บใหม่')
  const res=await fetch('/api/study',{method:'POST',keepalive:cmd==='save',headers:{
    'Content-Type':'application/json',Authorization:'Bearer '+session.access_token
  },body:JSON.stringify({cmd,p})})
  const data=await res.json()
  if(!res.ok) throw Error(data?.message||'บันทึกไม่สำเร็จ')
  if(!['home','open','play','adminGet','adminList'].includes(cmd))homeTime=0
  return data
}

// หน้าหลักกับประวัติใช้ข้อมูลเดียวกัน เก็บชั่วคราวเฉพาะในหน่วยความจำของบัญชีนี้
export async function refresh(){
  const now=Date.now(),user=state.user
  const thaiDay=ms=>Math.floor((ms+7*3600000)/86400000)
  if(state.home && homeUser===user && now-homeTime<30000 && thaiDay(now)===thaiDay(homeTime)){
    return state.home
  }
  const data=await api('home')
  if(state.user!==user)throw Error('กรุณาเข้าสู่ระบบอีกครั้ง')
  homeUser=user
  homeTime=now
  state.home=data
  return data
}

// เชื่อม data-act="open:รหัส" กับ actions.open(รหัส) จุดเดียว ป้องกันการคลิกซ้ำ
export async function run(action,...args){
  if(!action||state.busy)return
  const [name,...params]=action.split(':')
  state.busy=true
  const timer=setTimeout(()=>document.body.classList.add('loading'),300)
  try{
    // ออกจากหน้าโจทย์ได้เมื่อฐานข้อมูลยืนยันคำตอบที่ค้างอยู่แล้ว
    if(['home','history','account'].includes(name)&&state.round?.saver){
      await state.round.saver.flush()
    }
    await actions[name](...params,...args)
  }
  catch(err){toast(err.message==='Failed to fetch'?'เชื่อมต่อไม่ได้ โปรดลองอีกครั้ง':err.message)}
  finally{state.busy=false;clearTimeout(timer);document.body.classList.remove('loading')}
}
document.addEventListener('click',e=>run(e.target.closest('[data-act]')?.dataset.act))
document.addEventListener('change',e=>run(e.target.dataset.change,e.target.value))
document.addEventListener('submit',e=>{
  e.preventDefault()
  run(e.target.dataset.form,Object.fromEntries(new FormData(e.target)))
})
$('dialog').addEventListener('cancel',()=>document.body.append($('#notice')))
