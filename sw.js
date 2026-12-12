// FM問診：オフライン用の仕組み（サービスワーカー）
// ネットにつながっていれば最新版を取りに行き、つながっていないときだけiPadに覚えた版を使います。
// 回答データはここでは一切扱いません（画面のファイルだけを覚えます）。
// ページを直したら、下の番号を v2, v3… と変えてください。
// 同じアドレス（ritz2666jp.github.io）にRA問診もあるので、消すのは「fm-intake-」で始まる古い版だけにする。
const CACHE = 'fm-intake-v3';
const FILES = ['./', './index.html', './manifest.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c =>
    c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k.startsWith('fm-intake-') && k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
  );
});
