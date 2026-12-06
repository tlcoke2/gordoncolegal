/** Run after every Next.js static export: node harden-static.mjs ./out */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const root = path.resolve(process.argv[2] || '.');
if (!fs.existsSync(path.join(root,'index.html')) || !fs.existsSync(path.join(root,'_next'))) throw new Error('Expected a Next.js export directory containing index.html and _next.');
function walk(dir) { return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e => e.name.startsWith('.') ? [] : e.isDirectory() ? walk(path.join(dir,e.name)) : e.name.endsWith('.html') ? [path.join(dir,e.name)] : []); }
let count=0;
for(const file of walk(root)) {
 let html=fs.readFileSync(file,'utf8');
 // Replace only this tool's managed block; fail rather than silently stack policies.
 html=html.replace(/<!-- GCL SECURITY START -->[\s\S]*?<!-- GCL SECURITY END -->/g,'');
 if(/<meta\b[^>]*http-equiv\s*=\s*["']Content-Security-Policy["']/i.test(html)) throw new Error(`Unmanaged CSP in ${file}; review before changing.`);
 const hashes=new Set();
 for(const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
  if(!/\bsrc\s*=/i.test(match[1]) && match[2]) hashes.add(`'sha256-${crypto.createHash('sha256').update(match[2]).digest('base64')}'`);
 }
 const policy=[
  "default-src 'self'",
  `script-src 'self' ${[...hashes].sort().join(' ')}`,
  "script-src-attr 'none'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' https: data: blob:",
  "font-src 'self' data:",
  "connect-src 'self' https://portal.gordoncolegal.com",
  "frame-src 'self' https://portal.gordoncolegal.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://portal.gordoncolegal.com",
  'upgrade-insecure-requests'
 ].join('; ');
 if(!html.includes('<head>')) throw new Error(`No head in ${file}`);
 // Place immediately after head, before all resources and scripts.
 const block=`<!-- GCL SECURITY START --><meta http-equiv="Content-Security-Policy" content="${policy}"><meta name="referrer" content="strict-origin-when-cross-origin"><!-- GCL SECURITY END -->`;
 html=html.replace('<head>','<head>'+block);
 fs.writeFileSync(file,html); count++;
}
console.log(`Protected ${count} HTML pages. Meta CSP and referrer policy only; HTTP headers require hosting/CDN configuration.`);
