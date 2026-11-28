// Copies the student engine, the checker, the MEC-100 data and the question kit from ../engine into src/engine.
// The engine is used as-is: never edit the copies, edit engine/ and re-run `npm run sync-engine`.
// (Copied, not imported, so an EAS cloud build that uploads only app/ still has them.)
const fs = require('fs'), path = require('path');
const E = path.join(__dirname, '..', '..', 'engine'), OUT = path.join(__dirname, '..', 'src', 'engine');
fs.mkdirSync(OUT, { recursive: true });
const head = f => `// COPIED from engine/${f} by scripts/sync-engine.js. Do not edit here.\n`;
for (const f of ['src/engine.js', 'src/swap.js', 'public/kit/check.js'])
  fs.writeFileSync(path.join(OUT, path.basename(f)), head(f) + fs.readFileSync(path.join(E, f), 'utf8'));
for (const c of ['mec100', 'ith100']) {   // both course banks
  fs.mkdirSync(path.join(OUT, c), { recursive: true });
  for (const f of ['course', 'items', 'mistakes']) fs.copyFileSync(path.join(E, 'public/data', c, f + '.json'), path.join(OUT, c, f + '.json'));
}
for (const f of ['course', 'items', 'mistakes']) fs.rmSync(path.join(OUT, f + '.json'), { force: true }); // old single-course layout
// Poppins inlined so questions keep the brand font offline (venue wifi).
const font = w => fs.readFileSync(path.join(__dirname, '..', 'node_modules/@expo-google-fonts/poppins', w, 'Poppins_' + w + '.ttf')).toString('base64');
const FONTS = [['400Regular', 400], ['500Medium', 500], ['600SemiBold', 600]].map(([w, n]) => `@font-face{font-family:Poppins;font-weight:${n};src:url(data:font/ttf;base64,${font(w)}) format('truetype')}`).join('');
// The WebView page the questions render in: kit tokens + css + renderer + checker, inlined.
const kit = f => fs.readFileSync(path.join(E, 'public/kit', f), 'utf8');
const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<style>${FONTS}${kit('hiveq-tokens.css')}\n${kit('hiveq.css')}\nhtml,body{margin:0;background:transparent}body{padding:4px 16px 24px;font-family:Poppins,system-ui,sans-serif}</style></head>
<body><div id="q"></div><script>${kit('check.js')}</script><script>${kit('hiveq.js')}</script>
<script>
var api=null;function post(m){var s=JSON.stringify(m);if(window.ReactNativeWebView)window.ReactNativeWebView.postMessage(s);else parent.postMessage(s,'*');}
window.LU={
 render:function(item,mistakes,dark){document.documentElement.setAttribute('data-theme',dark?'dark':'light');var el=document.getElementById('q');el.innerHTML='';window.scrollTo(0,0);
  api=HiveQ.render(el,item,{mistakes:mistakes,onChange:function(r){post({t:'ready',v:!!r})}});},
 resp:function(){post({t:'resp',r:api?api.response():null})},
 reveal:function(res,key,solution){try{api.reveal(res,{key:key,solution:solution})}catch(e){}}
};
window.addEventListener('message',function(e){try{var m=typeof e.data==='string'?JSON.parse(e.data):e.data;if(m&&m.fn)LU[m.fn].apply(null,m.args||[])}catch(x){}});
post({t:'boot'});
</script></body></html>`;
fs.writeFileSync(path.join(OUT, 'kitHtml.js'), head('public/kit/*') + 'export default ' + JSON.stringify(html) + ';\n');
console.log('synced into', OUT);
