import {terrainRenderer} from './terrain-renderer.mjs';
import {createBattle} from './battle.mjs';
const $=id=>document.getElementById(id),key='saiyuuki-native-trial-save-v1';
try{
 const map=await(await fetch('assets/terrain.json')).json(),canvas=$('scene'),overlay=$('overlay'),ctx=overlay.getContext('2d'),renderer=await terrainRenderer(canvas,map),hero=new Image();hero.src='assets/selection-sprites-a.png';await hero.decode();let battle=createBattle(map),rotation=-.7,mode='move',points=[];
 function project(cell){const [cx,cy]=battle.xy(cell),q=[cx*32-160,-map.heights[cell]*8+65,-cy*32+176],scale=Math.min(overlay.width/530,overlay.height/430);return [overlay.width/2+(q[0]*Math.cos(rotation)-q[2]*Math.sin(rotation))*scale,overlay.height/2-(-q[1]*.82-(q[0]*Math.sin(rotation)+q[2]*Math.cos(rotation))*.57)*scale];}
 function draw(){renderer.draw(rotation);overlay.width=canvas.clientWidth;overlay.height=canvas.clientHeight;ctx.clearRect(0,0,overlay.width,overlay.height);const s=battle.state;points=[];
  for(let k=0;k<map.width*map.height;k++){const[x,y]=project(k);points.push([k,x,y]);if(mode==='move'&&battle.available().distance.has(k)&&!s.result){ctx.fillStyle='#76eac16b';ctx.beginPath();ctx.ellipse(x,y,10,5,0,0,Math.PI*2);ctx.fill();}}
  const markers=[{cell:s.seal,label:'符',color:'#ffdc73'},...s.enemies.filter(e=>e.hp>0).map(e=>({cell:e.cell,label:e.name,color:'#ffaaa4',hp:e.hp})),{cell:s.hero.cell,hero:true}].sort((a,b)=>project(a.cell)[1]-project(b.cell)[1]);
  for(const m of markers){const[x,y]=project(m.cell);if(m.hero){ctx.imageSmoothingEnabled=false;ctx.drawImage(hero,0,0,32,40,x-20,y-46,40,50);}else{ctx.fillStyle='#101b1ee6';ctx.fillRect(x-25,y-30,50,26);ctx.strokeStyle=m.color;ctx.strokeRect(x-25,y-30,50,26);ctx.fillStyle=m.color;ctx.textAlign='center';ctx.font='12px sans-serif';ctx.fillText(m.label,x,y-13);if(m.hp)ctx.fillText(String(m.hp),x,y+8);}}
  $('stats').textContent=`第 ${s.turn} 回合　HP ${s.hero.hp}/134　MP ${s.hero.mp}/101`;$('mode').textContent=mode==='move'?'点击绿点移动':'点击相邻敌人攻击';$('result').textContent=s.result==='victory'?'胜利 · 悟空获救':s.result==='defeat'?'失败 · 三藏倒下':'';
 }
 function action(type,target){$('status').textContent=battle.act(type,target);draw();}
 overlay.onclick=e=>{const r=overlay.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;const occupied=battle.state.enemies.filter(a=>a.hp>0).map(a=>a.cell);let nearest=points.filter(([k])=>mode==='attack'?occupied.includes(k):battle.available().distance.has(k)).map(p=>({...p,d:Math.hypot(p[1]-x,p[2]-(mode==='attack'?16:0)-y)})).sort((a,b)=>a.d-b.d)[0];if(nearest&&nearest.d<35)action(mode,nearest[0]);};
 $('move').onclick=()=>{mode='move';draw();};$('attack').onclick=()=>{mode='attack';draw();};for(const t of ['heal','seal','end'])$(t).onclick=()=>action(t);
 $('rotate').onclick=()=>{rotation+=Math.PI/2;draw();};$('restart').onclick=()=>{if(!confirm('重新开始当前试玩战斗？已手动保存的进度会保留。'))return;battle=createBattle(map);$('status').textContent='已重新开始。';draw();};
 $('save').onclick=()=>{try{localStorage.setItem(key,JSON.stringify(battle.state));$('status').textContent='试玩进度已保存到当前浏览器。';}catch{$('status').textContent='保存失败，请检查浏览器存储权限。';}};
 $('load').onclick=()=>{try{const data=localStorage.getItem(key);if(!data)throw Error('还没有试玩存档。');battle=createBattle(map,JSON.parse(data));$('status').textContent='已恢复试玩进度。';draw();}catch(e){$('status').textContent=e.message;}};
 window.addEventListener('resize',draw);window.nativeTrial={state:()=>structuredClone(battle.state),action,available:()=>[...battle.available().distance.keys()]};draw();$('status').textContent='走到金色“符”旁，点击“揭符”获胜。敌人以文字标记，战斗数值与站位为暂定试玩配置。';
}catch(e){$('status').textContent=e.message;throw e;}
