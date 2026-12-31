// 獨立網址版：沒網路也能開。頁面先問網路有沒有新版，問不到才用手機裡那份；其他小檔檔名帶內容代號，存過就不再下載。
// 遊戲的大檔（.gz）由頁面自己存，才看得到進度。
const Box = 'page';
const FILES = ["./","manifest.json","icon.png","Build/Web.framework.34a7645f39.js","Build/Web.loader.1032d03de0.js"];
// 頁面一改這行就跟著變，手機才會知道要換掉存著的頁面。
const PAGE = '3f943f5fa6';
self.addEventListener('install', e => e.waitUntil(caches.open(Box).then(box => box.addAll(FILES.map(url => new Request(url, { cache: 'no-cache' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const box = await caches.open(Box), now = new Set(FILES.map(url => new URL(url, self.registration.scope).href));
  for (const asked of await box.keys()) if (!now.has(asked.url)) await box.delete(asked);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.endsWith('.gz')) return;
  if (e.request.mode === 'navigate') {
    const fresh = fetch(e.request, { cache: 'no-cache' });
    const late = new Promise((_, no) => setTimeout(no, 5000));
    e.respondWith(Promise.race([fresh, late]).then(answer => answer.ok ? answer : Promise.reject())
      .catch(async () => await (await caches.open(Box)).match('./') || fresh));
  } else e.respondWith(caches.open(Box).then(box => box.match(e.request)).then(old => old || fetch(e.request)));
});
