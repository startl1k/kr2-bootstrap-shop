const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const pages=['index.html','catalog.html','product.html','order.html'];
for(const f of pages){
 const h=fs.readFileSync(path.join(root,f),'utf8');
 for(const token of ['bootstrap@5.3.3','css/custom.css','skip-link','#main-content'])assert.ok(h.includes(token),f+' '+token);
 assert.ok(!h.includes('onerror='));
 assert.match(h,/<h1\b/);
 const srcs=[...h.matchAll(/<(?:img|source)\b[^>]*src(?:set)?="([^"]+)"/g)].flatMap(m=>m[1].split(',').map(x=>x.trim().split(' ')[0])).filter(Boolean);
 for(const src of srcs)if(!src.startsWith('http')&&!src.startsWith('#'))assert.ok(fs.existsSync(path.resolve(root,src)),src);
}
for(const f of pages)assert.ok(fs.readFileSync(path.join(root,f),'utf8').includes(`href="${f}"`));
assert.ok(fs.readFileSync(path.join(root,'js/main.js'),'utf8').includes('textContent'));
assert.ok(!fs.readFileSync(path.join(root,'js/main.js'),'utf8').includes('innerHTML'));
console.log('PASS 4 Bootstrap pages, CDN references, links, resources, safe text output');
