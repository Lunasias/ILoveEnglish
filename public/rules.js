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
