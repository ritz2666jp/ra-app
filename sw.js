// オフライン用の仕組み（サービスワーカー）
// 方針：ネットにつながっていれば、まず最新版を取りに行く（ネット優先）。
//       つながっていないときだけ、iPadに覚えておいた版を使う。
// ページを直したら、下の番号を v8, v9… と変えてください。
// 同じアドレス（ritz2666jp.github.io）にFM問診もあるので、消すのは「ra-intake-」で始まる古い版だけにする。
const CACHE = 'ra-intake-v7';
const FILES = ['./', './index.html', './manifest.json'];

self.addEventListener('install', e => {
  // cache:'reload' … ブラウザの一時保存ではなく、必ずGitHubから取り直して覚える
  e.waitUntil(caches.open(CACHE).then(c =>
    c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k.startsWith('ra-intake-') && k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req, { cache: 'no-cache' })          // ネット優先（変わっていなければ通信は小さく済む）
      .then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));   // 最新版を覚え直す
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true })   // オフラインのときは覚えた版
        .then(r => r || caches.match('./index.html')))
  );
});
