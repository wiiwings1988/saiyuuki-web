// Game-view release 4. Scope stays inside this game's directory.
const SCOPE=new URL('./',self.location).pathname;
const CACHE=`saiyuuki-disc-v1:${SCOPE}`;
let manifestPromise=null;
const inFlight=new Map();
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
function isolated(response){
 if(response.status===0)return response;
 const headers=new Headers(response.headers);
 headers.set('Cross-Origin-Opener-Policy','same-origin');headers.set('Cross-Origin-Embedder-Policy','require-corp');headers.set('Cross-Origin-Resource-Policy','same-origin');
 return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}
async function manifest(){
 if(!manifestPromise)manifestPromise=(async()=>{try{const r=await fetch(new URL('disc/manifest.json',self.location),{cache:'no-cache'});if(!r.ok)throw new Error('No manifest');const m=await r.json();if(m.format!==1||!Array.isArray(m.parts))throw new Error('Invalid manifest');return m;}catch{manifestPromise=null;return null;}})();
 return manifestPromise;
}
async function partResponse(url,part){
 let cache=null;try{cache=await caches.open(CACHE);const hit=await cache.match(url);if(hit)return hit;}catch{}
 if(!inFlight.has(url))inFlight.set(url,(async()=>{
  const response=await fetch(url);if(!response.ok)return response;
  const bytes=await response.clone().arrayBuffer(),digest=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(b=>b.toString(16).padStart(2,'0')).join('');
  if(bytes.byteLength!==part.size||digest!==part.sha256)return new Response('Disc part integrity check failed',{status:502});
  try{await cache?.put(url,response.clone());}catch{/* Storage quota: continue over the network. */}
  return response;
 })().finally(()=>inFlight.delete(url)));
 return (await inFlight.get(url)).clone();
}
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(url.origin!==self.location.origin||!url.pathname.startsWith(SCOPE))return;
 if(req.cache==='only-if-cached'&&req.mode!=='same-origin')return;
 const isPart=req.method==='GET'&&url.pathname.startsWith(`${SCOPE}disc/`)&&/^part-\d{3}-[a-f0-9]{8}\.dat$/.test(url.pathname.split('/').pop());
 if(isPart){
  const task=(async()=>{const m=await manifest(),i=m?.parts.findIndex(p=>p.file===url.pathname.split('/').pop())??-1;return {m,i,response:i<0?await fetch(req):await partResponse(url.href,m.parts[i])};})();
  event.respondWith(task.then(x=>isolated(x.response)));
  event.waitUntil(task.then(async({m,i,response})=>{if(response.ok&&i>=0&&i+1<m.parts.length){const next=m.parts[i+1];if(/^part-\d{3}-[a-f0-9]{8}\.dat$/.test(next.file))await partResponse(new URL(`disc/${next.file}`,self.location).href,next);}}).catch(()=>{}));
 }else event.respondWith(fetch(req,{cache:'no-cache'}).then(isolated));
});
