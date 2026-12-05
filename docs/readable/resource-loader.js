// Progress and bounded network waits, including on hosts without automatic gzip.
export async function loadResource(url,label,report=()=>{}){
 const compressed=typeof DecompressionStream==='function'&&/\.(wasm|json)$/.test(url),path=(compressed?url+'.gz':url)+'?v=game-view-6';
 let cache;try{cache=await caches.open('saiyuuki-runtime-v6');const hit=await cache.match(path);if(hit){report({label:label+'（本地缓存）'});return await decode(hit,compressed);}}catch{}
 const controller=new AbortController();let timer,last=0;const reset=()=>{clearTimeout(timer);timer=setTimeout(()=>controller.abort(),30000);};
 const totalTimer=setTimeout(()=>controller.abort(),180000);reset();
 try{
  report({label});const response=await fetch(path,{signal:controller.signal});if(!response.ok)throw new Error(`${label}下载失败：HTTP ${response.status}`);
  const total=Number(response.headers.get('Content-Length'))||0,reader=response.body.getReader(),chunks=[];let received=0;
  while(true){const {value,done}=await reader.read();if(done)break;reset();chunks.push(value);received+=value.length;if(performance.now()-last>200){report({label,received,total});last=performance.now();}}
  const bytes=new Uint8Array(received);let at=0;for(const chunk of chunks){bytes.set(chunk,at);at+=chunk.length;}
  const copy=new Response(bytes);const decoded=await decode(copy.clone(),compressed);try{await cache?.put(path,copy);}catch{}
  report({label:label+'下载完成',received,total});return decoded;
 }catch(e){throw new Error(e.name==='AbortError'?`${label}下载超时。当前网络连接较慢，请重试或更换网络。`:e.message);}finally{clearTimeout(timer);clearTimeout(totalTimer);}
}
async function decode(response,compressed){return compressed?new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():response.arrayBuffer();}
