export const MAX_STOPS = 20;
const whole = (n, lo, hi, label) => {
  if (!Number.isInteger(n) || n < lo || n > hi) throw new Error(label + ' must be a whole number in range.');
  return n;
};
export function parseTime(value) {
  if (typeof value !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)) throw new Error('Use HH:MM in 24-hour time.');
  const [h,m] = value.split(':').map(Number); return h*60+m;
}
export function formatTime(minutes) {
  const day=Math.floor(minutes/1440), clock=minutes%1440;
  return (day ? 'Day +' + day + ' ' : '')+String(Math.floor(clock/60)).padStart(2,'0')+':'+String(clock%60).padStart(2,'0');
}
export function buildPlan(stops, start, availableMinutes) {
  if (!Array.isArray(stops) || stops.length > MAX_STOPS) throw new Error('At most 20 stops.');
  const startMinute=parseTime(start);
  const daily=whole(availableMinutes,30,1440,'Available minutes');
  let cursor=startMinute, visit=0, travel=0;
  const rows=stops.map((stop,index)=>{
    if (!stop || typeof stop.name!=='string' || !stop.name.trim() || stop.name.trim().length>80) throw new Error('Stop names must contain 1–80 characters.');
    const duration=whole(stop.visit,5,720,'Visit time'), transit=whole(stop.travel,0,720,'Travel time');
    cursor += transit; const arrival=cursor; cursor+=duration; visit+=duration;travel+=transit;
    return {index,name:stop.name.trim(),arrival:formatTime(arrival),departure:formatTime(cursor),visit:duration,travel:transit};
  });
  return {rows,total:visit+travel,visit,travel,remaining:daily-visit-travel,end:formatTime(cursor)};
}
