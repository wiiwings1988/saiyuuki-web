// Grid traversal is independent of PS1 code. Terrain and costs must come from verified data.
export function reachable({start,budget,neighbors,cost,blocked=()=>false}){
 if(!Number.isFinite(budget)||budget<0)throw new Error('Invalid movement budget');
 const distance=new Map([[start,0]]),previous=new Map(),pending=new Set([start]);
 while(pending.size){let cell;for(const candidate of pending)if(cell===undefined||distance.get(candidate)<distance.get(cell))cell=candidate;pending.delete(cell);
  for(const next of neighbors(cell)){if(blocked(next))continue;const step=cost(cell,next);if(!Number.isFinite(step)||step<=0)throw new Error('Terrain costs must be positive');const total=distance.get(cell)+step;
   if(total<=budget&&total<(distance.get(next)??Infinity)){distance.set(next,total);previous.set(next,cell);pending.add(next);}
  }
 }
 return {distance,pathTo(target){if(!distance.has(target))return null;const path=[target];while(path.at(-1)!==start)path.push(previous.get(path.at(-1)));return path.reverse();}};
}
