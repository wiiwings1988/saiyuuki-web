#!/usr/bin/env python3
"""Prepare original-disc parts in an explicitly supplied staging directory."""
import argparse,hashlib,json,zlib
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('disc',type=Path);p.add_argument('output',type=Path);a=p.parse_args()
size=544099920;expected='3f812a7c9b12fc813965dce96aab5663f648aa792746e1914884846e43296a2e';chunk=2*1024*1024
assert a.disc.stat().st_size==size,'Wrong disc size';a.output.mkdir(parents=True,exist_ok=True);parts=[];whole=hashlib.sha256()
with a.disc.open('rb') as f:
 for i,data in enumerate(iter(lambda:f.read(chunk),b'')):
  whole.update(data);digest=hashlib.sha256(data).hexdigest();name=f'part-{i:03d}-{digest[:8]}.dat';(a.output/name).write_bytes(data);parts.append({'file':name,'size':len(data),'sha256':digest,'crc32':f'{zlib.crc32(data):08x}'})
assert whole.hexdigest()==expected,'Wrong disc revision'
manifest={'format':1,'name':'Saiyuuki (Japan) (Rev 1).bin','size':size,'chunkSize':chunk,'sourceSha256':expected,'parts':parts}
(a.output/'manifest.json').write_text(json.dumps(manifest,separators=(',',':')));print(json.dumps({'parts':len(parts),'bytes':size,'sha256':expected}))
