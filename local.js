// เปิดเว็บในเครื่องสำหรับซ้อมนำเสนอ ใช้ API เดียวกับ Vercel
import http from 'node:http'
import fs from 'node:fs'
import study from './api/study.js'
const mime={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',svg:'image/svg+xml',woff2:'font/woff2'}
http.createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname
  if(path==='/api/study'){
    let body=''
    for await(const chunk of req){body+=chunk;if(body.length>500000)return res.writeHead(413).end()}
    try{ req.body=JSON.parse(body||'{}') }catch{return res.writeHead(400).end()}
    res.status=n=>{res.statusCode=n;return res}
    res.json=data=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(data))}
    return study(req,res)
  }
  const name=path==='/'?'index.html':path.slice(1)
  if(!/^[a-zA-Z0-9_-]+\.(html|css|webp|js|svg|woff2)$/.test(name)||!fs.existsSync('public/'+name))return res.writeHead(404).end()
  res.setHeader('Content-Type',mime[name.split('.')[1]])
  fs.createReadStream('public/'+name).pipe(res)
}).listen(3000,'127.0.0.1',()=>console.log('http://127.0.0.1:3000'))
