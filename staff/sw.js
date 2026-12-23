/* 저장해 두는 것은 없어요. 인터넷이 끊겼을 때 안내만 보여 줘요 */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).catch(function () {
    return new Response('<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>인터넷 연결 안내</title><body style="margin:0;padding:80px 24px;font:20px/1.6 sans-serif;text-align:center;word-break:keep-all"><h1 style="font-size:26px">인터넷에 연결되어 있지 않아요</h1><p>와이파이나 데이터를 켜 주세요.<br>켠 뒤에 이 화면을 다시 열어 주세요.</p></body></html>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  }));
});
