// Rotate the game surface on portrait phones without requiring an orientation API.
export function installMobileViewport(stage){
 if(!stage)return;
 const media=matchMedia('(pointer: coarse)');
 const apply=()=>{const mobile=media.matches||navigator.maxTouchPoints>0;const rotated=mobile&&innerHeight>innerWidth;
  stage.classList.toggle('mobile-landscape',rotated);
  stage.style.setProperty('--game-width',`${rotated?innerHeight:innerWidth}px`);
 };
 media.addEventListener('change',apply);window.addEventListener('resize',apply);window.visualViewport?.addEventListener('resize',apply);apply();
}
// The page always opens in game view; native fullscreen remains a user gesture.
export function setupTouchLayout({pad,stage,home,canvas,release,onLayout}) {
 const media=matchMedia('(pointer: coarse), (max-width: 760px)');
 let mode='auto',shown=null;
 const apply=()=>{
  release();const touch=mode==='touch'||(mode==='auto'&&media.matches),visible=shown??touch;
  document.body.classList.toggle('touch-controls',visible);
  document.body.classList.toggle('pad-hidden',!visible);pad.hidden=!visible;
  document.body.dataset.controlMode=mode;document.body.classList.add('game-view-active');stage.classList.add('game-view');
  if(pad.parentElement!==stage)stage.append(pad);
  document.documentElement.style.scrollPaddingBottom='0px';
  requestAnimationFrame(onLayout);
 };
 const exit=async()=>{if(document.fullscreenElement===stage)await document.exitFullscreen();apply();};
 const toggle=async()=>{
  if(document.fullscreenElement===stage){await exit();return;}
  if(stage.requestFullscreen){try{await stage.requestFullscreen();if(media.matches)await screen.orientation?.lock?.("landscape");}catch{}}
  apply();canvas.focus({preventScroll:true});
 };
 media.addEventListener('change',apply);document.addEventListener('fullscreenchange',apply);
 window.addEventListener('orientationchange',apply);new ResizeObserver(onLayout).observe(pad);apply();
 return {toggle,exit,setMode(value){if(['auto','pc','touch'].includes(value)){mode=value;shown=null;apply();}},setVisible(value){shown=!!value;apply();},getVisible:()=>!pad.hidden};
}
