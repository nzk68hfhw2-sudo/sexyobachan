// 依頼文（プロンプト）の「9. かるたの中身」から、札の文章を一字一句そのまま取り出して src/01_cards.js を作る
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(process.argv[2],'utf8');
const rows=[];
for(const line of src.split(/\r?\n/)){
  const m=line.match(/^([\u3041-\u3096])：(.+?)\u3000〔(.+)〕$/);
  if(m) rows.push([m[1],m[2],m[3]]);
}
if(rows.length!==44) throw new Error('札が44枚ではありません: '+rows.length);
let out='/* ============================================================\n   かるたの中身（44枚）。文章は依頼どおり一字一句そのまま。\n   「／」は改行する位置（画面には表示しません）。\n   ============================================================ */\nvar CARDS = [\n';
out+=rows.map(r=>'  ['+JSON.stringify(r[0])+', '+JSON.stringify(r[1])+']').join(',\n')+'\n];\n';
fs.writeFileSync(path.join(__dirname,'..','src','01_cards.js'),out);
console.log('cards',rows.length);
