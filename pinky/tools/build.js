// Concatenate src/*.js into dist/game.js inside one IIFE.
const fs=require('fs'),path=require('path');
const dir=path.join(__dirname,'..','src');
const files=fs.readdirSync(dir).filter(f=>f.endsWith('.js')).sort();
let out='/*! Pinky Promise — game.js (single-file build). See source.txt */\n(function(){\n"use strict";\n';
const seen={};let dup=0;
for(const f of files){
  const src=fs.readFileSync(path.join(dir,f),'utf8');
  for(const m of src.matchAll(/^(?:var|function)\s+([A-Za-z_$][\w$]*)/gm)){
    // also catch "var a = 1, b = 2" first name only
    const n=m[1]; if(seen[n]&&seen[n]!==f){console.log('DUPLICATE top-level',n,'in',seen[n],'and',f);dup++;} else seen[n]=f;
  }
  out+='\n// ===== '+f+' =====\n'+src+'\n';
}
out+='\n})();\n';
fs.writeFileSync(path.join(__dirname,'..','dist','game.js'),out);
try{new Function(out);}catch(e){console.log('SYNTAX ERROR',e.message);process.exit(1);}
console.log('built',files.length,'files',out.length,'bytes',dup?('('+dup+' duplicates)'):'');
