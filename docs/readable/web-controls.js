export const GAME_KEYS = Object.freeze(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','KeyE','Enter','Space','Tab','Backspace','KeyQ','KeyR','WheelUp','WheelDown']);
export function makeControls({active,emit,focus,resumeAudio,schedule=setTimeout,cancel=clearTimeout,now=()=>performance.now()}) {
 const held=new Map(),timers=new Map();
 const down=key=>{
  if(!GAME_KEYS.includes(key)||!active()) return false;
  if(timers.has(key)){cancel(timers.get(key));timers.delete(key);}
  focus();resumeAudio();
  if(key==='WheelUp'||key==='WheelDown'){emit('wheel',key==='WheelUp'?1:-1);return true;}
  if(!held.has(key)){held.set(key,now());emit('down',key);}return true;
 };
 const up=(key,force=false)=>{
  if(timers.has(key)){cancel(timers.get(key));timers.delete(key);}
  if(held.has(key)&&!force&&now()-held.get(key)<120){timers.set(key,schedule(()=>up(key,true),120-(now()-held.get(key))));return;}
  if(held.delete(key))emit('up',key);
 };
 const press=key=>{
  if(!down(key))return false;
  if(held.has(key)){if(timers.has(key))cancel(timers.get(key));timers.set(key,schedule(()=>up(key,true),120));}
  return true;
 };
 const release=()=>{for(const key of [...held.keys()])up(key,true);};
 return {down,up,press,release};
}
export function wirePad(buttons,controls) {
 const pointers=new Map(),owners=new Map();
 const end=(event,force=false)=>{
  const button=pointers.get(event.pointerId);if(!button)return;
  pointers.delete(event.pointerId);
  const ids=owners.get(button);ids.delete(event.pointerId);
  if(!ids.size){controls.up(button.dataset.gameKey,force);button.setAttribute('aria-pressed','false');}
 };
 for(const button of buttons){
  owners.set(button,new Set());button.setAttribute('aria-pressed','false');
  button.addEventListener('pointerdown',e=>{
   if(e.button!==0||pointers.has(e.pointerId))return;e.preventDefault();
   if(controls.down(button.dataset.gameKey)){
    pointers.set(e.pointerId,button);owners.get(button).add(e.pointerId);
    button.setPointerCapture(e.pointerId);button.setAttribute('aria-pressed','true');
   }
  });
  button.addEventListener('pointerup',e=>end(e));
  button.addEventListener('pointercancel',e=>end(e,true));
  button.addEventListener('lostpointercapture',e=>end(e,true));
  button.addEventListener('contextmenu',e=>e.preventDefault());
  button.addEventListener('click',e=>{if(e.detail===0)controls.press(button.dataset.gameKey);});
 }
 return {releaseAll(){
  controls.release();pointers.clear();
  for(const [button,ids] of owners){ids.clear();button.setAttribute('aria-pressed','false');}
 }};
}
