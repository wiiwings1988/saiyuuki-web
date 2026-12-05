import {useDatabase,readLocal,writeLocal,localMutex,localID} from "./local-storage.js?v=game-view-6";
// Local identities only. Player 1 keeps the original data directory unchanged.
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
export function validateProfiles(value){
 if(value?.version!==1||!Array.isArray(value.players)||!value.players.length||!value.players.some(p=>p.id===value.active))throw new Error('本地玩家列表损坏，请勿清除网站数据。');
 const ids=new Set(),dirs=new Set();
 for(const p of value.players){if(!UUID.test(p.id)||typeof p.name!=='string'||!p.name.trim()||p.name.length>32||!['data',`saiyuuki-player-${p.id}`].includes(p.directory)||ids.has(p.id)||dirs.has(p.directory))throw new Error('本地玩家列表无效，请勿清除网站数据。');ids.add(p.id);dirs.add(p.directory);}
 return value;
}
async function registry(edit){
 return localMutex('saiyuuki-player-registry',async()=>{
  const fallback=useDatabase(),dir=fallback?null:await (await navigator.storage.getDirectory()).getDirectoryHandle('saiyuuki-players',{create:true});let data;
  try{const text=fallback?await readLocal('players.json'):await (await (await dir.getFileHandle('players.json')).getFile()).text();if(text===null)throw new DOMException('Missing','NotFoundError');data=validateProfiles(JSON.parse(text));}
  catch(e){if(e.name!=='NotFoundError')throw e;const id=localID();data={version:1,active:id,players:[{id,name:'玩家 1',directory:'data'}]};}
  if(edit)await edit(data);validateProfiles(data);
  if(fallback){await writeLocal([['players.json',JSON.stringify(data)]],[],null);return data;}
  const file=await (await dir.getFileHandle('players.json',{create:true})).createWritable();
  try{await file.write(JSON.stringify(data));await file.close();}catch(e){await file.abort().catch(()=>{});throw e;}
  return data;
 });
}
export const loadProfiles=()=>registry();
export const createPlayer=()=>registry(data=>{const id=localID();data.players.push({id,name:`玩家 ${data.players.length+1}`,directory:`saiyuuki-player-${id}`});data.active=id;});
export const selectPlayer=id=>registry(data=>{if(!data.players.some(p=>p.id===id))throw new Error('找不到此玩家。');data.active=id;});
export const renamePlayer=(id,name)=>registry(data=>{name=name.trim();if(!name||name.length>32)throw new Error('玩家名称请填写 1–32 个字符。');const p=data.players.find(p=>p.id===id);if(!p)throw new Error('找不到此玩家。');p.name=name;});
