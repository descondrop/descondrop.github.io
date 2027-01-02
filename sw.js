const CACHE_NAME = "descondrop-v34";
const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./extensao.html",
  "./cupons.html",
  "./cupons/kabum.html",
  "./ofertas/aliexpress-brasil.html",
  "./ofertas/shopee.html",
  "./ofertas/gigantec.html",
  "./ofertas/pc-gamer-br.html",
  "./ig/",
  "./privacidade.html",
  "./categorias/pc-gamer.html",
  "./categorias/placas-de-video.html",
  "./categorias/processadores.html",
  "./categorias/monitores-gamer.html",
  "./categorias/perifericos-gamer.html",
  "./categorias/ssds-e-memorias.html",
  "./categorias/mangas.html",
  "./categorias/mangas-seinen-e-classicos.html",
  "./styles.css?v=31",
  "./app.js?v=32",
  "./lp-3stores.js?v=5",
  "./manifest.webmanifest",
  "./assets/favicon.png",
  "./assets/icon128.png",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/stores/kabum.png",
  "./assets/stores/gigantec.png",
  "./assets/stores/shopee.png",
  "./assets/stores/aliexpress.png",
  "./assets/stores/amazon.png",
  "./assets/stores/pichau.png",
  "./assets/stores/terabyte.png",
  "./assets/stores/magalu.png",
  "./assets/stores/livrariascuritiba.png",
  "./assets/stores/mundosinfinitos.png"
];

const TRACKING_QUERY_PARAMS = new Set([
  "gclid",
  "fbclid",
  "gad_source",
  "gad_campaignid",
  "gclsrc",
  "wbraid",
  "gbraid",
  "msclkid"
]);

function normalizeHtmlCacheKey(urlObj) {
  const clean = new URL(urlObj.href);
  const toDelete = [];
  for (const key of clean.searchParams.keys()) {
    const lower = key.toLowerCase();
    if (lower.startsWith("utm_") || TRACKING_QUERY_PARAMS.has(lower)) {
      toDelete.push(key);
    }
  }
  toDelete.forEach((k) => clean.searchParams.delete(k));
  return clean.href;
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.allSettled(
          PRECACHE_URLS.map((url) =>
            cache.add(new Request(url, { cache: "no-cache" })).catch(() => {})
          )
        )
      )
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== CACHE_NAME)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  // Nunca faz cache de chamadas de API, healthcheck, imagens de lojas ou links de afiliado
  if (
    url.origin !== self.location.origin ||
    url.pathname.startsWith("/api/") ||
    url.pathname.startsWith("/go/") ||
    url.pathname.startsWith("/img/") ||
    url.pathname === "/health"
  ) {
    return;
  }

  // Network-first para HTML, CSS e JS (garante atualizações instantâneas com fallback offline sem MIME poisoning)
  const isNavigate = req.mode === "navigate";
  const isHtml =
    isNavigate ||
    url.pathname.endsWith(".html") ||
    url.pathname === "/" ||
    url.pathname.endsWith("/");

  if (
    isHtml ||
    url.pathname.endsWith(".js") ||
    url.pathname.endsWith(".css")
  ) {
    const cacheKey = isHtml ? normalizeHtmlCacheKey(url) : req;
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === "basic") {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(cacheKey, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => {
          if (isHtml) {
            return caches
              .match(cacheKey, { ignoreSearch: true })
              .then((r) => r || caches.match(req, { ignoreSearch: true }))
              .then((r) => r || caches.match("./index.html", { ignoreSearch: true }));
          }
          return caches
            .match(req)
            .then((r) => r || caches.match(req, { ignoreSearch: true }))
            .then((r) => r || Response.error());
        })
    );
    return;
  }

  // Cache-first para assets estáticos locais (ícones, banner, manifest)
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === "basic") {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => Response.error());
    })
  );
});
