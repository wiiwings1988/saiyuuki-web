export function mountGameShell({diagnostics,onRelease=()=>{},onFocus=()=>{}}){
 const dialog=document.getElementById('settings-dialog'),open=document.getElementById('open-settings'),mode=document.getElementById('control-mode'),visible=document.getElementById('show-touch-controls');let controller=null;
 try{const s=JSON.parse(localStorage.getItem('saiyuuki-controls')||'null');if(s){if(['auto','pc','touch'].includes(s.mode))mode.value=s.mode;if(typeof s.visible==='boolean')visible.checked=s.visible;else visible.dataset.auto='1';}else visible.dataset.auto='1';}catch{visible.dataset.auto='1';}
 const opacity=document.getElementById('pad-opacity'),size=document.getElementById('pad-size');
 try{const s=JSON.parse(localStorage.getItem('saiyuuki-pad-style')||'null');if(s){if(Number.isFinite(s.opacity))opacity.value=Math.max(20,Math.min(85,s.opacity));if(Number.isFinite(s.size))size.value=Math.max(85,Math.min(115,s.size));}}catch{}
 const style=()=>{onRelease();document.documentElement.style.setProperty('--pad-opacity',Number(opacity.value)/100);document.documentElement.style.setProperty('--pad-button',`${46*Number(size.value)/100}px`);document.getElementById('pad-opacity-value').value=opacity.value+'%';document.getElementById('pad-size-value').value=size.value+'%';try{localStorage.setItem('saiyuuki-pad-style',JSON.stringify({opacity:Number(opacity.value),size:Number(size.value)}));}catch{}};
 opacity.oninput=style;size.oninput=style;style();
 const save=()=>{try{localStorage.setItem('saiyuuki-controls',JSON.stringify({mode:mode.value,visible:visible.dataset.auto?null:visible.checked}));}catch{}};
 const show=()=>{onRelease();if(controller)visible.checked=controller.getVisible();if(!dialog.open)dialog.showModal();open.setAttribute('aria-expanded','true');};
 open.onclick=show;document.getElementById('close-settings').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{open.setAttribute('aria-expanded','false');onFocus();});
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
 mode.onchange=()=>{visible.dataset.auto='1';controller?.setMode(mode.value);visible.checked=controller?.getVisible()??false;save();};
 visible.onchange=()=>{delete visible.dataset.auto;controller?.setVisible(visible.checked);save();};
 document.getElementById('refresh-debug').onclick=()=>document.getElementById('debug-state').textContent=JSON.stringify(diagnostics(),null,2);
 const log=document.getElementById('local-status'),top=document.getElementById('top-status');new MutationObserver(()=>{top.textContent=log.textContent;}).observe(log,{childList:true,characterData:true,subtree:true});top.textContent=log.textContent;
 return {show,bindControls(c){controller=c;c.setMode(mode.value);if(!visible.dataset.auto)c.setVisible(visible.checked);visible.checked=c.getVisible();}};
}
