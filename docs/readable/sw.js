// Cross-origin isolation for static hosts such as GitHub Pages.
// Restricted to this game directory; no disc uploads or shared cache deletion.
const SCOPE=new URL('./',self.location).pathname;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(url.origin!==self.location.origin||!url.pathname.startsWith(SCOPE))return;
 if(req.cache==='only-if-cached'&&req.mode!=='same-origin')return;
 event.respondWith((async()=>{
  const response=await fetch(req);
  if(response.status===0)return response;
  const headers=new Headers(response.headers);
  headers.set('Cross-Origin-Opener-Policy','same-origin');
  headers.set('Cross-Origin-Embedder-Policy','require-corp');
  headers.set('Cross-Origin-Resource-Policy','same-origin');
  return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
 })());
});
