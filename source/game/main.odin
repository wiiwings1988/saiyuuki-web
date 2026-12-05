package main

import "core:fmt"
import "core:os"
import psx "ps:psx"
import cpu "ps:psx/cpu"
import "rec"

// The translated functions carry the original PlayStation addresses as IDs.
// Register only the functions covered by the WebAssembly validation route.
compiled_entries :: proc() -> []cpu.Func_Entry {
    entries := make([dynamic]cpu.Func_Entry, 0, len(rec.EXE_FUNCS))
    for entry in rec.EXE_FUNCS {
        interpret := false
        for address in thread_boundaries {
            if entry.addr == address {
                interpret = true
                break
            }
        }
        if !interpret { append(&entries, entry) }
    }
    return entries[:]
}

main :: proc() {
    if len(os.args) != 2 {
        fmt.eprintln("Supply the verified PS1 disc image.")
        os.exit(2)
    }
    entries := compiled_entries()
    fmt.eprintfln("source build: %d compiled main-program functions, 2 original overlay files", len(entries))
    if !psx.run({disc = os.args[1], title = "Saiyuuki / Two Boundary Mountain", funcs = entries, overlays = rec.register_overlays}) {
        os.exit(1)
    }
}
