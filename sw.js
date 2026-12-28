/* Made by tools/build.js. Keeps the whole site on the device so it works offline. */
const CACHE = "prompt-library-519af0726d71";
const FILES = ["./","ai.js","app.js","art.js","builder-data.js","embed.html","embed.js","engine.js","festivals.js","fonts.css","fonts/baloo-2-devanagari-700-normal.woff2","fonts/baloo-2-latin-700-normal.woff2","fonts/mukta-devanagari-400-normal.woff2","fonts/mukta-devanagari-500-normal.woff2","fonts/mukta-devanagari-700-normal.woff2","fonts/mukta-latin-400-normal.woff2","fonts/mukta-latin-500-normal.woff2","fonts/mukta-latin-700-normal.woff2","icons/icon-192.png","icons/icon-512.png","index.html","learn.js","looks.js","manifest.webmanifest","occasions.js","packs.js","prompts.js","ready.js","store.js","styles.css","theme.js","ui.js","vendor/qrcode.js","view-ai.js","view-build.js","view-more.js","view-prompts.js"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(all => Promise.all(all.filter(k => k.startsWith("prompt-library-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return; // AI requests go straight through
  e.respondWith((async () => {
    const c = await caches.open(CACHE), path = e.request.url.split(/[?#]/)[0];
    // Hosts such as Cloudflare serve embed.html as /embed, so try both.
    const hit = await c.match(path) || (e.request.mode === "navigate" && await c.match(path + ".html"));
    if (!hit) return fetch(e.request);
    // A saved answer that came through a redirect is refused for page loads, so pass on a clean copy.
    return hit.redirected ? new Response(hit.body, { status: hit.status, headers: hit.headers }) : hit;
  })());
});
