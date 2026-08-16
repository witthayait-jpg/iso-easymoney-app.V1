// Service worker: เก็บ cache หน้าแอปไว้ใช้งานแบบออฟไลน์ (ตัวแอปเท่านั้น
// การส่งผลตรวจสอบยังต้องมีอินเทอร์เน็ตเพื่อบันทึกเข้า Google ชีตแบบเรียลไทม์)
const CACHE_NAME = 'iso-easymoney-v15';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './icon192.png',
  './icon512.png',
  './iconmaskable512.png',
  './appletouchicon.png',
  './favicon32.png',
  './favicon16.png',
  './headerlogo.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  // อย่าดักจับคำขอ POST (ส่งผลตรวจไป Apps Script) — ให้วิ่งผ่าน network ตามปกติเสมอ
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((response) => {
          if (response && response.ok && event.request.url.startsWith(self.location.origin)) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => caches.match('./index.html'));
    })
  );
});
