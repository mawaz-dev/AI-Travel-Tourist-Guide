import {buildPlan,MAX_STOPS} from './plan.mjs';
const $=id=>document.getElementById(id);
let stops=[{name:'Museum visit',visit:90,travel:15},{name:'Lunch',visit:60,travel:20},{name:'Park walk',visit:75,travel:15}];
function render(){
 try{
  const plan=buildPlan(stops,$('start').value,Number($('budget').value));
  $('total').textContent=plan.total+' min';$('travel').textContent=plan.travel+' min';$('remaining').textContent=plan.remaining+' min';$('finish').textContent=plan.end;
  $('status').className=plan.remaining<0?'warning':'';
  $('status').textContent=plan.remaining<0?'Schedule exceeds the available time by '+(-plan.remaining)+' min.':'Your schedule fits the planned time.';
  $('timeline').replaceChildren(...plan.rows.map((r)=>{
   const row=document.createElement('div');row.className='stop';
   const time=document.createElement('time');time.textContent=r.arrival+' – '+r.departure;
   const details=document.createElement('div');details.className='details';const title=document.createElement('strong');title.textContent=r.name;const note=document.createElement('small');note.textContent=r.visit+' min visit · '+r.travel+' min transit';details.append(title,note);
   const button=document.createElement('button');button.textContent='Remove';button.type='button';button.setAttribute('aria-label','Remove '+r.name);button.addEventListener('click',()=>{stops.splice(r.index,1);render()});row.append(time,details,button);return row;
  }));$('download').disabled=false;
 }catch(e){$('status').className='warning';$('status').textContent=e.message;$('download').disabled=true}
}
$('stop-form').addEventListener('submit',e=>{e.preventDefault();if(stops.length>=MAX_STOPS){$('status').textContent='Maximum 20 stops.';return}const next={name:$('name').value,visit:Number($('visit').value),travel:Number($('transit').value)};try{buildPlan([...stops,next],$('start').value,Number($('budget').value));stops.push(next);$('name').value='';render()}catch(err){$('status').textContent=err.message}});
for(const id of ['start','budget'])$(id).addEventListener('input',render);
$('download').addEventListener('click',()=>{const data=buildPlan(stops,$('start').value,Number($('budget').value));const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='itinerary.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
render();
