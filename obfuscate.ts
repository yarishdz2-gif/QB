/**
 * QyrexObf 1.6.7 — browser-safe Luau packer
 * Payload alphabet is ASCII (Luau string.sub is byte-based).
 * Transform: add → rotL → add → rotL → sub. No XOR. No Base64.
 */

export const VERSION = "1.6.7";
export const HEADER =
  "-- This file was protected using Qyrex Obfuscator v1.6.7[https://qyrex.hopto.org/]";

export const ALPHA =
  "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz" +
  "!#$%&/()=?@_:;+*~[]{}";

const BASE = ALPHA.length;
const WORD = 2;
const ID_POOL = "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ";

export type ObfuscateStats = {
  inputBytes: number;
  outputBytes: number;
  chunks: number;
  mode: string;
};

export type ObfuscateResult = {
  code: string;
  stats: ObfuscateStats;
};

function randBytes(n: number): Uint8Array {
  const buf = new Uint8Array(n);
  crypto.getRandomValues(buf);
  return buf;
}

function ri(n: number): number {
  return randBytes(1)[0]! % n;
}

function rid(len?: number): string {
  const n = len ?? 5 + ri(3);
  const b = randBytes(n);
  let s = "_";
  for (let i = 0; i < n; i++) s += ID_POOL[b[i]! % ID_POOL.length];
  return s;
}

function encByte(b: number): string {
  let n = b & 255;
  let w = "";
  for (let i = 0; i < WORD; i++) {
    w = ALPHA[n % BASE] + w;
    n = (n / BASE) | 0;
  }
  return w;
}

function encBuf(data: Uint8Array): string {
  let o = "";
  for (let i = 0; i < data.length; i++) o += encByte(data[i]!);
  return o;
}

function scramble(data: Uint8Array, key: Uint8Array): Uint8Array {
  const out = new Uint8Array(data.length);
  const kl = key.length;
  for (let i = 0; i < data.length; i++) {
    let b = data[i]!;
    const k = key[i % kl]!;
    const p = (i * 131 + 17) & 255;
    b = (b + k) & 255;
    const rot = (k % 7) + 1;
    b = ((b << rot) | (b >>> (8 - rot))) & 255;
    b = (b + p) & 255;
    const rot2 = (p % 5) + 1;
    b = ((b << rot2) | (b >>> (8 - rot2))) & 255;
    b = (b - ((k + p * 3) & 255) + 256) & 255;
    out[i] = b;
  }
  return out;
}

function unscramble(data: Uint8Array, key: Uint8Array): Uint8Array {
  const out = new Uint8Array(data.length);
  const kl = key.length;
  for (let i = 0; i < data.length; i++) {
    let b = data[i]!;
    const k = key[i % kl]!;
    const p = (i * 131 + 17) & 255;
    const rot = (k % 7) + 1;
    const rot2 = (p % 5) + 1;
    b = (b + ((k + p * 3) & 255)) & 255;
    b = ((b >>> rot2) | (b << (8 - rot2))) & 255;
    b = (b - p + 256) & 255;
    b = ((b >>> rot) | (b << (8 - rot))) & 255;
    b = (b - k + 256) & 255;
    out[i] = b;
  }
  return out;
}

function checksum(buf: Uint8Array): number {
  let h = 0x9e3779b1 >>> 0;
  for (let i = 0; i < buf.length; i++) {
    h = (h + buf[i]! * (i + 31) + ((h % 89) * 17) + 13) >>> 0;
  }
  return h >>> 0;
}

function decBuf(sym: string): Uint8Array {
  const map = new Map<string, number>();
  for (let i = 0; i < ALPHA.length; i++) map.set(ALPHA[i]!, i);
  const out = new Uint8Array((sym.length / WORD) | 0);
  let j = 0;
  for (let pos = 0; pos + WORD <= sym.length; pos += WORD) {
    let n = 0;
    for (let i = 0; i < WORD; i++) n = n * BASE + (map.get(sym[pos + i]!) ?? 0);
    out[j++] = n & 255;
  }
  return out.subarray(0, j);
}

function chunks(sym: string): string[] {
  const parts: string[] = [];
  let i = 0;
  while (i < sym.length) {
    let n = 16 + ri(32);
    n -= n % WORD;
    if (n < WORD) n = WORD;
    const take = Math.min(sym.length - i, n);
    const aligned = take - (take % WORD) || take;
    parts.push(sym.slice(i, i + aligned));
    i += aligned;
  }
  return parts;
}

