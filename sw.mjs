import { readdirSync, writeFileSync, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
const files = readdirSync('docs', { recursive: true, withFileTypes: true })
  .filter((x) => x.isFile() && x.name !== '.nojekyll' && x.name !== 'sw.js')
  .map((x) => './' + (x.parentPath + '/' + x.name).replaceAll('\\', '/').replace(/^docs\//, ''))
const version = createHash('sha256')
for (const file of files) version.update(readFileSync('docs/' + file))
writeFileSync(
  'docs/sw.js',
  `
const NAME='jonaki-v2-'+${JSON.stringify(version.digest('hex').slice(0, 12))}
const files=${JSON.stringify(files)}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(NAME)
 const queue=files.slice()
 await Promise.all(Array.from({length:5},async()=>{
 while(queue.length){const url=queue.shift();await cache.add(new Request(url,{cache:'reload'}))}
 }))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const id of await caches.keys())if(id.startsWith('jonaki-')&&id!==NAME)await caches.delete(id)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||!event.request.url.startsWith(self.registration.scope))return
 event.respondWith((async()=>{
 const cache=await caches.open(NAME)
 const item=await cache.match(event.request.mode==='navigate'?'./index.html':event.request.url,{ignoreSearch:true,ignoreVary:true})
 return item||fetch(event.request)
 })())
})
`,
)
