// แสดงคำตอบทันที แล้วทยอยส่งทีละคำขอ เพื่อไม่ให้คำตอบเก่าทับคำตอบใหม่
export function createSaver(round,send,notify){
  const answers=new Map()
  let position=round.items[round.current_pos].id
  let savedPosition=position
  let request=null
  let timer
  let stopped=false

  function pending(){
    return !stopped && (answers.size>0 || position!==savedPosition || request!==null)
  }

  async function drain(){
    while(!stopped && (answers.size || position!==savedPosition)){
      // คำสั่ง save บันทึกตำแหน่งด้วย จึงไม่ต้องส่งตำแหน่งซ้ำเมื่อมีคำตอบ
      const question=answers.size?answers.keys().next().value:position
      const choice=answers.get(question)
      const data={round:round.id,question}
      if(choice!==undefined)data.choice=choice
      await send(data)
      savedPosition=question
      // ถ้าผู้เรียนเปลี่ยนใจระหว่างรอ ให้เก็บตัวเลือกใหม่ไว้ส่งรอบถัดไป
      if(answers.get(question)===choice)answers.delete(question)
    }
  }

  // ทุกจุดที่ต้องรอบันทึกใช้ Promise เดียวกัน เช่น ปุ่มส่งและปุ่มกลับหน้าหลัก
  function flush(){
    clearTimeout(timer)
    if(request)return request
    if(!pending())return Promise.resolve()
    notify('saving')
    request=drain().then(()=>{
      request=null
      if(!stopped)notify('saved')
    },error=>{
      request=null
      if(!stopped)notify('failed')
      throw error
    })
    return request
  }

  // งานเบื้องหลังแจ้งข้อผิดพลาดผ่าน notify และยังเก็บข้อมูลไว้ให้ลองใหม่
  function sync(){
    flush().catch(()=>{})
  }
  function answer(question,choice){
    position=question
    answers.set(question,choice)
    sync()
  }
  function move(question){
    position=question
    clearTimeout(timer)
    if(request)return
    notify(pending()?'saving':'saved')
    // เมื่อข้ามหลายข้อเร็ว ๆ บันทึกเฉพาะตำแหน่งสุดท้าย
    if(pending())timer=setTimeout(sync,350)
  }
  function stop(){
    stopped=true
    clearTimeout(timer)
    answers.clear()
  }
  return {answer,move,flush,sync,pending,stop}
}
