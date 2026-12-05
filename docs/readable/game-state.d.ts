export interface PartyState { version: 1; frame: number; dialogue: {text:string;language:'ja'|'zh-Hans'} | null; hero: { name: string; hp: number; maxHp: number; mp: number; maxMp: number } }
export type GameKey = 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight' | 'ShiftLeft' | 'KeyE' | 'Enter' | 'Space' | 'Tab' | 'Backspace' | 'KeyQ' | 'KeyR' | 'WheelUp' | 'WheelDown';
export interface SaiyuukiAPI { getState(): PartyState | null; press(key: GameKey): boolean }
declare global { interface Window { saiyuuki?: Readonly<SaiyuukiAPI> } }
export function readPartyState(buffer: ArrayBuffer | SharedArrayBuffer, ramPointer: number, ramSize: number, frame: number): PartyState | null;

export function readDialogue(buffer: ArrayBuffer | SharedArrayBuffer, ramPointer?: number, ramSize?: number): {text:string;language:'ja'|'zh-Hans'} | null;

export function setDialogueDecoder(decoder: Record<string,string> | null): void;
