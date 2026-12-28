/* Starts the page: tabs, address bar, header, footer, shortcuts and offline use. */
(function () {
  const { $, L, el } = App;
  // [address, name, picture, shown in the phone's bottom bar]
  const TABS = [["home", ["होम", "Home"], "home", 1], ["ready", ["प्रॉम्प्ट", "Prompts"], "grid", 1], ["festivals", ["त्योहार", "Festivals"], "lamp", 1], ["build", ["बनाओ", "Build"], "build", 1], ["ai", ["AI से करो", "Use AI"], "spark", 1], ["learn", ["सीखो", "Learn"], "book", 0], ["mine", ["मेरा", "Mine"], "heart", 1]];
  const PAGES = [...TABS.map(t => t[0]), "fill"];
  App.tab = "home";

  function drawFrame() {
    document.documentElement.lang = App.ui;
    document.title = L("प्रॉम्प्ट लाइब्रेरी", "Prompt library");
    $("title").textContent = L("प्रॉम्प्ट लाइब्रेरी", "Prompt library");
    $("ui-lang").textContent = L("English", "हिंदी"); $("ui-lang").lang = App.ui === "hi" ? "en" : "hi";
    const here = App.tab === "fill" ? "ready" : App.tab;
    $("tabs").replaceChildren(...TABS.map(([id, t, pic, bar]) => el("a", { href: "#" + id, className: bar ? "" : "wide-only", aria: id === here ? { current: "page" } : {} }, App.icon(pic), el("span", { textContent: App.T(t) }))));
    $("install").textContent = L("फोन में ऐप की तरह लगाओ", "Install as an app");
    App.drawConnect(); App.drawPanel(); drawNet();
  }
  function drawNet() {
    const n = Store.data.activity.length;
    $("net").textContent = n ? L(`इस फोन से ${n} बार डेटा बाहर भेजा गया।`, n === 1 ? "Data was sent from this device once." : `Data was sent from this device ${n} times.`) : L("सब कुछ इसी फोन में है। बाहर कुछ नहीं भेजा गया।", "Everything is on this device. Nothing has been sent out.");
    $("net-link").textContent = n ? L("देखो क्या गया", "See what was sent") : ""; $("net-link").hidden = !n;
  }
  Store.onSent = drawNet;

  const scrolls = {}; let last = "";
  App.render = focus => {
    if (focus === true) scrolls[last] = App.leftAt || 0;
    const [id, query] = location.hash.slice(1).split("?"), args = new URLSearchParams(query || "");
    const isTab = PAGES.includes(id), p = !isTab && id ? App.find(id) : null;
    App.tab = isTab ? id : p ? (Object.keys(p.s).length ? "fill" : "ready") : "home";
    document.body.dataset.tab = App.tab;
    $("view").replaceChildren(App.views[App.tab](args, p));
    App.openMine = "";
    drawFrame();
    const now = location.hash.slice(1), one = p || args.has("show");
    if (focus === true) {
      if (one && $("name")) $("name").focus({ preventScroll: true });
      // Coming back from a prompt to its list: return to the same place.
      scrollTo(0, !one && App.wasOne ? scrolls[now] || 0 : 0);
    }
    App.wasOne = one; last = now;
  };
  addEventListener("scroll", () => { App.leftAt = scrollY; }, { passive: true });
  addEventListener("hashchange", () => App.render(true));

  $("ui-lang").onclick = () => { App.ui = App.ui === "hi" ? "en" : "hi"; Store.set("ui", App.ui); App.render(); };
  // Not connected: the link opens Google's page and the steps wait here. Connected: it only opens the panel.
  $("connect").onclick = e => { if (AI.active()) e.preventDefault(); App.openPanel(true); };
  $("net-link").onclick = e => { e.preventDefault(); App.openMine = "log"; if (location.hash === "#mine") App.render(); else location.hash = "mine"; };

  addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey || $("ask").open || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (e.key === "/" && $("search")) { e.preventDefault(); $("search").focus(); }
    else if (/^[1-7]$/.test(e.key)) location.hash = TABS[e.key - 1][0];
    else if (e.key.toLowerCase() === "c") { const b = $("view").querySelector(".work .big"); if (b) b.click(); }
  });

  let ask; // the browser's install offer
  addEventListener("beforeinstallprompt", e => { e.preventDefault(); ask = e; $("install").hidden = false; });
  $("install").onclick = async () => { ask.prompt(); await ask.userChoice; $("install").hidden = true; };
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register("sw.js").catch(() => {});

  App.render();
})();
