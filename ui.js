/* Shared helpers: language, elements, dialogs, and the "More" menu every prompt has. */
(function (root) {
  const E = PromptEngine;
  const okLang = v => (v === "en" ? "en" : "hi");
  const App = { ui: okLang(Store.get("ui")), views: {}, prefill: null };
  App.lang = okLang(Store.get("prompt-lang") || App.ui);
  const L = App.L = (hi, en) => (App.ui === "hi" ? hi : en);
  const T = App.T = pair => E.at(pair, App.ui);
  const $ = App.$ = id => document.getElementById(id);

  const el = App.el = (tag, props, ...kids) => {
    const { aria, data, ...rest } = props || {}, n = Object.assign(document.createElement(tag), rest);
    for (const [k, v] of Object.entries(aria || {})) n.setAttribute(k === "role" ? "role" : "aria-" + k, v);
    Object.assign(n.dataset, data || {});
    n.append(...kids.flat().filter(k => k !== null && k !== undefined && k !== false));
    return n;
  };
  // Our own drawings and icons only; nothing a person typed ever goes through here.
  const draw = html => { const t = document.createElement("template"); t.innerHTML = html; return t.content.firstElementChild; };
  App.pic = draw;
  const ICONS = {"search": "<circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"M16 16l5 5\"/>", "mic": "<rect x=\"9\" y=\"3\" width=\"6\" height=\"11\" rx=\"3\"/><path d=\"M5 11a7 7 0 0 0 14 0M12 18v3\"/>", "photo": "<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2\"/><circle cx=\"9\" cy=\"10\" r=\"1.500\"/><path d=\"M4 17l5-4 3 2 4-4 5 5\"/>", "file": "<path d=\"M6 3h8l4 4v14H6zM14 3v5h4\"/>", "sliders": "<path d=\"M4 7h9M17 7h3M4 17h3M11 17h9\"/><circle cx=\"15\" cy=\"7\" r=\"2\"/><circle cx=\"9\" cy=\"17\" r=\"2\"/>", "wand": "<path d=\"M4 20L15 9M14 4v3M20 10h-3M18 5l-2 2M9 5v2M19 15v2\"/>", "dice": "<rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"3\"/><path d=\"M9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01\"/>", "plus": "<path d=\"M12 5v14M5 12h14\"/>", "back": "<path d=\"M15 5l-7 7 7 7\"/>", "home": "<path d=\"M4 11l8-7 8 7v9h-5v-6H9v6H4z\"/>", "grid": "<rect x=\"4\" y=\"4\" width=\"7\" height=\"7\" rx=\"1.500\"/><rect x=\"13\" y=\"4\" width=\"7\" height=\"7\" rx=\"1.500\"/><rect x=\"4\" y=\"13\" width=\"7\" height=\"7\" rx=\"1.500\"/><rect x=\"13\" y=\"13\" width=\"7\" height=\"7\" rx=\"1.500\"/>", "lamp": "<path d=\"M12 3c3 4 2 6 0 7-2-1-3-3 0-7zM3 13h18c-1 5-5 7-9 7s-8-2-9-7z\"/>", "build": "<path d=\"M4 20l1-4L16 5l3 3L8 19zM14 7l3 3\"/>", "spark": "<path d=\"M12 3c1 6 3 8 9 9-6 1-8 3-9 9-1-6-3-8-9-9 6-1 8-3 9-9z\"/>", "book": "<path d=\"M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14\"/>", "heart": "<path d=\"M12 20C5 15 3 11 4 8c1-4 6-4 8 0 2-4 7-4 8 0 1 3-1 7-8 12z\"/>"};
  App.icon = name => draw(`<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`);
  // Colours a banner with a picture's ink. Yellow and sky blue need dark letters.
  App.paint = (node, ink) => { const dark = ["#ffb400", "#38aee6"].includes(ink[0]); node.style.setProperty("--b", dark ? ink[0] : `color-mix(in srgb, ${ink[0]} 86%, #25103a)`); node.style.setProperty("--b2", ink[1]); node.style.setProperty("--on-b", dark ? "#25103a" : "#ffffff"); };
  App.head = (key, title, text, extra) => { const h = el("header", { className: "page-head" }, el("div", { className: "head-art" }, draw(Art.extra(key))), el("div", {}, el("h1", { textContent: title }), text && el("p", { textContent: text })), extra); return h; };
  const btn = App.btn = (text, onclick, cls) => el("button", { type: "button", className: cls || "plain", textContent: text, onclick });
  // <details> whose content is made the first time it is opened.
  App.fold = (title, make, open) => {
    const d = el("details", { className: "fold" }, el("summary", { textContent: title }));
    let done = false;
    const fillIn = () => { if (!done && d.open) { done = true; d.append(el("div", { className: "fold-in" }, make(d))); } };
    d.ontoggle = fillIn;
    if (open) { d.open = true; fillIn(); }
    return d;
  };
  App.status = () => el("p", { className: "status", aria: { role: "status" } });
  App.say = (node, text, bad) => { node.textContent = text; node.className = "status" + (bad ? " bad" : ""); };

  App.langButtons = redraw => el("div", { className: "plang", aria: { role: "group", label: L("प्रॉम्प्ट की भाषा", "Prompt language") } }, ["hi", "en"].map(l =>
    el("button", { type: "button", lang: l, textContent: l === "hi" ? "हिंदी" : "English", aria: { pressed: l === App.lang }, onclick() { App.lang = l; Store.set("prompt-lang", l); redraw(); } })));

  // Opens a dialog. body(close) returns its content; the promise gives what close() was called with.
  App.dialog = (title, body) => new Promise(done => {
    const d = $("ask");
    if (d.open) d.close();
    let answer;
    const close = v => { answer = v; d.close(); };
    d.replaceChildren(el("h2", { textContent: title, id: "ask-title" }), ...[body(close)].flat());
    d.setAttribute("aria-labelledby", "ask-title");
    d.onclose = () => { d.replaceChildren(); done(answer); };
    d.showModal();
  });
  App.confirm = (title, text, yes, no) => App.dialog(title, close => [el("p", { textContent: text }),
    el("div", { className: "row" }, btn(yes, () => close(true), "main"), btn(no || L("रहने दो", "Cancel"), () => close(false), "second"))]);

  // Shown before every photo that leaves the device.
  App.photoLeaves = who => App.confirm(L("आपकी फोटो आपके फोन से बाहर जा रही है", "Your photo is leaving your device"),
    L(`यह फोटो ${who} को भेजी जा रही है।`, `This photo is being sent to ${who}.`), L("फोटो भेजो", "Send the photo"), L("मत भेजो", "Do not send"));

  App.copyText = async (text, title, id) => {
    try { await navigator.clipboard.writeText(text); }
    catch {
      await App.dialog(L("यहाँ से कॉपी करो", "Copy from here"), close => {
        const box = el("textarea", { value: text, readOnly: true, rows: 8, onfocus() { box.select(); } });
        return [box, btn(L("बंद करो", "Close"), () => close(), "second")];
      });
      return false;
    }
    Store.copied(id || "", title, text);
    App.toast();
    return true;
  };
  // After a copy: say so, and offer the places to paste it.
  let hide;
  App.toast = () => {
    const go = (name, url) => el("a", { href: url, target: "_blank", rel: "noopener noreferrer", textContent: name });
    $("toast").replaceChildren(el("strong", { textContent: L("कॉपी हो गया।", "Copied.") }), el("span", { textContent: L(" अब यहाँ पेस्ट करो: ", " Now paste it in: ") }), go("ChatGPT", "https://chatgpt.com/"), go("Gemini", "https://gemini.google.com/"), go("Claude", "https://claude.ai/new"));
    $("toast").classList.add("on"); clearTimeout(hide); hide = setTimeout(() => $("toast").classList.remove("on"), 6000);
  };
  // A copy button that says "Copied" for a moment. getText may return "" to stop.
  App.copyButton = (label, getText, title, id, cls) => {
    const b = btn(label, async () => {
      const text = getText(); if (!text) return;
      if (await App.copyText(text, title, id)) { b.textContent = L("कॉपी हो गया", "Copied"); setTimeout(() => { b.textContent = label; }, 1800); }
    }, cls || "main");
    b.setAttribute("aria-live", "polite");
    return b;
  };

  App.download = (name, content, type) => {
    const url = URL.createObjectURL(content instanceof Blob ? content : new Blob([content], { type: type || "text/plain;charset=utf-8" }));
    el("a", { href: url, download: name }).click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  };
  App.fileName = title => title.normalize("NFC").replace(/[^\p{L}\p{M}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 50) || "prompt";
  const cell = v => '"' + String(v).replace(/"/g, '""') + '"';
  App.csv = rows => "\ufeff" + rows.map(r => r.map(cell).join(",")).join("\r\n");
  App.print = items => { $("print").replaceChildren(...items.map(([t, x]) => el("section", {}, el("h2", { textContent: t }), el("p", { textContent: x })))); print(); };

  // Reads aloud with a voice stored on the device, so the text stays here.
  App.speak = (text, node) => {
    if (!root.speechSynthesis) return App.say(node, L("यह ब्राउज़र पढ़कर नहीं सुना सकता।", "This browser cannot read aloud."), true);
    if (speechSynthesis.speaking) return speechSynthesis.cancel();
    const v = speechSynthesis.getVoices().find(x => x.localService && x.lang.startsWith(App.lang));
    if (!v) return App.say(node, L("फोन में इस भाषा की ऑफलाइन आवाज़ नहीं मिली। फोन की सेटिंग में “Text-to-speech” से आवाज़ डाउनलोड करो।", "No offline voice for this language. Add one in your device's text-to-speech settings."), true);
    const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; speechSynthesis.speak(u);
  };

  const Speech = root.SpeechRecognition || root.webkitSpeechRecognition;
  App.canListen = !!Speech;
  App.listen = async (lang, node) => {
    const go = await App.confirm(L("आपकी आवाज़ आपके फोन से बाहर जा सकती है", "Your voice may leave your device"),
      L("बोली हुई बात को शब्दों में बदलने के लिए आपकी आवाज़ ब्राउज़र की कंपनी को भेजी जाती है, जैसे Chrome में Google को।", "To turn speech into text, your voice is sent to the company that makes your browser, for example Google in Chrome."), L("बोलो", "Speak"));
    if (!go) return "";
    Store.sent("browser", "voice");
    App.say(node, L("सुन रहे हैं…", "Listening…"));
    return new Promise(done => {
      const r = new Speech(); r.lang = lang === "en" ? "en-IN" : "hi-IN"; let heard = "", failed = false;
      r.onresult = e => { heard = e.results[0][0].transcript; };
      r.onerror = () => { failed = true; };
      r.onend = () => { App.say(node, failed || !heard ? L("आवाज़ नहीं सुनाई दी। माइक की इजाज़त देखो और फिर कोशिश करो।", "Nothing was heard. Check the microphone permission and try again.") : "", failed || !heard); done(heard); };
      r.start();
    });
  };

  const onWeb = /^https?:$/.test(location.protocol);
  App.linkTo = hash => location.href.split("#")[0] + "#" + hash;

  App.showQR = text => App.dialog(L("QR कोड", "QR code"), close => {
    const done = btn(L("बंद करो", "Close"), () => close(), "second");
    try {
      qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"] || (s => [...new TextEncoder().encode(s)]);
      const q = qrcode(0, "L"); q.addData(text); q.make();
      return [el("img", { className: "qr", src: q.createDataURL(6, 24), alt: L("QR कोड", "QR code") }), el("p", { textContent: L("दूसरे फोन के कैमरे से स्कैन करो।", "Scan it with another phone's camera.") }), done];
    } catch { return [el("p", { textContent: L("यह प्रॉम्प्ट QR कोड के लिए बहुत लंबा है।", "This prompt is too long for a QR code.") }), done]; }
  });

  // The prompt as a picture, 1080 pixels wide.
  App.imageCard = async (title, text) => {
    await Promise.all([document.fonts.load('700 56px "Baloo 2"', title), document.fonts.load("400 34px Mukta", text)]).catch(() => {});
    const c = el("canvas", { width: 1080 }), g = c.getContext("2d"), W = 920;
    const wrap = (font, s) => {
      g.font = font; const out = [];
      for (const para of s.split("\n")) { let line = ""; for (const w of para.split(" ")) { const next = line ? line + " " + w : w; if (g.measureText(next).width > W && line) { out.push(line); line = w; } else line = next; } out.push(line); }
      return out;
    };
    const F1 = '700 56px "Baloo 2", sans-serif', F2 = "400 34px Mukta, sans-serif", a = wrap(F1, title), b = wrap(F2, text);
    c.height = 200 + a.length * 76 + b.length * 54;
    g.fillStyle = "#e5402c"; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = "#fff"; g.fillRect(40, 40, 1000, c.height - 80);
    g.fillStyle = "#ffcb3b"; g.fillRect(40, 40, 1000, 14); g.fillStyle = "#25103a";
    let y = 140; g.font = F1; for (const l of a) { g.fillText(l, 80, y); y += 76; }
    y += 14; g.font = F2; for (const l of b) { g.fillText(l, 80, y); y += 54; }
    return new Promise(done => c.toBlob(done, "image/png"));
  };

  // Everything else you can do with a finished prompt. opts: { id, link, json }
  App.more = (getText, title, opts = {}) => {
    const use = (label, run) => btn(label, () => { const text = getText(); if (text) run(text); });
    return App.fold(L("और विकल्प", "More options"), () => {
      const st = App.status(), hash = () => (typeof opts.link === "function" ? opts.link() : opts.link);
      const openWith = (name, url) => use(L(`कॉपी करके ${name} खोलो`, `Copy and open ${name}`), async text => { await App.copyText(text, title, opts.id); root.open(url, "_blank", "noopener"); });
      return [el("div", { className: "tools" },
        openWith("ChatGPT", "https://chatgpt.com/"), openWith("Gemini", "https://gemini.google.com/"),
        use(L("यहीं AI से चलाओ", "Run with AI here"), text => { App.prefill = { tool: "ask", text }; location.hash = "ai"; }),
        use(L("WhatsApp पर भेजो", "Send on WhatsApp"), text => { Store.sent("WhatsApp", "text"); root.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank", "noopener"); }),
        navigator.share && use(L("शेयर करो", "Share"), text => navigator.share({ title, text }).then(() => Store.sent("share", "text")).catch(() => {})),
        opts.link && onWeb && btn(L("लिंक कॉपी करो", "Copy link"), async () => { if (await App.copyText(App.linkTo(hash()), title)) App.say(st, L("लिंक कॉपी हो गया।", "Link copied.")); }),
        use(L("QR कोड", "QR code"), text => App.showQR(opts.link && onWeb ? App.linkTo(hash()) : text)),
        use(L("इमेज कार्ड", "Image card"), async text => App.download(App.fileName(title) + ".png", await App.imageCard(title, text))),
        use(L("PDF या प्रिंट", "PDF or print"), text => App.print([[title, text]])),
        use(L("टेक्स्ट फाइल", "Text file"), text => App.download(App.fileName(title) + ".txt", title + "\n\n" + text)),
        use(L("Excel के लिए CSV", "CSV for Excel"), text => App.download(App.fileName(title) + ".csv", App.csv([[L("नाम", "Title"), L("प्रॉम्प्ट", "Prompt")], [title, text]]), "text/csv;charset=utf-8")),
        use(L("JSON कॉपी करो", "Copy as JSON"), async text => { if (await App.copyText(opts.json ? opts.json() : JSON.stringify({ title, prompt: text }, null, 2), title + " (JSON)")) App.say(st, L("JSON कॉपी हो गया।", "JSON copied.")); }),
        use(L("पढ़कर सुनाओ", "Read aloud"), text => App.speak(text, st)),
        use(L("तुलना में डालो", "Add to compare"), text => { App.compare = [App.compare && App.compare[1] || "", text]; App.say(st, L("“मेरा” टैब की तुलना में डाल दिया।", "Added to Compare in the Mine tab.")); }),
        use(L("“मेरा” में सेव करो", "Save to Mine"), text => { Store.add("saved", { title, text }); App.say(st, L("“मेरा” टैब में सेव हो गया।", "Saved in the Mine tab.")); })
      ), st];
    });
  };

  App.star = id => {
    const b = btn("", () => { Store.toggleFav(id); draw(); }, "star");
    const draw = () => { const on = Store.isFav(id); b.textContent = on ? "★" : "☆"; b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", L("पसंदीदा", "Favourite")); b.title = L("पसंदीदा", "Favourite"); };
    draw(); return b;
  };

  // "Did it work?" and a private note, both kept on this device.
  App.feedback = id => {
    const st = App.status();
    const yes = btn(L("काम कर गया", "It worked"), () => set("yes")), no = btn(L("काम नहीं किया", "It did not work"), () => set("no"));
    const mark = () => { yes.setAttribute("aria-pressed", Store.data.votes[id] === "yes"); no.setAttribute("aria-pressed", Store.data.votes[id] === "no"); };
    const set = v => { Store.data.votes[id] = Store.data.votes[id] === v ? "" : v; Store.save(); mark(); };
    mark();
    const note = el("textarea", { rows: 2, value: Store.data.notes[id] || "", placeholder: L("अपना नोट, सिर्फ़ इस फोन में रहेगा", "Your note, kept only on this device"), onchange() { Store.data.notes[id] = note.value; Store.save(); App.say(st, L("नोट सेव हो गया।", "Note saved.")); }, aria: { label: L("मेरा नोट", "My note") } });
    return [el("div", { className: "tools" }, yes, no), note, st];
  };

  App.needText = p => (p.need === "photo" ? L("फोटो चाहिए", "Needs a photo") : p.need === "file" ? L("फाइल चाहिए", "Needs a file") : "");
  App.needLong = p => (p.need === "photo" ? L("इसके साथ अपनी फोटो लगानी होगी। जिस AI में फोटो डालोगे, फोटो उसी के पास जाएगी। किसी और की फोटो हो तो पहले उनसे पूछ लो।", "Attach your photo with this prompt. The photo goes to whichever AI you put it in. If it shows someone else, ask them first.")
    : p.need === "file" ? L("इसके साथ अपनी फाइल लगानी होगी। जिस AI में फाइल डालोगे, फाइल उसी के पास जाएगी।", "Attach your file with this prompt. The file goes to whichever AI you put it in.") : "");

  // All prompts
  App.fillable = [...PromptData.prompts, ...PackData.prompts];
  App.ready = [...OccasionData, ...E.expand(ReadyData, App.fillable)];
  App.festive = FestivalData.prompts;
  App.total = () => App.fillable.length + App.ready.length + App.festive.length;
  App.find = id => App.fillable.find(p => p.id === id) || App.ready.find(p => p.id === id) || App.festive.find(p => p.id === id)
    || App.mine().find(p => p.id === id);
  App.open = p => { location.hash = Object.keys(p.s).length ? p.id : "ready?show=" + p.id; };

  // Prompts the person added. They show in the same lists as the built-in ones.
  App.mine = () => Store.data.templates.map(E.fromTemplate);
  App.addPrompt = async old => {
    const saved = await App.dialog(old ? L("प्रॉम्प्ट बदलो", "Edit prompt") : L("नया प्रॉम्प्ट जोड़ो", "Add a new prompt"), close => {
      const st = App.status(), title = el("input", { type: "text", id: "new-title", maxLength: 80, value: old ? old.title : "", placeholder: L("जैसे: दादी की फोटो साफ करो", "For example: Clean up grandma's photo") });
      const text = el("textarea", { id: "new-text", rows: 6, value: old ? old.text : "", placeholder: L("पूरा प्रॉम्प्ट यहाँ लिखो या पेस्ट करो", "Write or paste the whole prompt here") });
      const pick = (id, options, value) => { const s = el("select", { id }, options.map(([v, t]) => el("option", { value: v, textContent: t }))); s.value = value; return s; };
      const cat = pick("new-cat", PromptData.categories.map(c => [c.id, App.T(c.t)]), old && old.cat || "write");
      const need = pick("new-need", [["", L("कुछ नहीं", "Nothing")], ["photo", L("फोटो", "A photo")], ["file", L("फाइल", "A file")]], old && old.need || "");
      const part = (label, node) => el("label", { className: "part" }, el("span", { textContent: label }), node);
      return [part(L("नाम", "Name"), title), part(L("प्रॉम्प्ट", "Prompt"), text),
        el("p", { className: "need", textContent: L("जो शब्द हर बार बदलना हो, उसे { } में लिखो, जैसे {नाम}। वह पीली खाली जगह बन जाएगा।", "Put any word that changes each time in { }, such as {name}. It becomes a yellow blank.") }),
        el("div", { className: "pair" }, part(L("कैटेगरी", "Category"), cat), part(L("साथ में क्या लगेगा", "What it needs"), need)), st,
        el("div", { className: "row" }, btn(L("सेव करो", "Save"), () => {
          const x = { title: title.value.trim(), text: text.value.trim(), cat: cat.value, need: need.value }, bad = !x.title ? title : !x.text ? text : null;
          if (bad) { bad.focus(); return App.say(st, bad === title ? L("पहले नाम लिखो।", "Write a name first.") : L("पहले प्रॉम्प्ट लिखो।", "Write the prompt first."), true); }
          if (!(old ? Store.update("templates", old.id, x) : Store.add("templates", x, 1000))) return App.say(st, L("सेव नहीं हुआ। ब्राउज़र में जगह देखो या प्राइवेट विंडो बंद करो।", "It was not saved. Check the browser's storage or leave private browsing."), true);
          close(old ? old.id : Store.data.templates[0].id);
        }, "main"), btn(L("रहने दो", "Cancel"), () => close(), "second"))];
    });
    if (!saved) return;
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); // ask the browser not to clear it
    const p = App.find("my-" + saved), before = location.hash; App.open(p);
    if (location.hash === before) App.render(true);
  };
  App.ownTools = p => p.own && el("span", { className: "tools" }, btn(L("बदलो", "Edit"), () => App.addPrompt(Store.data.templates.find(x => x.id === p.own))), btn(L("हटाओ", "Remove"), async () => {
    if (!(await App.confirm(L("यह प्रॉम्प्ट हटा दें?", "Remove this prompt?"), App.T(p.t), L("हटाओ", "Remove")))) return;
    Store.remove("templates", p.own); if (location.hash.includes(p.id)) location.hash = "ready"; else App.render();
  }));
  App.ofDay = () => { const all = [...App.ready, ...App.fillable], d = new Date(); return all[(Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) * 37) % all.length]; };
  App.date = d => d.toLocaleDateString(App.ui === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "long", year: "numeric" });
  root.App = App;
})(globalThis);
