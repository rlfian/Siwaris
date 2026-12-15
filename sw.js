const CACHE_NAME = "siwaris-cache-v3";
const STATIC_ASSETS = [
  "./",
  "./index.html",
  "./style.css?v=3",
  "./faraidh.js?v=3",
  "./harta.js?v=3",
  "./tanya.js?v=3",
  "./script.js?v=3",
  "./tanya-ui.js?v=3",
  "./manifest.json",
  "./timbangan.png",
  "./timbangan2.png",
  "./assets/timbangan.png",
  "./assets/timbangan2.png",
  "https://fonts.googleapis.com/css2?family=Montserrat:wght@100;200;300;400;500;600;700;800;900&display=swap",
  "https://use.fontawesome.com/releases/v6.4.2/css/all.css",
  "https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js"
];

// Install: Simpan shell app ke cache
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS).catch((err) => {
        console.warn("Sebagian asset gagal di-cache saat install:", err);
      });
    })
  );
  self.skipWaiting();
});

// Activate: Bersihkan cache lama
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch: Network first dengan fallback ke Cache untuk pengalaman offline
self.addEventListener("fetch", (event) => {
  // Hanya tangani GET requests
  if (event.request.method !== "GET") return;

  const requestUrl = new URL(event.request.url);

  // Jika navigasi halaman HTML
  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => caches.match("./index.html") || caches.match("./"))
    );
    return;
  }

  // Untuk assets statis: Cache first, update di background
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        // Ambil update di background jika online
        fetch(event.request)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200) {
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, networkResponse));
            }
          })
          .catch(() => {});
        return cachedResponse;
      }

      return fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const clone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return networkResponse;
        })
        .catch(() => {
          // Fallback offline bila diperlukan
        });
    })
  );
});
