#!/bin/sh
set -eu
project=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
: "${PS_RECOMP_ROOT:?Set PS_RECOMP_ROOT to ps-recomp commit 7dbff20aa0b416f7ab42753cc392ee125e567b3d}"
: "${ODIN_EXECUTABLE:=odin}"
if ! command -v wasm-ld >/dev/null && command -v rustc >/dev/null; then
 platform=$(rustc -vV | sed -n 's/^host: //p')
 PATH="$(rustc --print sysroot)/lib/rustlib/$platform/bin/gcc-ld:$PATH"
 export PATH
fi
: "${WASM_OPT:=wasm-opt}" # Binaryen 132.0.0
build_tmp=$(mktemp -d)
trap 'rm -rf "$build_tmp"' EXIT
"$ODIN_EXECUTABLE" build "$project/source/game" -target:wasi_wasm32 -collection:ps="$PS_RECOMP_ROOT" -use-separate-modules \
 -o:size -source-code-locations:filename -target-features:simd128,atomics,bulk-memory \
 -extra-linker-flags:'--export-table --growable-table --import-memory --export-memory --max-memory=4294967296 --export=__wasm_init_tls --export=__tls_size --export=__tls_align --export=__stack_pointer' \
 -out:"$build_tmp/play-unshared.wasm"

"$WASM_OPT" "$build_tmp/play-unshared.wasm" --asyncify --pass-arg='asyncify-imports@system:SDL2.SDL_RenderPresent,wasi_snapshot_preview1.poll_oneoff' -o "$project/docs/readable/play-compat.wasm"
python3 "$project/scripts/compress-runtime.py"
