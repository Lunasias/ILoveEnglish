import test from 'node:test'
import assert from 'node:assert/strict'
import {recommend,weak,clock,practiceDays} from '../public/rules.js'
import study from '../api/study.js'

test('นับวันฝึกตามเวลาไทย ไม่ซ้ำ ไม่รวมสอบจำลองและรอบค้าง',()=>{
  const now=Date.parse('2026-12-24T17:10:00Z')
  const round=submitted=>({mode:'practice',submitted})
  const rows=[round('2026-12-23T16:59:00Z'),round('2026-12-23T17:00:00Z'),
    round('2026-12-24T09:00:00Z'),round(null),{mode:'exam',submitted:'2026-12-24T17:01:00Z'}]
  assert.equal(practiceDays([],now),0)
  assert.equal(practiceDays(rows,now),2)
  assert.equal(practiceDays(rows,now+86400000),0)
  assert.equal(practiceDays([...rows,round('2026-12-24T17:02:00Z')],now),3)
})
test('แนะนำระดับทั้ง 9 คะแนน',()=>{
  assert.deepEqual([0,1,2,3,4,5,6,7,8].map(recommend),['A1','A1','A1','A2','A2','B1','B1','B2','B2'])
})
test('หัวข้อที่ควรฝึกต้องมี 5 ข้อขึ้นไปและถูกต่ำกว่า 60%',()=>{
  assert.equal(weak({score:2,total:4}),false)
  assert.equal(weak({score:2,total:5}),true)
  assert.equal(weak({score:3,total:5}),false)
})
test('เวลาไม่ติดลบและไม่ปัดลงก่อนหมดเวลา',()=>{
  assert.equal(clock(1200),'20:00')
  assert.equal(clock(0.2),'00:01')
  assert.equal(clock(-1),'00:00')
})
test('API ปฏิเสธคำขอที่ไม่มีหลักฐานล็อกอิน',async()=>{
  const res={setHeader(){},status(n){this.code=n;return this},end(){},json(){}}
  await study({method:'GET'},res)
  assert.equal(res.code,405)
  await study({method:'POST',headers:{}},res)
  assert.equal(res.code,401)
})
