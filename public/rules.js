// นับวันส่งชุดฝึกปกติต่อเนื่องตามปฏิทินไทย วันเดียวกันนับครั้งเดียว
// ถ้าวันนี้ยังไม่ได้ฝึก ให้นับถึงเมื่อวานก่อน
export function practiceDays(history,now=Date.now()){
  const day=ms=>Math.floor((ms+7*3600000)/86400000)
  const days=new Set()
  for(const t of history){
    if(t.mode==='practice'&&t.submitted)days.add(day(Date.parse(t.submitted)))
  }
  let date=day(now)
  if(!days.has(date))date--
  let count=0
  while(days.has(date-count))count++
  return count
}

// กติกาฝึกของโครงการ ใช้เพื่อแนะนำชุดเริ่มต้นเท่านั้น
export function recommend(n){
  if(n<=2)return 'A1'
  if(n<=4)return 'A2'
  if(n<=6)return 'B1'
  return 'B2'
}
export function weak(t){
  return t.total>=5 && t.score/t.total<0.6
}
export function clock(seconds){
  const n=Math.max(0,Math.ceil(seconds))
  return [Math.floor(n/60),n%60].map(x=>String(x).padStart(2,'0')).join(':')
}
