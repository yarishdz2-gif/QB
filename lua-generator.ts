/** Standalone Luau/Lua 5.1 generator matching the web engine. */
export const LUA_GENERATOR = `-- Qyrex Obfuscator v1.6.7 generator (Luau / Lua 5.1+)
-- Usage:
--   local Q = loadstring(this_file)()
--   print(Q.obfuscate([[print("hola")]]))

local QyrexObf = {}

local ALPHA =
  "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz" ..
  "!#$%&/()=?@_:;+*~[]{}"
local BASE = #ALPHA
local WORD = 2
local POOL = "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ"

local function ri(n)
  return math.random(0, n - 1)
end

local function rid(len)
  len = len or (5 + ri(4))
  local s = "_"
  for _ = 1, len do
    local i = ri(#POOL) + 1
    s = s .. string.sub(POOL, i, i)
  end
  return s
end

local function encByte(b)
  local n = b % 256
  local w = ""
  for _ = 1, WORD do
    local d = n % BASE
    w = string.sub(ALPHA, d + 1, d + 1) .. w
    n = math.floor(n / BASE)
  end
  return w
end

local function encBuf(bytes)
  local o = {}
  for i = 1, #bytes do
    o[i] = encByte(bytes[i])
  end
  return table.concat(o)
end

local function strToBytes(s)
  local t = {}
  for i = 1, #s do
    t[i] = string.byte(s, i)
  end
  return t
end

local function scramble(bytes, key)
  local out = {}
  local kl = #key
  for i = 1, #bytes do
    local b = bytes[i]
    local k = key[((i - 1) % kl) + 1]
    local p = ((i - 1) * 131 + 17) % 256
    b = (b + k) % 256
    local rot = (k % 7) + 1
    b = ((b * (2 ^ rot)) % 256 + math.floor(b / (2 ^ (8 - rot)))) % 256
    b = (b + p) % 256
    local rot2 = (p % 5) + 1
    b = ((b * (2 ^ rot2)) % 256 + math.floor(b / (2 ^ (8 - rot2)))) % 256
    b = (b - ((k + p * 3) % 256) + 256) % 256
    out[i] = b
  end
  return out
end

local function checksum(bytes)
  local h = 2654435761 % 4294967296
  for i = 1, #bytes do
    h = (h + bytes[i] * (i + 30) + ((h % 89) * 17) + 13) % 4294967296
  end
  return h
end

local function noise(n)
  local o = {}
  for i = 1, n do
    local idx = ri(BASE) + 1
    o[i] = string.sub(ALPHA, idx, idx)
  end
  return table.concat(o)
end

local function chunkSym(sym)
  local parts = {}
  local i = 1
  while i <= #sym do
    local n = 16 + ri(32)
    n = n - (n % WORD)
    if n < WORD then n = WORD end
    local take = math.min(#sym - i + 1, n)
    take = take - (take % WORD)
    if take < WORD then take = #sym - i + 1 end
    parts[#parts + 1] = string.sub(sym, i, i + take - 1)
    i = i + take
  end
  return parts
end

function QyrexObf.obfuscate(source)
  assert(type(source) == "string" and source:match("%S"), "empty source")
  math.randomseed((os.clock() * 1e6 + (os.time() % 1e6)) % 2147483647)

  local key = {}
  local klen = 32 + ri(12)
  for i = 1, klen do
    key[i] = ri(256)
  end

  local raw = strToBytes(source)
  local scrambled = scramble(raw, key)
  local sum = checksum(scrambled)
  local sym = encBuf(scrambled)
  local keySym = encBuf(key)
  local parts = chunkSym(sym)

  local vLit = {}
  for i, p in ipairs(parts) do
    local sep = (i < #parts) and ((ri(2) == 0) and ";" or ",") or ""
    vLit[i] = '"' .. p .. '"' .. sep
  end

  local A, B, C, D, E = rid(), rid(), rid(), rid(), rid()
  local F, G, H, I, J = rid(), rid(), rid(), rid(), rid()
  local K, L, M, N = rid(), rid(), rid(), rid()
  local len = #scrambled
  local junk1, junk2 = noise(28 + ri(20)), noise(28 + ri(20))
  local decoy = noise(40 + ri(20))

  local lines = {
    "return(function(...)",
    "local " .. A .. "={" .. table.concat(vLit) .. "}",
    "local " .. B .. "=\"" .. junk1 .. "\"",
    "local " .. C .. "=\"" .. junk2 .. "\"",
    "local " .. D .. "=\"" .. ALPHA .. "\"",
    "local " .. E .. "={}",
    "for " .. F .. "=1,#" .. D .. " do " .. E .. "[string.sub(" .. D .. "," .. F .. "," .. F .. ")]=" .. F .. "-1 end",
    "local " .. G .. "=\"" .. keySym .. "\"",
    "local " .. H .. "=" .. tostring(sum),
    "local " .. I .. "=table.concat(" .. A .. ")",
    "local function " .. J .. "(z) local o,pos={},1 while pos<=#z do local n=0 for i=0,1 do local ch=string.sub(z,pos+i,pos+i) n=n*" .. BASE .. "+(" .. E .. "[ch] or 0) end o[#o+1]=string.char(n%256) pos=pos+2 end return table.concat(o) end",
    "local function " .. K .. "(data,key) local o,kl={},#key for i=1,#data do local b=string.byte(data,i) local k=string.byte(key,((i-1)%kl)+1) local p=((i-1)*131+17)%256 local rot=(k%7)+1 local rot2=(p%5)+1 b=(b+((k+p*3)%256))%256 local hi=math.floor(b/(2^rot2)) local lo=b%(2^rot2) b=(lo*(2^(8-rot2))+hi)%256 b=(b-p+256)%256 hi=math.floor(b/(2^rot)) lo=b%(2^rot) b=(lo*(2^(8-rot))+hi)%256 b=(b-k+256)%256 o[i]=string.char(b) end return table.concat(o) end",
    "local function " .. L .. "() return \"" .. decoy .. "\" end",
    "if ((42*4)%2)~=0 then return " .. L .. "() end",
    "local " .. M .. "=" .. J .. "(" .. I .. ")",
    "local " .. N .. "=" .. J .. "(" .. G .. ")",
    "do local h=2654435761 for i=1,#" .. M .. " do local b=string.byte(" .. M .. ",i) h=(h+b*(i+30)+((h%89)*17)+13)%4294967296 end if h~=" .. H .. " or #" .. M .. "~=" .. len .. " then return end end",
    "local _p=" .. K .. "(" .. M .. "," .. N .. ")",
    "if #_p~=" .. len .. " then return end",
    "local fn=(loadstring or load)(_p)",
    "if type(fn)~=\\"function\\" then return end",
    "return fn(...)",
    "end)(...)",
  }

  local header = "-- This file was protected using Qyrex Obfuscator v1.6.7[https://qyrex.hopto.org/]\\n"
  return header .. table.concat(lines, " ")
end

return QyrexObf
`;
