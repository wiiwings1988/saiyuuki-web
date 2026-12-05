let glyphDecoder = null;
export function setDialogueDecoder(decoder) { glyphDecoder = decoder; }
function decodeText(raw) {
 if(!glyphDecoder)return japanese.decode(raw);
 let text='';for(let i=0;i<raw.length;){
  if(raw[i]<128){text+=String.fromCharCode(raw[i++]);continue;}
  if(i+1>=raw.length)throw new Error('Truncated localized text');
  const code=raw[i]*256+raw[i+1];text+=glyphDecoder[code]??japanese.decode(raw.slice(i,i+2));i+=2;
 }return text;
}
const japanese = new TextDecoder('shift_jis', {fatal:true});
export function readDialogue(buffer, ramPointer = 0, ramSize = 2097152) {
 if (!(buffer instanceof ArrayBuffer || (typeof SharedArrayBuffer !== 'undefined' && buffer instanceof SharedArrayBuffer)) || !Number.isInteger(ramPointer) || ramPointer < 0 || ramSize !== 2097152 || ramPointer + ramSize > buffer.byteLength) return null;
 const d=new DataView(buffer,ramPointer,ramSize);
 if(d.getUint32(0xd71d8,true)!==0x800d76e0 || d.getUint32(0xd71e0,true)!==1) return null;
 const raw=new Uint8Array(buffer,ramPointer+0xd76e0,512);const end=raw.indexOf(0);
 if(end<=0) return null;
 try {
  // The original text writer appends ASCII G for the advance prompt.
  const text=decodeText(raw.slice(0,end)).replace(/G$/,'');
  if(!text || /[\x00-\x09\x0b-\x1f]/.test(text)) return null;
  return {text,language:glyphDecoder&&!/[ぁ-ヿ]/.test(text)?'zh-Hans':'ja'};
 } catch { return null; }
}

// Saiyuuki JP Rev 1. Record lookup at original PC 0x8002dd40:
// base 0x80130648 + index * 56; validated against original UI and save/reload.
export function readPartyState(buffer, ramPointer, ramSize, frame) {
 if (!(buffer instanceof ArrayBuffer || (typeof SharedArrayBuffer !== 'undefined' && buffer instanceof SharedArrayBuffer)) || !Number.isInteger(ramPointer) || ramPointer < 0 || ramSize !== 2097152 || ramPointer + ramSize > buffer.byteLength) return null;
 const d=new DataView(buffer,ramPointer,ramSize),base=0x130648;
 const hp=d.getUint16(base+0x32,true),maxHp=d.getUint16(base+0x18,true),mp=d.getUint16(base+0x34,true),maxMp=d.getUint16(base+0x1a,true);
 if(maxHp===0 || maxHp>9999 || maxMp===0 || maxMp>9999 || hp>maxHp || mp>maxMp) return null;
 return {version:1,frame,hero:{name:'三藏',hp,maxHp,mp,maxMp},dialogue:readDialogue(buffer,ramPointer,ramSize)};
}
