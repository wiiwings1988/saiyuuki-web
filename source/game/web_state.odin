package main

import cpu "ps:psx/cpu"
import core "ps:core"
import "base:runtime"

// Read-only bridge. Read at a frame boundary in the worker; this is PS1 RAM,
// not yet a claim that particular offsets represent verified gameplay fields.
@(export)
saiyuuki_ram_ptr :: proc "c" () -> u32 {
    return u32(uintptr(&cpu.ram[0]))
}

@(export)
saiyuuki_ram_size :: proc "c" () -> u32 {
    return u32(cpu.RAM_SIZE)
}

@(export)
saiyuuki_present_count :: proc "c" () -> u32 {
    return u32(cpu.presents)
}

// Bounded controller input, identical to the runtime's existing tap path.
@(export)
saiyuuki_press :: proc "c" (mask: u32, frames: u32) {
    if mask > 65535 || frames == 0 || frames > 300 { return }
    context = runtime.default_context()
    core.input_tap(0, transmute(core.Buttons)u16(mask), cpu.presents + u64(frames))
}
