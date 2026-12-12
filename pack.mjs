import {readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join, extname} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const types = {'.html':'text/html', '.txt':'text/plain', '.xml':'application/xml', '.css':'text/css', '.js':'application/javascript', '.jpg':'image/jpeg', '.webp':'image/webp', '.png':'image/png', '.woff2':'font/woff2'};
const files = ['index.html','privacy.html','terms.html','styles.css','main.js','scenes.js','viewer.js','robots.txt','sitemap.xml','llms.txt', ...readdirSync(join(root,'assets')).map(name => 'assets/' + name)];
const entries = {};
for (const file of files) {
  const bytes = readFileSync(join(root,file));
  const mime = types[extname(file)];
  if(!mime) throw new Error('Missing MIME type for ' + file);
  const etag = '"' + createHash('sha256').update(bytes).digest('hex').slice(0,24) + '"';
  entries['/'+file] = [mime + (/^(text|application)/.test(mime)?'; charset=utf-8':''), etag, bytes.toString(/^(text|application)/.test(mime)?'utf8':'base64')];
}
if (process.env.PREVIEW === '1') {
  const template = '<!doctype html><meta name="robots" content="noindex"><style>body{margin:0;display:flex;background:#303030;gap:8px}iframe{border:0;flex:none}</style><iframe width="390" height="844" src="/"></iframe><iframe width="1440" height="1350" style="zoom:.55" src="/"></iframe>';
  entries['/layout']=['text/html','"preview"',template];
}
function serve(request) {
  const url = new URL(request.url);
  if (!['HEAD','GET'].includes(request.method)) return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}});
  if (url.pathname === '/index.html') return Response.redirect(new URL('/'+url.search,url),301);
  if(url.pathname === '/layout' && url.hostname === 'vanadiumdev.pages.dev') return new Response(null,{status:404});
  const file = pages[url.pathname === '/' ? '/index.html' : url.pathname];
  if (!file) return new Response('Page not found. Return to Vanadium Dev at https://vanadiumdev.pages.dev/', {status:404,headers:{'Content-Type':'text/plain; charset=utf-8'}});
  const [mime, etag, data] = file;
  const headers = new Headers({
    'Content-Type':mime,
    'Cache-Control': url.pathname.startsWith('/assets/') ? 'public, max-age=86400' : 'public, max-age=0, must-revalidate',
    'ETag':etag,
    'Referrer-Policy':'strict-origin-when-cross-origin',
    'X-Content-Type-Options':'nosniff',
    'Content-Security-Policy':"default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'self'; form-action 'none'",
    'Permissions-Policy':'camera=(), microphone=(), geolocation=()'
  });
  if(url.pathname === '/layout') headers.set('Content-Security-Policy',"default-src 'self';style-src 'unsafe-inline'");
  if (url.hostname !== 'vanadiumdev.pages.dev') headers.set('X-Robots-Tag','noindex');
  if (request.headers.get('if-none-match') === etag) return new Response(null,{status:304,headers});
  return new Response(request.method === 'HEAD' ? null : mime.startsWith('text/') || mime.startsWith('application/') ? data : Uint8Array.from(atob(data), c => c.charCodeAt(0)),{headers});
}
writeFileSync(process.argv[2] || '_worker.js','const pages='+JSON.stringify(entries)+';\nexport default {fetch:'+serve.toString()+'};\n');
