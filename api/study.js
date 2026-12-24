// Vercel เรียกฟังก์ชันนี้เมื่อหน้าเว็บส่ง POST ไปยัง /api/study
import {url,key} from '../public/config.js'

export default async function study(req,res){
  res.setHeader('Cache-Control','private, no-store')
  if(req.method!=='POST') return res.status(405).end()
  const token=req.headers.authorization
  if(!token?.startsWith('Bearer ')) return res.status(401).json({message:'กรุณาล็อกอินใหม่'})
  const {cmd,p}=req.body || {}
  if(typeof cmd!=='string'||!p||typeof p!=='object') return res.status(400).end()
  // ส่ง JWT ของผู้เรียนให้ Supabase ตรวจ ไม่ใช้สิทธิ์แอดมินแทนผู้เรียน
  try{
    const result=await fetch(url+'/rest/v1/rpc/study_action',{
      method:'POST',headers:{apikey:key,Authorization:token,'Content-Type':'application/json'},
      body:JSON.stringify({cmd,p}),signal:AbortSignal.timeout(12000)
    })
    const data=await result.json()
    if(!result.ok) return res.status(result.status).json({message:data.code==='P0001'?data.message:'ทำรายการไม่สำเร็จ กรุณาลองใหม่'})
    return res.status(200).json(data)
  }catch{
    return res.status(503).json({message:'ติดต่อฐานข้อมูลไม่ได้ กรุณาลองใหม่'})
  }
}
