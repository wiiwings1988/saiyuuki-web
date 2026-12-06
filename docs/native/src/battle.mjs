import {reachable} from './reachability.mjs';
export function createBattle(map,saved){
 const width=map.width,height=map.height,id=(x,y)=>y*width+x,xy=k=>[k%width,Math.floor(k/width)];
 const initial=()=>({version:1,turn:1,hero:{cell:id(2,10),hp:134,mp:101,moved:false,acted:false},enemies:[{name:'狂狼',cell:id(5,9),hp:60},{name:'狂狼',cell:id(8,8),hp:60},{name:'大蜈蚣',cell:id(8,9),hp:90}],seal:id(6,8),result:null});
 const state=saved??initial();const validCell=k=>Number.isInteger(k)&&k>=0&&k<width*height;
 if(state.version!==1||!validCell(state.hero?.cell)||!Array.isArray(state.enemies)||state.enemies.some(e=>!validCell(e.cell)||!Number.isFinite(e.hp))||!Number.isFinite(state.hero.hp)||!Number.isFinite(state.hero.mp)||!validCell(state.seal))throw Error('试玩存档无效');
 const distance=(a,b)=>{const [x,y]=xy(a),[u,v]=xy(b);return Math.abs(x-u)+Math.abs(y-v);};
 const neighbors=k=>{const[x,y]=xy(k);return [[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([a,b])=>a>=0&&a<width&&b>=0&&b<height).map(([a,b])=>id(a,b)).filter(n=>Math.abs(map.heights[n]-map.heights[k])<=4);};
 const living=()=>state.enemies.filter(e=>e.hp>0);
 const moves=(cell,budget,occupied)=>reachable({start:cell,budget,neighbors,cost:()=>1,blocked:k=>occupied.includes(k)});
 const available=()=>moves(state.hero.cell,state.hero.moved?0:4,living().map(e=>e.cell));
 function act(type,target){if(state.result)return '战斗已结束，请重新开始。';const h=state.hero;
  if(type==='move'){if(h.moved)return '本回合已经移动。';if(!available().distance.has(target))return '无法到达该格。';h.cell=target;h.moved=true;return '已移动；可以攻击、治疗或结束回合。';}
  if(type==='attack'){if(h.acted)return '本回合已经行动。';const e=living().find(e=>e.cell===target);if(!e||distance(h.cell,e.cell)>1)return '需要靠近敌人后攻击。';e.hp=Math.max(0,e.hp-60);h.acted=true;return e.hp?`命中${e.name}，造成 60 点伤害。`:`击败${e.name}。`;}
  if(type==='heal'){if(h.acted)return '本回合已经行动。';if(h.mp<20)return '法力不足。';if(h.hp>=134)return '生命值已满。';h.mp-=20;h.hp=Math.min(134,h.hp+60);h.acted=true;return '治疗恢复了生命值。';}
  if(type==='seal'){if(distance(h.cell,state.seal)>1)return '先走到符咒旁边。';state.result='victory';return '符咒已揭下！首战试玩完成，悟空获救。';}
  if(type==='end'){let damage=0;for(const e of living()){if(distance(e.cell,h.cell)>1){const options=moves(e.cell,2,[h.cell,...living().filter(a=>a!==e).map(a=>a.cell)]);e.cell=[...options.distance.keys()].sort((a,b)=>distance(a,h.cell)-distance(b,h.cell)||options.distance.get(a)-options.distance.get(b))[0];}if(distance(e.cell,h.cell)===1)damage+=12;}h.hp=Math.max(0,h.hp-damage);state.turn++;h.moved=h.acted=false;if(!h.hp){state.result='defeat';return '三藏倒下了。可读档或重新挑战。';}return damage?`敌方回合结束，受到 ${damage} 点伤害。`:'敌方正在接近。轮到三藏行动。';}
  return '';
 }
 return {state,act,available,xy,distance};
}
