const NAME='iam-kids-v24-'+self.registration.scope;
const CORE=['./','index.html','app.css','combined.css','media.css','room.js','edition.css','room/car.webp','room/cube.webp','room/garage.webp','room/ball.webp','app.js','demo-player.js','library.html','preview.js','games.js','scriptbook.js','guide.js','purpose.js','observations.js','coach.js','journey.js','library-data.js','icon.svg','icon-192.png','icon-512.png','manifest.webmanifest','fonts/nunito-cyrillic-wght-normal.woff2','fonts/nunito-latin-wght-normal.woff2','photos/home.webp'];
self.addEventListener('install',event=>event.waitUntil(caches.open(NAME).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope)||req.headers.has('range')||/\.(zip|mp4|pdf)$/i.test(url.pathname))return;
 event.respondWith((async()=>{
  const cache=await caches.open(NAME);
  const media=/\.(gif|woff2|webp|svg|png)$/i.test(url.pathname);
  const key=media?req:url.origin+url.pathname;
  if(media){const saved=await cache.match(key);if(saved)return saved}
  try{
   const res=await fetch(req);
   if(res.ok)try{await cache.put(key,res.clone())}catch{}
   return res
  }catch{
   return (await cache.match(key))||(req.mode==='navigate'&&await cache.match('index.html'))||Response.error()
  }
 })())
})
