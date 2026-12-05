// One input panel, shared between the page and the full-window game view.
export function setupTouchLayout({pad,stage,home,canvas,release,onLayout}) {
 const media=matchMedia('(pointer: coarse), (max-width: 760px)');
 let fallback=false,returnScroll=0;
 const measure=()=>{
  const active=document.body.classList.contains('game-view-active');
  const height=Math.ceil(pad.getBoundingClientRect().height);
  if(!active)document.documentElement.style.setProperty('--touch-pad-height',`${height}px`);
  document.documentElement.style.scrollPaddingBottom=media.matches&&!active?`${height+16}px`:'0px';
  onLayout();
 };
 const sync=()=>{
  release();
  const active=fallback||document.fullscreenElement===stage;
  stage.classList.toggle('game-view',active);
  document.body.classList.toggle('game-view-active',active);
  (active?stage:home).append(pad);
  requestAnimationFrame(measure);
 };
 const mode=()=>{release();document.body.classList.toggle('touch-controls',media.matches);requestAnimationFrame(measure);};
 const exit=async()=>{
  if(document.fullscreenElement===stage)await document.exitFullscreen();
  else if(fallback){fallback=false;sync();window.scrollTo(0,returnScroll);}
 };
 const toggle=async()=>{
  if(fallback||document.fullscreenElement===stage){await exit();return;}
  returnScroll=window.scrollY;
  if(stage.requestFullscreen){try{await stage.requestFullscreen();canvas.focus({preventScroll:true});return;}catch{}}
  // iPhone and browsers without element fullscreen still get a usable game view.
  fallback=true;sync();canvas.focus({preventScroll:true});
 };
 media.addEventListener('change',mode);
 document.addEventListener('fullscreenchange',sync);
 window.addEventListener('orientationchange',()=>{release();requestAnimationFrame(measure);});
 window.addEventListener('keydown',e=>{if(e.code==='Escape'&&fallback){e.preventDefault();exit();}},true);
 new ResizeObserver(measure).observe(pad);
 mode();
 return {toggle,exit};
}
