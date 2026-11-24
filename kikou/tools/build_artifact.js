// Wrap dist/game.js into one self-contained page for a Claude artifact (deliver/kikou_artifact.html).
const fs=require('fs'),path=require('path');
const js=fs.readFileSync(path.join(__dirname,'..','dist','game.js'),'utf8').replace(/<\/script/gi,'<\\/script');
const html=`<title>奇行シミュレーター3D</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Dela+Gothic+One&family=M+PLUS+Rounded+1c:wght@500;800&display=swap">
<style>
/* layout: one full-screen game canvas; the game draws its own HUD on top */
:root{--sky:#9fd3ff;--ink:#1b1b1f;--accent:#ffd23f;color-scheme:light}
html,body{height:100%;margin:0;overflow:hidden}
body{background:var(--sky);color:var(--ink);padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}
</style>
<script>window.KK_TOP_PAD=6;</script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
<script>
${js}
</script>
`;
fs.writeFileSync(path.join(__dirname,'..','deliver','kikou_artifact.html'),html);
console.log('artifact',html.length,'bytes');
