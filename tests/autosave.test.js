import test from 'node:test'
import assert from 'node:assert/strict'
import {createSaver} from '../public/autosave.js'

const round={id:'r',current_pos:0,items:[{id:'a'},{id:'b'},{id:'c'}]}
const noop=()=>{}
test('ระหว่างรอเน็ตยังเปลี่ยนข้อได้และเก็บค่าล่าสุดของแต่ละข้อ',async()=>{
  const calls=[],events=[]
  let release
  const first=new Promise(resolve=>release=resolve)
  const saver=createSaver(round,async data=>{
    calls.push(data)
    if(calls.length===1)await first
  },status=>events.push(status))
  saver.answer('a',2)
  saver.answer('a',1)
  saver.answer('a',0)
  saver.move('b')
  saver.answer('b',3)
  saver.move('c')
  assert.equal(saver.pending(),true)
  assert.equal(calls.length,1)
  const done=saver.flush()
  assert.equal(saver.flush(),done)
  release()
  await done
  assert.deepEqual(calls,[
    {round:'r',question:'a',choice:2},
    {round:'r',question:'a',choice:0},
    {round:'r',question:'b',choice:3},
    {round:'r',question:'c'}
  ])
  assert.deepEqual(events,['saving','saved'])
  assert.equal(saver.pending(),false)
})

test('เน็ตหลุดไม่แสดงว่าบันทึกแล้ว และลองส่งใหม่ได้ก่อนส่งคะแนน',async()=>{
  let offline=true
  const saved=[],events=[]
  const saver=createSaver(round,async data=>{
    if(offline)throw Error('offline')
    saved.push(data)
  },s=>events.push(s))
  saver.answer('a',0)
  await assert.rejects(saver.flush(),/offline/)
  assert.equal(events.at(-1),'failed')
  assert.equal(saver.pending(),true)
  offline=false
  await saver.flush()
  assert.deepEqual(saved,[{round:'r',question:'a',choice:0}])
  assert.equal(events.at(-1),'saved')
})

test('ข้ามหลายข้อแล้วตอบ ส่งแค่คำตอบกับตำแหน่งสุดท้ายในคำขอเดียว',async()=>{
  const calls=[]
  const saver=createSaver(round,async x=>calls.push(x),noop)
  saver.move('b')
  saver.move('a')
  saver.move('c')
  saver.answer('c',1)
  await saver.flush()
  assert.deepEqual(calls,[{round:'r',question:'c',choice:1}])
})

test('เมื่อออกจากบัญชีไม่ส่งคิวที่เหลือในนามบัญชีใหม่',async()=>{
  const calls=[]
  const saver=createSaver(round,async x=>calls.push(x),noop)
  saver.answer('a',1)
  saver.answer('b',0)
  saver.stop()
  await saver.flush()
  assert.equal(calls.length,1)
  assert.equal(saver.pending(),false)
})
