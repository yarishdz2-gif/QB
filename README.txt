Qyrex Obfuscator v1.6.7
https://qyrex.hopto.org/

Archivos:
- QyrexObf_Generator.lua  Generador standalone (Luau / Lua 5.1)
- obfuscate.ts            Motor del packer (web / Node)
- lua-generator.ts        El generador como string TS
- sample_obfuscated.lua   Ejemplo ofuscado de print("hola")

Uso del generador Lua:
  local Q = loadstring(readfile("QyrexObf_Generator.lua"))()
  print(Q.obfuscate([[print("hola")]]))

El output empieza con:
  -- This file was protected using Qyrex Obfuscator v1.6.7[https://qyrex.hopto.org/]

Sin XOR. Sin Base64. Payload: 0-9A-Za-z!#$%&/()=?@_:;+*~[]{}
