// Apply text/font deltas to reads, without modifying the user's original disc.
export function patchDiscReader(reader, manifest) {
 if(manifest.format!==1||manifest.language!=='zh-Hans'||reader.size!==manifest.sourceSize)throw new Error('汉化补丁与光盘版本不匹配');
 const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 let end=0;
 const patches=manifest.patches.map(p=>{
  const data=decode(p.data),before=decode(p.before);
  if(!Number.isSafeInteger(p.offset)||p.offset<end||data.length!==before.length||!data.length||p.offset+data.length>reader.size)throw new Error('汉化补丁结构无效');
  end=p.offset+data.length;return {offset:p.offset,end,data,before};
 });
 return {size:reader.size,read(offset,length){
  const bytes=reader.read(offset,length);
  // Search by end offset: normal disc reads need no copy when not translated.
  let lo=0,hi=patches.length;
  while(lo<hi){const mid=(lo+hi)>>>1;if(patches[mid].end<=offset)lo=mid+1;else hi=mid;}
  if(lo===patches.length||patches[lo].offset>=offset+bytes.length)return bytes;
  const out=bytes.slice();
  for(let i=lo;i<patches.length&&patches[i].offset<offset+out.length;i++){
   const p=patches[i],from=Math.max(offset,p.offset),to=Math.min(offset+out.length,p.end);
   for(let j=from;j<to;j++)if(bytes[j-offset]!==p.before[j-p.offset])throw new Error('光盘内容与日版 Rev 1 汉化基线不一致；已停止读取');
   out.set(p.data.subarray(from-p.offset,to-p.offset),from-offset);
  }
  return out;
 }};
}
