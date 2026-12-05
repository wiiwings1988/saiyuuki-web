from pathlib import Path
import gzip
root=Path(__file__).resolve().parents[1]/'docs/readable'
for name in ['play.wasm','play-compat.wasm','zh-patch.json']:
    p=root/name
    if p.exists():Path(str(p)+'.gz').write_bytes(gzip.compress(p.read_bytes(),compresslevel=9,mtime=0))
