// Bounded synchronous disc reads for the Wasm worker. The service worker caches parts.
export function validateDiscManifest(m,base) {
 if(m.format!==1||m.size!==544099920||!Number.isSafeInteger(m.chunkSize)||m.chunkSize<65536||m.chunkSize>8388608||!Array.isArray(m.parts)||m.parts.length!==Math.ceil(m.size/m.chunkSize))throw new Error('在线游戏资源清单无效');
 return {...m,parts:m.parts.map((p,i)=>{
  const url=new URL(p.file,base),expected=Math.min(m.chunkSize,m.size-i*m.chunkSize);
  if(url.origin!==new URL(base).origin||!/^part-\d{3}-[a-f0-9]{8}\.dat$/.test(p.file)||p.size!==expected||!/^[a-f0-9]{8}$/.test(p.crc32))throw new Error('在线游戏资源分块无效');
  return {...p,url:url.href};
 })};
}
const crcTable=Uint32Array.from({length:256},(_,n)=>{for(let j=0;j<8;j++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0;});
export function crc32(bytes){let crc=0xffffffff;for(const b of bytes)crc=crcTable[(crc^b)&255]^(crc>>>8);return ((crc^0xffffffff)>>>0).toString(16).padStart(8,'0');}
export function chunkedDiscReader(manifest,load=part=>{
 const x=new XMLHttpRequest();x.open('GET',part.url,false);x.responseType='arraybuffer';x.timeout=30000;try{x.send();}catch{throw new Error('场景资源下载超时或网络中断，请检查网络后重新打开游戏。');}
 if(x.status!==200)throw new Error(`游戏资源加载失败（HTTP ${x.status}），请检查网络后重试。`);
 return new Uint8Array(x.response);
}){
 const cache=new Map();
 const partAt=i=>{
  if(cache.has(i)){const b=cache.get(i);cache.delete(i);cache.set(i,b);return b;}
  const part=manifest.parts[i],bytes=load(part);
  if(bytes.length!==part.size||crc32(bytes)!==part.crc32)throw new Error('游戏资源分块校验失败，请刷新后重试。');
  cache.set(i,bytes);if(cache.size>8)cache.delete(cache.keys().next().value);return bytes;
 };
 return {size:manifest.size,read(offset,length){
  if(!Number.isSafeInteger(offset)||!Number.isSafeInteger(length)||offset<0||length<0)throw new Error('Invalid disc range');
  const n=Math.max(0,Math.min(length,manifest.size-offset)),out=new Uint8Array(n);
  for(let done=0;done<n;){const pos=offset+done,i=Math.floor(pos/manifest.chunkSize),start=pos%manifest.chunkSize,part=partAt(i),take=Math.min(n-done,part.length-start);out.set(part.subarray(start,start+take),done);done+=take;}
  return out;
 }};
}
