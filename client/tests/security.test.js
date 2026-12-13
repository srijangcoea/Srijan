import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'vite';
import { readFile, readdir, mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../',import.meta.url));
const config = JSON.parse(await readFile(join(root,'vercel.json'),'utf8'));
const headers = Object.fromEntries(config.headers.find(rule=>rule.source==='/(.*)').headers.map(h=>[h.key,h.value]));
test('production headers and bundle checks',async () => {
  for (const key of ['Strict-Transport-Security','Content-Security-Policy','X-Frame-Options',
    'X-Content-Type-Options','Referrer-Policy','Permissions-Policy']) assert.ok(headers[key]);
  assert.match(headers['Content-Security-Policy'],/script-src 'self' https:\/\/challenges.cloudflare.com;/);
  for (const route of ['admin','register','registration','api']) {
    const rule = config.headers.find(r=>r.source==='/' + route + '/:path*');
    for (const key of ['Cache-Control','CDN-Cache-Control','Vercel-CDN-Cache-Control','X-Robots-Tag']) {
      assert.match(rule.headers.find(h=>h.key===key).value,/no-store|noindex/);
    }
  }
  const dist = join(root,'dist');
  const paths = await readdir(dist,{recursive:true});
  assert.ok(paths.includes('index.html'));
  const known = Object.entries(process.env).filter(([k,v]) =>
    /^(MONGO_URI|JWT_SECRET|TURNSTILE_SECRET|ADMIN_PASSWORD_HASH|SECURITY_ALERT_URL)$/.test(k) && v.length > 10);
  for (const path of paths) {
    assert.doesNotMatch(path,/\.(map|env|pem|key|sql|xlsx|csv)$/i);
    if (!/\.(js|html|css|json)$/i.test(path)) continue;
    const content = await readFile(join(dist,path),'utf8');
    assert.ok(!/mongodb(?:\+srv)?:\/\/|-----BEGIN .*PRIVATE KEY|service_role|TURNSTILE_SECRET|ADMIN_PASSWORD_HASH|JWT_SECRET|MONGO_URI/.test(content),path);
    for (const [key,value] of known) assert.ok(!content.includes(value),key + ' exposed in ' + path);
  }
});
test('local Chrome client workflow, storage, XLSX and PDF generation',async t => {
  const output = await build({root,configFile:false,envFile:false,logLevel:'error',
    define:{'import.meta.env.VITE_API_URL':JSON.stringify('/api')},
    build:{write:false,assetsInlineLimit:10000000,rollupOptions:{
      input:join(root,'tests/browser-fixture.js'),output:{inlineDynamicImports:true}}}});
  const script = output.output.find(chunk=>chunk.type==='chunk').code;
  // Keep the load event pending until async FileReader and IndexedDB work finishes.
  let release;
  const ready = new Promise(resolve => { release = resolve; });
  const server = createServer((req,res)=>{
    if (req.url === '/wait') return ready.then(() => res.writeHead(204).end());
    if (req.url === '/done') { release(); return res.writeHead(204).end(); }
    if (req.url === '/errors.js') return res.writeHead(200,{'Content-Type':'text/javascript'}).end(
      "window.onerror=(m)=>{document.body.textContent='JS ERROR '+m; navigator.sendBeacon('/done') }");
    if(req.url==='/app.js') return res.writeHead(200,{'Content-Type':'text/javascript'}).end(script);
    res.writeHead(200,{'Content-Type':'text/html',...headers}).end(
      '<img src="/wait"><input name="cf-turnstile-response" value="fixture"><script src="/errors.js"></script><script type="module" src="/app.js"></script>');
  }).listen(0,'127.0.0.1');
  await once(server,'listening');
  const profile = await mkdtemp(join(tmpdir(),'srijan-browser-'));
  t.after(async ()=>{
    server.close();
    await rm(profile,{recursive:true,force:true,maxRetries:5,retryDelay:200});
  });
  const chrome = process.env.TEST_CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
  const {stdout} = await promisify(execFile)(chrome,[
    '--headless','--no-first-run','--disable-background-networking','--disable-sync',
    '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1','--user-data-dir='+profile,
    '--dump-dom','http://127.0.0.1:'+server.address().port
  ],{windowsHide:true, timeout:35000});
  assert.match(stdout,/BROWSER_PASS/);
});
