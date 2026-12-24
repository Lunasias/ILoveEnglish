import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {cover,curriculum,featuredLesson} from '../public/lessons.js'

test('ทุกบทในฐานข้อมูลเริ่มต้นมีไฟล์ภาพ WebP ต่างกัน รวมถึง Past simple สองระดับ',()=>{
  const lessons=['04','05'].flatMap(file=>{
    const sql=readFileSync(new URL('../database/'+file+'.sql',import.meta.url),'utf8')
    return Array.from(sql.matchAll(/values \('(Listening|Grammar)','([^']+)','([^']+)'/g),
      ([,skill,level,title])=>({skill,level,title}))
  })
  assert.equal(lessons.length,16)
  const images=lessons.map(cover)
  assert.equal(new Set(images).size,lessons.length)
  for(const path of images){
    const file=readFileSync(new URL('../public'+path,import.meta.url))
    assert.equal(file.toString('ascii',8,12),'WEBP')
  }
})

test('ภาพอ้างอิงและภาพสำรองตรงกันทั้งในรายการและหน้าโจทย์',()=>{
  assert.equal(cover({title:'At the Station'}),'/lesson-train.webp')
  assert.equal(cover({title:' Ordering Coffee '}),cover({title:'Lunch at the café'}))
  const data={title:'Future perfect',skill:'Grammar',level:'B2'}
  assert.equal(cover({...data,id:1,category:'Tenses'}),cover({...data,id:5,set:1}))
})

const sets=[
  {id:1,skill:'Listening',level:'A2'},
  {id:2,skill:'Grammar',level:'A1'},
  {id:3,skill:'Listening',level:'A1'},
  {id:4,skill:'Grammar',level:'A1'}
]
test('ลำดับบทแยกตามทักษะ และแนะนำชุดตามระดับเมื่อยังไม่มีประวัติ',()=>{
  assert.deepEqual(curriculum(sets,'Listening').map(s=>s.id),[3,1])
  assert.equal(featuredLesson({sets,history:[]},'A2').lesson.id,1)
  assert.equal(featuredLesson({sets:[],history:[]},'A1').lesson,undefined)
})
test('แสดงชุดที่ค้างก่อน เมื่อส่งแล้วแนะนำบทที่ยังไม่เคยทำ',()=>{
  const round={sid:2,mode:'practice',submitted:null}
  const home={sets,history:[round]}
  assert.equal(featuredLesson(home).pending,round)
  assert.equal(featuredLesson(home).lesson.id,2)
  round.submitted='2026-12-24'
  assert.equal(featuredLesson(home).lesson.id,4)
  assert.equal(featuredLesson({sets:[],history:[{...round,submitted:null}]}).pending.sid,2)
})