function noise(n: number): string {
  const b = randBytes(n);
  let s = "";
  for (let i = 0; i < n; i++) s += ALPHA[b[i]! % BASE];
  return s;
}

function utf8Encode(s: string): Uint8Array {
  return new TextEncoder().encode(s);
}

function bytesEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

function build(sym: string, key: Uint8Array, sum: number, len: number): string {
  const A = rid(),
    B = rid(),
    C = rid(),
    D = rid(),
    E = rid(),
    F = rid(),
    G = rid(),
    H = rid(),
    I = rid(),
    J = rid(),
    K = rid(),
    L = rid(),
    M = rid(),
    N = rid();

  const parts = chunks(sym);
  const vLit = parts
    .map((p, i) => `"${p}"${i < parts.length - 1 ? (ri(2) ? ";" : ",") : ""}`)
    .join("");
  const keySym = encBuf(key);
  const j1 = noise(24 + ri(16));
  const j2 = noise(24 + ri(16));
  const decoy = noise(48 + ri(24));

  const lines = [
    `return(function(...)`,
    `local ${A}={${vLit}}`,
    `local ${B}="${j1}"`,
    `local ${C}="${j2}"`,
    `local ${D}="${ALPHA}"`,
    `local ${E}={}`,
    `for ${F}=1,#${D} do ${E}[string.sub(${D},${F},${F})]=${F}-1 end`,
    `local ${G}="${keySym}"`,
    `local ${H}=${sum}`,
    `local ${I}=table.concat(${A})`,
    `local function ${J}(z) local o,pos={},1 while pos<=#z do local n=0 for i=0,1 do local ch=string.sub(z,pos+i,pos+i) n=n*${BASE}+(${E}[ch] or 0) end o[#o+1]=string.char(n%256) pos=pos+2 end return table.concat(o) end`,
    `local function ${K}(data,key) local o,kl={},#key for i=1,#data do local b=string.byte(data,i) local k=string.byte(key,((i-1)%kl)+1) local p=((i-1)*131+17)%256 local rot=(k%7)+1 local rot2=(p%5)+1 b=(b+((k+p*3)%256))%256 local hi=math.floor(b/(2^rot2)) local lo=b%(2^rot2) b=(lo*(2^(8-rot2))+hi)%256 b=(b-p+256)%256 hi=math.floor(b/(2^rot)) lo=b%(2^rot) b=(lo*(2^(8-rot))+hi)%256 b=(b-k+256)%256 o[i]=string.char(b) end return table.concat(o) end`,
    `local function ${L}() return "${decoy}" end`,
    `if ((42*4)%2)~=0 then return ${L}() end`,
    `local ${M}=${J}(${I})`,
    `local ${N}=${J}(${G})`,
    `do local h=2654435761 for i=1,#${M} do local b=string.byte(${M},i) h=(h+b*(i+30)+((h%89)*17)+13)%4294967296 end if h~=${H} or #${M}~=${len} then return end end`,
    `local _p=${K}(${M},${N})`,
    `if #_p~=${len} then return end`,
    `local fn=(loadstring or load)(_p)`,
    `if type(fn)~="function" then return end`,
    `return fn(...)`,
    `end)(...)`,
  ];

  return HEADER + "\n" + lines.join(" ");
}

export function obfuscate(source: string): ObfuscateResult {
  const src = String(source ?? "");
  if (!src.trim()) throw new Error("El source está vacío.");
  if (utf8Encode(src).length > 400_000) throw new Error("El source es demasiado grande.");

  const raw = utf8Encode(src);
  const key = randBytes(32 + ri(8));
  const scrambled = scramble(raw, key);
  const sum = checksum(scrambled);
  const sym = encBuf(scrambled);
  const back = unscramble(decBuf(sym), key);
  if (!bytesEqual(back, raw)) throw new Error("Fallo interno de roundtrip.");

  const code = build(sym, key, sum, scrambled.length);
  return {
    code,
    stats: {
      inputBytes: raw.length,
      outputBytes: utf8Encode(code).length,
      chunks: Math.ceil(sym.length / 24),
      mode: `QyrexObf ${VERSION}`,
    },
  };
}
