// src/*.js を番号順につなげて、site/game.js（1ファイル）を作る
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', 'src');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort();
let out = '/*! Gravityあるあるかるた — game.js（このファイル1つでゲーム全体です）\n' +
  '    調整したいときは、すぐ下の「設定欄」だけを書き換えてください。 */\n' +
  '(function(){\n"use strict";\n';
for (const f of files) out += '\n' + fs.readFileSync(path.join(dir, f), 'utf8').replace(/\s+$/, '') + '\n';
out += '\n})();\n';
fs.writeFileSync(path.join(__dirname, '..', 'site', 'game.js'), out);
console.log('built', files.length, 'files,', Buffer.byteLength(out), 'bytes');
