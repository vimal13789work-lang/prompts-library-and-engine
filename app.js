/* Starts the page: tabs, address bar, header, footer, shortcuts and offline use. */
(function () {
  const { $, L, el } = App;
  const TABS = [["ready", ["सीधे कॉपी करो", "Just copy"]], ["festivals", ["त्योहार", "Festivals"]], ["fill", ["बदलकर कॉपी करो", "Change and copy"]], ["build", ["अपना बनाओ", "Build your own"]], ["ai", ["AI से करो", "Use AI"]], ["learn", ["सीखो", "Learn"]], ["mine", ["मेरा", "Mine"]]];
  App.tab = "ready";

  function drawFrame() {
    document.documentElement.lang = App.ui;
    document.title = L("प्रॉम्प्ट लाइब्रेरी", "Prompt library");
    $("title").textContent = L("AI से काम करवाने के तैयार प्रॉम्प्ट", "Ready prompts for getting things done with AI");
    $("ui-lang").textContent = L("English", "हिंदी"); $("ui-lang").lang = App.ui === "hi" ? "en" : "hi";
    $("tabs").replaceChildren(...TABS.map(([id, t]) => el("a", { href: "#" + id, textContent: App.T(t), aria: id === App.tab ? { current: "page" } : {} })));
    const now = $("tabs").querySelector("[aria-current]"); if (now) $("tabs").scrollLeft = now.offsetLeft - 60;
    $("install").textContent = L("फोन में ऐप की तरह लगाओ", "Install as an app");
    App.drawConnect(); App.drawPanel(); drawNet();
  }
  function drawNet() {
    const n = Store.data.activity.length;
    $("net").textContent = n ? L(`इस फोन से ${n} बार डेटा बाहर भेजा गया।`, n === 1 ? "Data was sent from this device once." : `Data was sent from this device ${n} times.`) : L("सब कुछ इसी फोन में है। बाहर कुछ नहीं भेजा गया।", "Everything is on this device. Nothing has been sent out.");
    $("net-link").textContent = n ? L("देखो क्या गया", "See what was sent") : ""; $("net-link").hidden = !n;
  }
  Store.onSent = drawNet;

  App.render = focus => {
    const [id, query] = location.hash.slice(1).split("?"), args = new URLSearchParams(query || "");
    const isTab = TABS.some(t => t[0] === id), p = !isTab && id ? App.find(id) : null;
    App.tab = isTab ? id : p ? "fill" : "ready";
    document.body.dataset.tab = App.tab;
    if (App.tab !== "fill") document.body.classList.remove("open");
    $("view").replaceChildren(App.views[App.tab](args, p));
    App.openMine = "";
    drawFrame();
    if (focus === true) {
      const h = $("view").querySelector("h2"); if (p && h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
      if (p || args.has("show") || args.has("f")) { if (matchMedia("(max-width: 860px)").matches) ($("festival") && args.has("f") ? $("festival") : $("tabs")).scrollIntoView(); }
      else scrollTo(0, 0);
    }
  };
  addEventListener("hashchange", () => App.render(true));

  $("ui-lang").onclick = () => { App.ui = App.ui === "hi" ? "en" : "hi"; Store.set("ui", App.ui); App.render(); };
  // Not connected: the link opens Google's page and the steps wait here. Connected: it only opens the panel.
  $("connect").onclick = e => { if (AI.active()) e.preventDefault(); App.openPanel(true); };
  $("net-link").onclick = e => { e.preventDefault(); App.openMine = "log"; if (location.hash === "#mine") App.render(); else location.hash = "mine"; };

  addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey || $("ask").open || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (e.key === "/" && $("search")) { e.preventDefault(); $("search").focus(); }
    else if (/^[1-7]$/.test(e.key)) location.hash = TABS[e.key - 1][0];
    else if (e.key.toLowerCase() === "c") { const b = $("view").querySelector(".work .main"); if (b && App.tab !== "ai") b.click(); }
  });

  let ask; // the browser's install offer
  addEventListener("beforeinstallprompt", e => { e.preventDefault(); ask = e; $("install").hidden = false; });
  $("install").onclick = async () => { ask.prompt(); await ask.userChoice; $("install").hidden = true; };
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register("sw.js").catch(() => {});

  App.render();
})();
