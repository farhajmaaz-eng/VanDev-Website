import {execFileSync} from 'node:child_process';
import {mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';

const temp=mkdtempSync(join(tmpdir(),'vanadium-'));
try{
 const file=join(temp,'worker.mjs');
 execFileSync(process.execPath,['pack.mjs',file]);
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
 assert.equal(request('/unknown').status,404);
 assert.equal(request('/layout').status,404);
 assert.equal(request('/index.html').status,301);
 assert.equal(request('/',{method:'HEAD'}).body,null);
 assert.equal(request('/',{headers:{'if-none-match':request('/').headers.get('etag')}}).status,304);
 console.log('Website package and links OK.');
}finally{rmSync(temp,{recursive:true,force:true});}
