import { $,actions,state,db,btn,modal,close,toast } from './ui.js'

// ดึงเฉพาะรูปของผู้เรียนที่เข้าสู่ระบบ แล้วใช้รูปเดียวกันทั้งหน้าแรกและเมนู
const storage=db.storage.from('avatars')
const path=user=>user+'/profile.webp'
let owner
function display(blob){
  if(state.photo)URL.revokeObjectURL(state.photo)
  state.photo=blob?URL.createObjectURL(blob):null
  for(const image of document.querySelectorAll('[data-avatar]')){
    image.src=state.photo||'/listener.webp'
    image.classList.toggle('custom',Boolean(state.photo))
  }
}
export function resetPhoto(){
  owner=null
  display(null)
}
export async function loadPhoto(){
  const user=state.user
  if(!user||owner===user)return
  resetPhoto()
  owner=user
  const result=await storage.list(user,{limit:1})
  if(owner!==user||state.user!==user)return
  if(result.error){owner=null;return}
  if(result.data.length){
    const {data,error}=await storage.download(path(user))
    if(error){owner=null;return}
    if(owner===user&&state.user===user)display(data)
  }
}

actions.picture=()=>{
  modal(`<form data-form="uploadPhoto" class="stack">
    <h2>แก้ไขรูปโปรไฟล์</h2>
    <img class="photoPreview" alt="ตัวอย่างรูป" src="${state.photo||'/listener.webp'}">
    <label>เลือกรูปภาพ<input type="file" name="photo" accept="image/jpeg,image/png,image/webp" required></label>
    <small>JPG, PNG หรือ WebP ไม่เกิน 5 MB ระบบจะตัดตรงกลางให้เป็นสี่เหลี่ยมจัตุรัส</small>
    <button class="primary" disabled>บันทึกรูป</button>
    ${state.photo?btn('กลับไปใช้รูปเริ่มต้น','defaultPhoto','secondary'):''}
  </form>`)
  const form=$('[data-form="uploadPhoto"]')
  form.onchange=async()=>{
    const file=form.elements.photo.files[0]
    const submit=form.querySelector('.primary')
    submit.disabled=true
    if(!file)return
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5242880)
      return toast('เลือกไฟล์ภาพ JPG, PNG หรือ WebP ขนาดไม่เกิน 5 MB')
    try{
      // ย่อรูปในเครื่องก่อนอัปโหลด จึงไม่ส่งรูปต้นฉบับและตำแหน่งกล้องไปเก็บ
      const image=await createImageBitmap(file)
      const side=Math.min(image.width,image.height)
      const canvas=document.createElement('canvas')
      canvas.width=canvas.height=512
      canvas.getContext('2d').drawImage(image,(image.width-side)/2,(image.height-side)/2,side,side,0,0,512,512)
      image.close()
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',0.9))
      if(!blob||blob.type!=='image/webp')throw Error()
      if(form.elements.photo.files[0]!==file)return
      form.preview=blob
      form.querySelector('img').src=canvas.toDataURL('image/webp',0.9)
      submit.disabled=false
    }catch{toast('เปิดรูปไม่ได้ กรุณาลองรูปอื่นหรือใช้เบราว์เซอร์รุ่นใหม่')}
  }
}
actions.uploadPhoto=async()=>{
  const blob=$('[data-form="uploadPhoto"]').preview
  if(!blob)return
  const {error}=await storage.upload(path(state.user),blob,{upsert:true,contentType:'image/webp',cacheControl:'0'})
  if(error)throw Error('อัปโหลดรูปไม่สำเร็จ กรุณาลองอีกครั้ง')
  display(blob)
  close()
  toast('บันทึกรูปโปรไฟล์แล้ว')
}
actions.defaultPhoto=()=>{
  modal(`<div class="stack"><h2>กลับไปใช้รูปเริ่มต้น?</h2><p>รูปที่อัปโหลดไว้จะถูกลบออกจากบัญชีนี้</p>
    ${btn('ใช้รูปเริ่มต้น','removePhoto')+btn('ยกเลิก','close','secondary')}</div>`)
}
actions.removePhoto=async()=>{
  const {error}=await storage.remove([path(state.user)])
  if(error)throw Error('เปลี่ยนรูปไม่สำเร็จ กรุณาลองอีกครั้ง')
  display(null)
  close()
}
