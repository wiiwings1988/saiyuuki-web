import {AUDIO,CONTROL,PRESENT} from './layout.js';
// Asyncify suspends the synchronous game stack so a Worker can receive messages.
export class CompatRuntime{
 constructor(post){this.post=post;this.instance=null;this.pending=null;this.result=0;this.waitFrame=null;}
 wrap(fn){return (...args)=>{const e=this.instance.exports;if(e.asyncify_get_state()===2){e.asyncify_stop_rewind();return this.result;}this.pending=Promise.resolve(fn(...args));e.asyncify_start_unwind(this.stack);return 0;};}
 attach(instance,sdl,wasi){this.instance=instance;this.sdl=sdl;this.wasi=wasi;const memory=instance.exports.memory;const page=memory.grow(257);this.stack=page*65536;const view=new DataView(memory.buffer);view.setUint32(this.stack,this.stack+16,true);view.setUint32(this.stack+4,this.stack+257*65536,true);}
 async run(){let code;do{code=this.wasi.run(this.instance);if(this.instance.exports.asyncify_get_state()!==1)return code;this.instance.exports.asyncify_stop_unwind();this.result=(await this.pending)??0;this.instance.exports.asyncify_start_rewind(this.stack);}while(true);}
 frame(){
  const s=this.sdl,P=s.presentWords,slot=P[PRESENT.LATEST_WORD],base=PRESENT.SLOTS+slot*PRESENT.SLOT_SIZE,v=new Int32Array(s.presentBuf,base,PRESENT.TEXTURES/4);let end=PRESENT.TEXTURES;
  for(let i=0;i<v[PRESENT.NTEX_WORD];i++){const h=new Int32Array(s.presentBuf,base+end,PRESENT.TEX_HEADER/4);end+=PRESENT.TEX_HEADER+h[2]*h[3]*4;}
  const pixels=s.presentBuf.slice(base,base+end),A=s.audioWords,count=Math.max(0,Math.min(AUDIO.RING_FRAMES,A[AUDIO.WRITE_WORD]-A[AUDIO.READ_WORD])),pcm=new Int16Array(count*2);
  for(let i=0;i<count;i++){const at=((A[AUDIO.READ_WORD]+i)&(AUDIO.RING_FRAMES-1))*2;pcm[i*2]=s.ring[at];pcm[i*2+1]=s.ring[at+1];}A[AUDIO.READ_WORD]=A[AUDIO.WRITE_WORD];
  return new Promise(resolve=>{this.waitFrame=resolve;this.post({compatFrame:pixels,frames:P[PRESENT.FRAMES_WORD],read:s.ctl[CONTROL.RING_READ_WORD],pcm:pcm.buffer,paused:A[AUDIO.PAUSED_WORD]!==0},[pixels,pcm.buffer]);});
 }
 tick(data){if(!this.sdl)return;this.sdl.tickAt[0]=BigInt(data.at);this.sdl.ctl[CONTROL.TICK_WORD]=data.tick;this.audioQueued=Math.max(0,data.audioQueued||0);}
 input(buffer){if(!this.waitFrame)return;new Uint8Array(this.sdl.ctl.buffer).set(new Uint8Array(buffer));const resolve=this.waitFrame;this.waitFrame=null;resolve(0);}
}
