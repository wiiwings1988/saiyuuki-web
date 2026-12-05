import {useDatabase,readLocal,writeLocal,acquireLocalLease,setStorageLease} from "./local-storage.js?v=game-view-6";
import { dataDirectory } from "./readers.js?v=game-view-6";
let directory="data";
export function setCardDirectory(value){directory=value;}
// Raw PlayStation memory cards. No cloud service or game-resource upload.
export const CARD_NAMES = ['saiyuuki-jp-rev1-slot1.mcd', 'saiyuuki-jp-rev1-slot2.mcd'];
export const CARD_LOCK = 'saiyuuki-jp-rev1-memory-cards';
export function validateCard(bytes) {
 if (!(bytes instanceof Uint8Array) || bytes.length !== 131072 || bytes[0] !== 0x4d || bytes[1] !== 0x43)
  throw new Error('请选择 128 KB 的原始 PlayStation 记忆卡（.mcd），文件头应为 MC。');
 return bytes;
}
export async function acquireCardLock(locks = navigator.locks) {
 if (!locks){if(!useDatabase())throw new Error('此浏览器无法安全锁定已有记忆卡，请使用支持 Web Locks 的浏览器。');const lease=await acquireLocalLease(CARD_LOCK);setStorageLease(lease.token);return async()=>{setStorageLease(null);await lease.release();};}
 return new Promise((resolve,reject) => {
  locks.request(CARD_LOCK,{mode:'exclusive',ifAvailable:true},async lock => {
   if (!lock) { reject(new Error('另一游戏页面正在使用记忆卡，请先在那里保存并退出。')); return; }
   await new Promise(release => resolve(release));
  }).catch(reject);
 });
}
async function dataDir() {
 return dataDirectory(directory);
}
function cardName(slot) {
 if (slot !== 1 && slot !== 2) throw new Error('记忆卡插槽必须为 1 或 2。');
 return CARD_NAMES[slot-1];
}
export async function readCard(slot, dir) {
 const name=cardName(slot);if(!dir&&useDatabase()){const bytes=await readLocal(directory+'/'+name);return bytes?validateCard(new Uint8Array(bytes)):null;}dir ??= await dataDir();
 try { return validateCard(new Uint8Array(await (await (await dir.getFileHandle(name)).getFile()).arrayBuffer())); }
 catch(e) { if(e.name==='NotFoundError') return null; throw e; }
}
async function atomicWrite(dir,name,bytes) {
 const stream=await (await dir.getFileHandle(name,{create:true})).createWritable();
 try { await stream.write(bytes);await stream.close(); }
 catch(e) { await stream.abort().catch(()=>{});throw e; }
}
export async function replaceCard(slot,bytes,dir) {
 validateCard(bytes);const name=cardName(slot);if(!dir&&useDatabase()){const previous=await readCard(slot);await writeLocal([[directory+'/'+name,bytes],...(previous?[[directory+'/'+name+'.previous',previous]]:[])]);return {replaced:!!previous};}dir ??= await dataDir();
 const previous=await readCard(slot,dir);
 // Keep the old card before replacing it; a failed import leaves it recoverable.
 if(previous) await atomicWrite(dir,name+'.previous',previous);
 await atomicWrite(dir,name,bytes);
 return {replaced:!!previous};
}
export async function readPreviousCard(slot,dir) {
 const name=cardName(slot);if(!dir&&useDatabase()){const bytes=await readLocal(directory+'/'+name+'.previous');return bytes?validateCard(new Uint8Array(bytes)):null;}dir ??= await dataDir();
 try {return validateCard(new Uint8Array(await (await (await dir.getFileHandle(name+'.previous')).getFile()).arrayBuffer()));}
 catch(e){if(e.name==='NotFoundError')return null;throw e;}
}
