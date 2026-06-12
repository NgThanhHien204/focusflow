const CACHE_NAME = "focusflow-v1";
const ASSETS = [
  "/focusflow/",
  "/focusflow/index.html",
  "/focusflow/css/style.css",
  "/focusflow/js/app.js",
  "/focusflow/manifest.json",
];

// Cài đặt: tải về và lưu cache
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log("📦 Đã cache các file cần thiết");
      return cache.addAll(ASSETS);
    }),
  );
});

// Kích hoạt: dọn cache cũ nếu có
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key)),
      );
    }),
  );
});

// Fetch: trả về từ cache nếu có, nếu không thì lấy từ mạng
self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      return cachedResponse || fetch(event.request);
    }),
  );
});
