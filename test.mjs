import {execFileSync} from 'node:child_process';
import {mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';

const temp=mkdtempSync(join(tmpdir(),'vanadium-'));
try{
 const file=join(temp,'worker.mjs');
 execFileSync(process.execPath,['pack.mjs',file],{env:{...process.env,PREVIEW:'0'}});
 const worker=(await import(file)).default;
 const request=(path,options)=>worker.fetch(new Request(new URL(path,'https://vanadiumdev.pages.dev/'),options));
 for(const path of ['/','/terms.html','/privacy.html','/robots.txt','/llms.txt','/sitemap.xml','/styles.css','/main.js']){
   const r=request(path);
   assert.equal(r.status,200);
   const body=await r.text();
   assert.equal(body,readFileSync(path==='/'?'index.html':path.slice(1),'utf8'));
   if(!path.endsWith('html')&&path!=='/')continue;
   const schema=body.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
   if(path==='/')assert.equal(JSON.parse(schema[1])['@graph'][1].name,'Vanadium Dev');
   assert.ok(body.includes('VanDev-Releases/releases/latest/download/Vanadium-Setup.exe'));
   for(const [,href] of body.matchAll(/(?:href|src)="([^"]+)"/g)){
     if(href.startsWith('https://discord.gg'))assert.equal(href,'https://discord.gg/gA8YNVHfz');
     if(href.startsWith('https://'))continue;
     const dest=request(href);
     assert.equal(dest.status,200,href);
     if(href.includes('#'))assert.ok((await dest.text()).includes('id="'+href.split('#')[1]+'"'),href);
   }
 }
 for(const path of ['/unknown','/assets/neon-house.webp','/assets/valley.webp']) assert.equal(request(path).status,404);
 assert.equal(request('/layout').status,404);
 assert.equal(request('/index.html').status,301);
 assert.equal(request('/',{method:'HEAD'}).body,null);
 assert.equal(request('/',{headers:{'if-none-match':request('/').headers.get('etag')}}).status,304);
 console.log('Website package and links OK.');
}finally{rmSync(temp,{recursive:true,force:true});}

import {runInNewContext} from 'node:vm';
const scenes=runInNewContext(readFileSync('scenes.js','utf8')+';({makeScene,partVSL})');
for(const [name,n] of Object.entries({citadel:158,city:300,obby:88})){
  const parts=scenes.makeScene(name);
  assert.equal(parts.length,n);
  assert.equal(new Set(parts.map(p=>p.name)).size,n);
  for(let i=0;i<n;i+=25) {
    const program=parts.slice(i,i+25).map(scenes.partVSL).join('\n');
    assert(Buffer.byteLength(program)<=65536);
    assert.equal(program.match(/^mk\.prt\(\):/gm).length,Math.min(n-i,25));
    assert(!/undefined|NaN/.test(program));
  }
}
const html=readFileSync('index.html','utf8');
assert.equal(html.match(/data-view=/g).length,4);
assert(html.includes('assets/studs.webp') && html.includes('viewer.js'));
assert(!/neon-house|valley\.webp|platform\.vsl/.test(html));
assert.equal((html.split('<main')[1].split('</main>')[0].match(/Blender/g)||[]).length,1);
assert(html.includes('automatically uses Blender for 3D models.'));
assert(!html.includes('VanDev-Blender-Addon'));
console.log('New geometry, screenshots and VSL examples OK.');
