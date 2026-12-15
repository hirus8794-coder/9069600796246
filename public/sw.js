const CACHE_NAME = 'sl-tiktok-online-only-v5';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request, { cache: 'no-store' }).catch(
        () =>
          new Response(
            `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>SL TIKTOK · Online Only</title>
  <style>
    body{margin:0;min-height:100vh;background:#000;color:#fff;font-family:system-ui,-apple-system,sans-serif;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center}
    .card{max-width:340px;width:100%;background:#121216;border:1px solid rgba(254,44,85,.35);border-radius:24px;padding:24px}
    h1{font-size:20px;margin:0 0 8px}
    p{font-size:13px;color:#a1a1aa;line-height:1.5;margin:0 0 18px}
    button{width:100%;padding:12px 16px;border:0;border-radius:12px;background:#fe2c55;color:#fff;font-weight:700;font-size:14px;cursor:pointer}
  </style>
</head>
<body>
  <div class="card">
    <h1>No Internet Connection</h1>
    <p>SL TIKTOK works online only. Please turn on Mobile Data or Wi-Fi.<br/><br/>මෙම App එක ක්‍රියා කරන්නේ Online පමණි. කරුණාකර Data හෝ Wi-Fi On කරන්න.</p>
    <button onclick="location.reload()">Retry / නැවත උත්සාහ කරන්න</button>
  </div>
  <script>window.addEventListener('online',function(){location.reload();});</script>
</body>
</html>`,
            {
              status: 503,
              headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
            }
          )
      )
    );
    return;
  }
});
