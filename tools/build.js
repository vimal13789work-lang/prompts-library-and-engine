/* Run after changing any file:  node tools/build.js
   - sw.js: the list of files kept for offline use, with a new version
   - p/: one plain page per prompt, so search engines can find them
   - dist/extension/: the same site as a browser extension (load it unpacked) */
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const root = path.join(__dirname, ".."), at = (...p) => path.join(root, ...p), read = f => fs.readFileSync(at(f));
const Art = require("../art.js"), E = require("../engine.js"), fill = [...require("../prompts.js").prompts, ...require("../packs.js").prompts], F = require("../festivals.js");
const ready = [...require("../occasions.js"), ...E.expand(require("../ready.js"), fill), ...F.prompts];

const files = fs.readdirSync(root).filter(f => /\.(html|js|css|webmanifest)$/.test(f) && f !== "sw.js").concat(...["fonts", "vendor", "icons"].map(d => fs.readdirSync(at(d)).filter(f => !f.endsWith(".txt")).map(f => d + "/" + f))).sort();
const hash = crypto.createHash("sha256"); files.forEach(f => hash.update(f).update(read(f)));
const version = hash.digest("hex").slice(0, 12);
fs.writeFileSync(at("sw.js"), `/* Made by tools/build.js. Keeps the whole site on the device so it works offline. */
const CACHE = "prompt-library-${version}";
const FILES = ${JSON.stringify(["./", ...files])};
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
`);

const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const example = (p, l) => { const st = {}; for (const [k, s] of Object.entries(p.s)) if (s.x) st[k] = { own: E.at(s.x, l) }; return Object.keys(p.s).length ? E.fill(p, st, l).text : p[l]; };
fs.rmSync(at("p"), { recursive: true, force: true }); fs.mkdirSync(at("p"));
const page = (title, desc, body) => `<!doctype html>\n<html lang="hi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="stylesheet" href="../fonts.css"><link rel="stylesheet" href="../styles.css"><script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2606226358389414" crossorigin="anonymous"></script><meta name="google-adsense-account" content="ca-pub-2606226358389414"></head><body><main class="page">${body}</main></body></html>\n`;
const all = [...fill, ...ready];
for (const p of all) {
  const link = "../#" + (Object.keys(p.s).length ? p.id : "ready?show=" + p.id);
  fs.writeFileSync(at("p", p.id + ".html"), page(`${p.t[0]} | ${p.t[1]} AI prompt`, example(p, "hi").slice(0, 150), `<article class="work single"><div class="page-art">${Art.of(p)}</div><h1>${esc(p.t[0])}</h1><p>${esc(example(p, "hi"))}</p><h2 lang="en">${esc(p.t[1])}</h2><p lang="en">${esc(example(p, "en"))}</p><p><a class="go" href="${esc(link)}">इसे बदलो और कॉपी करो</a></p><p><a href="index.html">सभी प्रॉम्प्ट</a></p></article>`));
}
fs.writeFileSync(at("p", "index.html"), page("सभी AI प्रॉम्प्ट", "हिंदी और अंग्रेज़ी के तैयार AI प्रॉम्प्ट की पूरी लिस्ट", `<section class="work single"><h1>सभी प्रॉम्प्ट</h1><ul class="list">${all.map(p => `<li><a href="${esc(p.id)}.html">${esc(p.t[0])}</a></li>`).join("")}</ul></section>`));

const ext = at("dist", "extension"); fs.rmSync(ext, { recursive: true, force: true });
for (const f of files.filter(f => f !== "manifest.webmanifest")) { fs.mkdirSync(path.dirname(path.join(ext, f)), { recursive: true }); fs.copyFileSync(at(f), path.join(ext, f)); }
fs.writeFileSync(path.join(ext, "index.html"), read("index.html").toString().replace(/<link rel="manifest"[^>]*>\n/, ""));
fs.writeFileSync(path.join(ext, "open.js"), 'chrome.action.onClicked.addListener(() => chrome.tabs.create({ url: "index.html" }));\n');
fs.writeFileSync(path.join(ext, "manifest.json"), JSON.stringify({ manifest_version: 3, name: "Prompt library", version: "1.0", description: "Ready AI prompts in Hindi and English", icons: { 192: "icons/icon-192.png" }, action: { default_title: "Prompt library", default_icon: "icons/icon-192.png" }, background: { service_worker: "open.js" } }, null, 2));
console.log(`${files.length} files, version ${version}, ${all.length} prompt pages`);
