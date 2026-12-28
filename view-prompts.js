/* Tabs: "Just copy", "Change and copy" and "Festivals". */
(function () {
  const { el, btn, L, T } = App, E = PromptEngine;
  const blank = () => ({ cat: "", need: "any", ai: "", level: "", pack: "", fresh: false });
  let q = "", f = blank(), current = App.fillable[0], shown = "";
  const states = {};
  const stateOf = p => (states[p.id] = states[p.id] || {});

  const pick = list => E.search(list, q, f.cat).filter(p => (f.need === "any" || p.need === f.need) && (!f.ai || E.toolsFor(p).includes(f.ai))
    && (!f.level || E.levelOf(p) === f.level) && (!f.pack || p.pack === f.pack) && (!f.fresh || p.isNew));

  // One finished prompt with its copy button. Used in every list.
  App.item = p => {
    const title = T(p.t), text = () => p[App.lang];
    return el("li", { data: { id: p.id } },
      el("div", { className: "item-head" }, el("h3", { textContent: title }), p.own && el("small", { className: "own", textContent: L("मेरा", "Mine") }), App.needText(p) && el("small", { textContent: App.needText(p) }),
        el("span", { className: "item-buttons" }, App.star(p.id), App.copyButton(L("कॉपी करो", "Copy"), text, title, p.id))),
      el("p", { lang: p.own ? "" : App.lang, textContent: text() }), App.ownTools(p),
      App.fold(L("नमूना और मेरा अनुभव", "Samples and my experience"), () => [App.samples(p, text), ...App.feedback(p.id)]),
      App.more(text, title, { id: p.id, link: "ready?show=" + p.id }));
  };

  function browse(update) {
    const st = App.status();
    const input = el("input", { id: "search", type: "search", autocomplete: "off", value: q, oninput() { q = input.value; update(); } });
    const cats = el("div", { className: "cats", aria: { role: "group", label: L("कैटेगरी", "Categories") } });
    const drawCats = () => cats.replaceChildren(...[{ id: "", t: ["सभी", "All"] }, ...PromptData.categories].map(c =>
      el("button", { type: "button", textContent: T(c.t), aria: { pressed: c.id === f.cat }, onclick() { f.cat = c.id; drawCats(); update(); } })));
    drawCats();
    const choose = (label, key, options) => {
      const s = el("select", { onchange() { f[key] = s.value; update(); } }, options.map(([v, t]) => el("option", { value: v, textContent: t })));
      s.value = f[key]; return el("label", {}, el("span", { textContent: label }), s);
    };
    const any = L("कोई भी", "Any"), active = ["need", "ai", "level", "pack"].some(k => f[k] && f[k] !== "any") || f.fresh;
    return el("section", { className: "browse" },
      el("label", { className: "search", htmlFor: "search", textContent: L("क्या बनाना है?", "What do you want to make?") }),
      el("div", { className: "search-row" }, input, App.canListen && btn(L("बोलो", "Speak"), async () => { const heard = await App.listen(App.ui, st); if (heard) { input.value = q = heard; update(); } }, "second")),
      st, cats,
      App.fold(L("फिल्टर और पैक", "Filters and packs"), () => el("div", { className: "filters" },
        choose(L("किसके लिए", "Made for"), "pack", [["", any], ...PackData.packs.map(p => [p.id, T(p.t)])]),
        choose(L("क्या लगेगा", "What it needs"), "need", [["any", any], ["", L("सिर्फ़ टेक्स्ट", "Text only")], ["photo", L("फोटो", "A photo")], ["file", L("फाइल", "A file")]]),
        choose(L("कौन सा AI", "Which AI"), "ai", [["", any], ["ChatGPT", "ChatGPT"], ["Gemini", "Gemini"], ["Claude", "Claude"]]),
        choose(L("लेवल", "Level"), "level", [["", any], ["easy", L("आसान", "Easy")], ["advanced", L("ज़्यादा विकल्प वाला", "More choices")]]),
        el("label", { className: "check" }, el("input", { type: "checkbox", checked: f.fresh, onchange(e) { f.fresh = e.target.checked; update(); } }), L("सिर्फ़ नए", "Only new")),
        btn(L("फिल्टर हटाओ", "Clear filters"), () => { f = blank(); q = ""; App.render(); }),
        btn(L("यह पूरी लिस्ट डाउनलोड करो", "Download this whole list"), () => {
          const list = App.tab === "ready" ? readyList() : fillList();
          App.download("prompts.csv", App.csv([[L("नाम", "Title"), L("प्रॉम्प्ट", "Prompt")], ...list.map(p => [T(p.t), p.s && Object.keys(p.s).length ? E.fill(p, stateOf(p), App.lang).text : p[App.lang]])]), "text/csv;charset=utf-8");
        })), active),
      btn(L("नया प्रॉम्प्ट जोड़ो", "Add a new prompt"), () => App.addPrompt(), "second wide"),
      el("div", { className: "tools" }, btn(L("मेरे लिए चुनो", "Help me choose"), wizard), btn(L("कुछ भी दिखाओ", "Surprise me"), () => {
        const list = App.tab === "ready" ? App.ready : App.fillable; App.open(list[Math.floor(Math.random() * list.length)]);
      })));
  }

  async function wizard() {
    const step = (title, options) => App.dialog(title, close => el("div", { className: "choices" }, options.map(([v, t]) => btn(t, () => close(v), "second"))));
    const need = await step(L("तुम्हारे पास क्या है?", "What do you have?"), [["photo", L("एक फोटो", "A photo")], ["file", L("एक फाइल", "A file")], ["", L("सिर्फ़ आइडिया", "Just an idea")]]);
    if (need === undefined) return;
    const list = [...App.ready, ...App.fillable].filter(p => p.need === need), cats = PromptData.categories.filter(c => list.some(p => p.cat === c.id));
    const cat = await step(L("क्या चाहिए?", "What do you want?"), cats.map(c => [c.id, T(c.t)]));
    if (cat === undefined) return;
    const how = await step(L("कैसे करना है?", "How do you want to do it?"), [["ready", L("बस कॉपी करना है", "Just copy")], ["fill", L("थोड़ा बदलना है", "Change it a little")]]);
    if (!how) return;
    f = Object.assign(blank(), { need, cat }); q = "";
    if (location.hash === "#" + how) App.render(); else location.hash = how;
  }

  const countText = n => (n ? L(`${n} प्रॉम्प्ट`, n === 1 ? "1 prompt" : `${n} prompts`) : L("कुछ नहीं मिला। छोटा शब्द लिखो या फिल्टर हटाओ।", "Nothing found. Try a shorter word or clear the filters."));
  const blanks = p => Object.keys(p.s).length > 0;
  const readyList = () => pick([...App.mine().filter(p => !blanks(p)), ...App.ready, ...(q ? App.festive : [])]);
  const fillList = () => pick([...App.mine().filter(blanks), ...App.fillable]);
  const inDays = u => (u.days === 0 ? L("आज", "today") : u.days === 1 ? L("कल", "tomorrow") : L(`${u.days} दिन बाद`, `in ${u.days} days`));

  /* ---------- Just copy ---------- */
  App.views.ready = args => {
    const show = args.get("show"); shown = show || "";
    const list = el("ul", { className: "items", id: "ready-list" }), count = el("p", { className: "count", id: "count", aria: { live: "polite" } });
    let limit = 30;
    const update = () => {
      const found = readyList(); count.textContent = countText(found.length);
      list.replaceChildren(...found.slice(0, limit).map(App.item));
      if (found.length > limit) list.append(el("li", {}, btn(L("और दिखाओ", "Show more"), () => { limit += 30; update(); }, "second")));
    };
    const next = FestivalData.upcoming(new Date())[0], day = App.ofDay(), asked = shown && App.find(shown);
    const main = el("section", { className: "ready" },
      asked && el("ul", { className: "items asked" }, App.item(asked)),
      !asked && el("div", { className: "today" },
        next && el("p", {}, el("strong", { textContent: T(next.f.t) }), " " + inDays(next) + ". ", el("a", { href: "#festivals?f=" + next.f.id, textContent: L("इसके प्रॉम्प्ट देखो", "See its prompts") })),
        el("p", {}, L("आज का प्रॉम्प्ट: ", "Prompt of the day: "), el("a", { href: "#" + (Object.keys(day.s).length ? day.id : "ready?show=" + day.id), textContent: T(day.t) }))),
      el("div", { className: "work-head" }, el("p", { textContent: L("ये पूरे तैयार हैं, कुछ भरना नहीं है। कॉपी करो और ChatGPT, Gemini या Claude में पेस्ट करो।", "These are complete, with nothing to fill in. Copy one and paste it into ChatGPT, Gemini or Claude.") }), App.langButtons(App.render)),
      list);
    const side = browse(update); side.append(count); update();
    return el("div", { className: "two" }, side, main);
  };

  /* ---------- Festivals ---------- */
  App.views.festivals = args => {
    const up = FestivalData.upcoming(new Date()), known = up.map(u => u.f), rest = FestivalData.festivals.filter(x => !known.includes(x));
    const chosen = FestivalData.festivals.find(x => x.id === args.get("f")) || (up[0] && up[0].f) || FestivalData.festivals[0], u = up.find(x => x.f === chosen);
    const when = x => (x.from.getTime() === x.to.getTime() ? App.date(x.from) : App.date(x.from) + L(" या ", " or ") + App.date(x.to));
    const row = (x, info) => el("li", {}, el("a", { href: "#festivals?f=" + x.id, aria: x === chosen ? { current: "true" } : {} }, el("strong", { textContent: T(x.t) }), el("small", { textContent: info })));
    return el("div", { className: "two" },
      el("section", { className: "browse" }, el("h2", { textContent: L("आने वाले त्योहार", "Coming up") }),
        el("ul", { className: "list" }, up.map(x => row(x.f, inDays(x))), rest.map(x => row(x, L("तारीख जल्द", "date to come")))),
        el("p", { className: "count", textContent: L("तारीखें इलाके और चाँद के हिसाब से एक दिन आगे-पीछे हो सकती हैं।", "Dates can shift by a day depending on the region and the moon.") })),
      el("section", { className: "ready", id: "festival" }, el("div", { className: "work-head" }, el("div", {}, el("h2", { textContent: T(chosen.t) }), u && el("p", { className: "need", textContent: (u.days === 0 ? L("आज, ", "Today, ") : "") + when(u) })), App.langButtons(App.render)),
        el("ul", { className: "items" }, App.festive.filter(p => p.fest === chosen.id).map(App.item)),
        el("a", { href: "#ready", className: "go", textContent: L("जन्मदिन, शादी और बाकी मौकों के प्रॉम्प्ट", "Prompts for birthdays, weddings and more"), onclick() { f = Object.assign(blank(), { pack: "occasion" }); q = ""; } })));
  };

  /* ---------- Change and copy ---------- */
  function slotControl(p, key, redraw, changed) {
    const slot = p.s[key], st = stateOf(p), label = E.at(slot.l, App.lang); let c;
    if (slot.o && !(st[key] && st[key].own !== undefined)) {
      c = el("select", {}, slot.o.map((o, i) => el("option", { value: i, textContent: E.at(o, App.lang) })), el("option", { value: "own", textContent: L("अपना लिखो…", "Write your own…") }));
      c.value = (st[key] && st[key].pick) || 0;
      c.onchange = () => { if (c.value === "own") { st[key] = { own: "" }; redraw(key); } else { st[key] = { pick: +c.value }; changed(); } };
    } else {
      c = el("input", { type: "text", value: (st[key] && st[key].own) || "", placeholder: slot.x ? E.at(slot.x, App.lang) : label });
      const size = () => { c.size = Math.max(6, Math.min(40, (c.value || c.placeholder).length)); }; size();
      c.oninput = () => { st[key] = { own: c.value }; size(); c.classList.remove("empty"); changed(); };
      if (slot.o) c.onblur = () => { if (!c.value.trim()) { delete st[key]; redraw(); } }; // emptied: back to the ready choices
    }
    c.classList.add("slot"); c.dataset.slot = key; c.setAttribute("aria-label", label);
    return c;
  }

  function work(p) {
    const st = App.status(), sentence = el("p", { className: "sentence", id: "sentence" }), folds = el("div", { className: "folds" }), better = el("div");
    let job = 0;
    const title = T(p.t), now = () => E.fill(p, stateOf(p), App.lang);
    const changed = () => { job++; App.say(st, ""); better.replaceChildren(); drawFolds(); };
    const redraw = focus => {
      sentence.lang = App.lang;
      sentence.replaceChildren(...E.parts(p[App.lang]).map(x => (x.slot ? slotControl(p, x.slot, redraw, changed) : x.text)));
      changed();
      if (typeof focus === "string") sentence.querySelector(`[data-slot="${CSS.escape(focus)}"]`).focus();
    };
    const finished = () => {
      const { text, missing } = now();
      if (!missing.length) return text;
      const c = sentence.querySelector(`[data-slot="${CSS.escape(missing[0])}"]`); c.classList.add("empty"); c.focus();
      App.say(st, L("पहले यह भरो: ", "Fill this in first: ") + T(p.s[missing[0]].l), true); return "";
    };
    const drawFolds = () => {
      const open = [...folds.children].map(d => d.open);
      folds.replaceChildren(
        App.fold(L("प्रॉम्प्ट की जाँच और गिनती", "Prompt check and word count"), () => App.scoreView(now().text), open[0]),
        App.fold(L("5 अलग वर्ज़न", "5 different versions"), () => {
          const all = E.variants(p, stateOf(p), App.lang, 5);
          return el("ul", { className: "items" }, all.map(v => el("li", {}, el("p", { textContent: v.text }), App.copyButton(L("कॉपी करो", "Copy"), () => { if (now().missing.length) return finished(); return v.text; }, title, p.id, "second"))));
        }, open[1]));
    };
    const speak = App.canListen && Object.values(p.s).some(s => s.x) && btn(L("बोलकर भरो", "Fill by voice"), async () => {
      const key = now().missing[0] || Object.keys(p.s).find(k => p.s[k].x), heard = await App.listen(App.lang, st);
      if (heard) { stateOf(p)[key] = { own: heard }; redraw(key); }
    }, "second");
    const link = () => { const s = E.toLink(stateOf(p)); return p.id + (s ? "?" + s : ""); };
    const box = el("section", { className: "work", id: "work" },
      btn(L("वापस लिस्ट पर", "Back to the list"), () => { location.hash = "fill"; }, "back link"),
      el("div", { className: "work-head" }, el("h2", { id: "name", tabIndex: -1, textContent: title }), el("div", { className: "row" }, App.star(p.id), App.langButtons(App.render))),
      App.needLong(p) && el("p", { className: "need", textContent: App.needLong(p) }),
      App.ownTools(p), sentence,
      el("div", { className: "row" }, App.copyButton(L("प्रॉम्प्ट कॉपी करो", "Copy prompt"), finished, title, p.id), App.improveButton(finished, better, st, () => job), speak),
      App.toNote(), st, better, folds,
      App.fold(L("यह क्यों काम करता है", "Why this works"), () => [el("p", { textContent: T(LearnData.why[p.cat]) }), el("p", { className: "need", textContent: L("इनमें चलेगा: ", "Works in: ") + E.toolsFor(p).join(", ") })]),
      App.fold(L("नमूना और मेरा अनुभव", "Samples and my experience"), () => [App.samples(p, () => now().text), ...App.feedback(p.id)]),
      App.fold(L("मिलते-जुलते प्रॉम्प्ट", "Similar prompts"), () => el("ul", { className: "list" }, E.related(p, App.fillable, 5).map(r => el("li", {}, el("a", { href: "#" + r.id }, el("strong", { textContent: T(r.t) })))))),
      App.more(finished, title, { id: p.id, link, json: () => JSON.stringify({ title, prompt: now().text, choices: Object.fromEntries(Object.keys(p.s).map(k => [E.at(p.s[k].l, App.lang), E.valueOf(p.s[k], stateOf(p)[k], App.lang)])) }, null, 2) }));
    redraw();
    return box;
  }

  App.views.fill = (args, p) => {
    if (p) { current = p; if ([...args].length) states[p.id] = E.fromLink(p, location.hash.split("?").slice(1).join("?")); }
    else if (current.own) current = App.find(current.id) || App.fillable[0]; // it may have been edited or removed
    document.body.classList.toggle("open", !!p);
    const list = el("ul", { className: "list", id: "list" }), count = el("p", { className: "count", id: "count", aria: { live: "polite" } });
    const update = () => {
      const found = fillList(); count.textContent = countText(found.length);
      list.replaceChildren(...found.map(x => el("li", {}, el("a", { href: "#" + x.id, aria: x.id === current.id ? { current: "true" } : {} }, el("strong", { textContent: T(x.t) }), x.own && el("small", { className: "own", textContent: L("मेरा", "Mine") }), App.needText(x) && el("small", { textContent: App.needText(x) })))));
    };
    const side = browse(update); side.append(count, list); update();
    return el("div", { className: "two" }, side, work(current));
  };

  App.scoreView = text => {
    const s = E.score(text), n = E.count(text);
    const tips = { task: L("साफ काम बताया है", "Says what to do"), detail: L("कम से कम 15 शब्द हैं", "Has at least 15 words"), format: L("नतीजे की शक्ल बताई है, जैसे साइज़ या शब्द", "Says what the result looks like, such as size or words"), limits: L("हद बताई है, जैसे क्या नहीं करना", "Sets a limit, such as what not to do"), complete: L("कोई खाली जगह नहीं बची", "No blanks left") };
    return [el("p", {}, el("strong", { textContent: L(`100 में से ${s.points}`, `${s.points} out of 100`) }), L(` (${n.words} शब्द, ${n.letters} अक्षर, लगभग ${n.tokens} टोकन)`, ` (${n.words} words, ${n.letters} characters, about ${n.tokens} tokens)`)),
      el("ul", { className: "checks" }, s.checks.map(c => el("li", { className: c.ok ? "ok" : "no" }, (c.ok ? "✓ " : "✗ ") + tips[c.id])))];
  };

  /* ---------- Samples: a person's own before and after pictures ---------- */
  App.sampleView = (x, onRemove) => {
    const url = b => URL.createObjectURL(b), isVideo = x.after.type.startsWith("video/");
    const pic = (b, alt) => (b.type.startsWith("video/") ? el("video", { src: url(b), controls: true, playsInline: true }) : el("img", { src: url(b), alt }));
    let main;
    if (x.before && !isVideo && !x.before.type.startsWith("video/")) {
      const after = pic(x.after, L("बाद में", "After")), slide = el("input", { type: "range", min: 0, max: 100, value: 50, aria: { label: L("पहले और बाद की तुलना", "Compare before and after") }, oninput() { after.style.clipPath = `inset(0 0 0 ${slide.value}%)`; } });
      after.className = "over"; after.style.clipPath = "inset(0 0 0 50%)";
      main = el("div", {}, el("div", { className: "slider" }, pic(x.before, L("पहले", "Before")), after), slide);
    } else main = isVideo ? pic(x.after) : el("button", { type: "button", className: "pic", title: L("प्रॉम्प्ट कॉपी करो", "Copy the prompt"), onclick() { App.copyText(x.text, x.title, x.prompt).then(ok => { if (ok) note.textContent = L("प्रॉम्प्ट कॉपी हो गया", "Prompt copied"); }); } }, pic(x.after, x.title));
    const note = el("figcaption", { textContent: [x.title, x.ai, App.date(new Date(x.at))].filter(Boolean).join(", ") });
    return el("figure", { className: "sample" }, main, note, el("div", { className: "tools" }, App.copyButton(L("प्रॉम्प्ट कॉपी करो", "Copy prompt"), () => x.text, x.title, x.prompt, "plain"), btn(L("हटाओ", "Remove"), async () => { await Samples.remove(x.id); onRemove(); })));
  };
  App.samples = (p, getText) => {
    const grid = el("div", { className: "samples" }), st = App.status();
    const draw = async () => { const mine = (await Samples.all()).filter(x => x.prompt === p.id); grid.replaceChildren(...mine.map(x => App.sampleView(x, draw))); };
    draw();
    const file = (label, types) => { const i = el("input", { type: "file", accept: types }); return [el("label", {}, el("span", { textContent: label }), i), i]; };
    const [bl, before] = file(L("पहले की फोटो (हो तो)", "Before photo (optional)"), "image/*"), [al, after] = file(L("नतीजा, फोटो या वीडियो", "Result, photo or video"), "image/*,video/*");
    const ai = el("select", { aria: { label: L("किस AI में बना", "Made with") } }, ["ChatGPT", "Gemini", "Claude", L("दूसरा", "Other")].map(x => el("option", { textContent: x })));
    return el("div", {}, p.id === "make-chart" && App.chartSamples(), grid,
      App.fold(L("अपना नतीजा जोड़ो", "Add your own result"), () => [el("p", { className: "need", textContent: L("फोटो इसी फोन में रहेगी, कहीं भेजी नहीं जाएगी।", "Photos stay on this device and are not sent anywhere.") }), bl, al, el("label", {}, el("span", { textContent: L("किस AI में बना", "Made with") }), ai),
        btn(L("सेव करो", "Save"), async () => {
          if (!after.files[0]) return App.say(st, L("पहले नतीजे की फोटो या वीडियो चुनो।", "Choose the result photo or video first."), true);
          try { await Samples.add({ prompt: p.id, title: T(p.t), text: getText(), before: before.files[0] || null, after: after.files[0], ai: ai.value }); } catch { return App.say(st, L("सेव नहीं हुआ। फोन में जगह देखो।", "It was not saved. Check the free space on your device."), true); }
          before.value = after.value = ""; App.say(st, L("इसी फोन में सेव हो गया।", "Saved on this device.")); draw();
        }, "second"), st]));
  };
  // Drawn examples, so people can see which chart is which.
  App.chartSamples = () => {
    const NS = "http://www.w3.org/2000/svg", s = (tag, a) => { const n = document.createElementNS(NS, tag); for (const k in a) n.setAttribute(k, a[k]); return n; };
    const v = [40, 25, 20, 15], cls = ["c1", "c2", "c3", "c4"];
    const chart = (name, draw) => { const g = s("svg", { viewBox: "0 0 120 90", role: "img", "aria-label": name }); draw(g); return el("figure", { className: "sample small" }, g, el("figcaption", { textContent: name })); };
    return el("div", { className: "samples" },
      chart(L("पाई: कुल में हिस्सा", "Pie: share of a total"), g => { let a = -Math.PI / 2; v.forEach((x, i) => { const b = a + x / 100 * 2 * Math.PI, pt = t => `${60 + 40 * Math.cos(t)} ${45 + 40 * Math.sin(t)}`; g.append(s("path", { class: cls[i], d: `M60 45L${pt(a)}A40 40 0 0 1 ${pt(b)}Z` })); a = b; }); }),
      chart(L("बार: चीज़ों की तुलना", "Bar: comparing things"), g => v.forEach((x, i) => g.append(s("rect", { class: "c1", x: 14 + i * 25, y: 82 - x * 1.8, width: 17, height: x * 1.8 })))),
      chart(L("लाइन: समय के साथ बदलाव", "Line: change over time"), g => g.append(s("polyline", { class: "ln", points: "10,70 30,55 50,60 70,35 90,40 110,15" }))));
  };
})();
