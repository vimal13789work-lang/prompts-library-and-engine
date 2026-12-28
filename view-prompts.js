/* Pages: home, the prompt gallery, festivals, and the page of a single prompt. */
(function () {
  const { el, btn, L, T, icon, pic } = App, E = PromptEngine;
  const blank = () => ({ cat: "", need: "any", ai: "", level: "", pack: "", fresh: false });
  let q = "", f = blank(), limit = 24, showFilters = false;
  const states = {};
  const stateOf = p => (states[p.id] = states[p.id] || {});
  const blanks = p => Object.keys(p.s).length > 0;
  const hrefOf = p => "#" + (blanks(p) ? p.id : "ready?show=" + p.id);

  const pick = list => E.search(list, q, f.cat).filter(p => (f.need === "any" || p.need === f.need) && (!f.ai || E.toolsFor(p).includes(f.ai))
    && (!f.level || E.levelOf(p) === f.level) && (!f.pack || p.pack === f.pack) && (!f.fresh || p.isNew));
  const readyList = () => pick([...App.mine().filter(p => !blanks(p)), ...App.ready, ...(q ? App.festive : [])]);
  const fillList = () => pick([...App.mine().filter(blanks), ...App.fillable]);
  const reset = change => { f = Object.assign(blank(), change); q = ""; limit = 24; };
  const inDays = u => (u.days === 0 ? L("आज", "today") : u.days === 1 ? L("कल", "tomorrow") : L(`${u.days} दिन बाद`, `in ${u.days} days`));

  /* ---------- a prompt as a matchbox label ---------- */
  App.card = p => {
    const title = T(p.t), need = App.needText(p);
    return el("article", { className: "card", data: { id: p.id } },
      el("a", { className: "card-art", href: hrefOf(p), aria: { label: title }, tabIndex: -1 }, pic(Art.of(p)),
        p.own && el("span", { className: "tag own", textContent: L("मेरा", "Mine") }), need && el("span", { className: "tag need-tag" }, icon(p.need === "photo" ? "photo" : "file"), need)),
      App.star(p.id),
      el("h3", {}, el("a", { href: hrefOf(p), textContent: title })),
      blanks(p) ? el("a", { className: "second small", href: hrefOf(p) }, icon("sliders"), L("बदलो", "Change")) : App.copyButton(L("कॉपी करो", "Copy"), () => p[App.lang], title, p.id, "main small"));
  };
  const cards = (list, cls) => el("div", { className: cls || "grid" }, list.map(App.card));
  const row = (title, list, href, more) => el("section", { className: "row-block" }, el("div", { className: "row-head" }, el("h2", { textContent: title }), href && el("a", { href, onclick: more, textContent: L("सब देखो", "See all") })), cards(list, "strip"));
  const catTiles = () => el("div", { className: "tiles six" }, PromptData.categories.map(c => el("a", { className: "tile", href: "#ready", onclick() { reset({ cat: c.id }); } }, pic(Art.category(c.id)), el("strong", { textContent: T(c.t) }))));

  const searchBox = (onType, st) => {
    const input = el("input", { id: "search", type: "search", autocomplete: "off", value: q, placeholder: L("क्या बनाना है?", "What do you want to make?"), aria: { label: L("प्रॉम्प्ट ढूँढो", "Search prompts") }, oninput() { onType(input.value); } });
    return el("div", { className: "search" }, icon("search"), input, App.canListen && el("button", { type: "button", className: "icon-btn", title: L("बोलकर ढूँढो", "Search by voice"), aria: { label: L("बोलकर ढूँढो", "Search by voice") }, async onclick() { const heard = await App.listen(App.ui, st); if (heard) { input.value = heard; onType(heard); } } }, icon("mic")));
  };

  /* ---------- home ---------- */
  App.views.home = () => {
    const next = FestivalData.upcoming(new Date())[0], fest = App.festive.filter(p => p.fest === next.f.id), st = App.status(), day = App.ofDay();
    const go = () => { limit = 24; if (location.hash === "#ready") App.render(); else location.hash = "ready"; };
    const box = searchBox(v => { q = v; }, st), input = box.querySelector("input");
    input.value = ""; input.onkeydown = e => { if (e.key === "Enter") { f = blank(); q = input.value; go(); } };
    const words = [["बूढ़ा", "old"], ["रील", "reel"], ["पाई चार्ट", "pie chart"], ["जन्मदिन", "birthday"], ["शादी", "wedding"]];
    const hero = el("section", { className: "hero" },
      el("div", { className: "hero-text" },
        el("h1", {}, L(["कॉपी करो,", "पेस्ट करो,", "तस्वीर तैयार।"], ["Copy it,", "paste it,", "picture ready."]).flatMap(x => [el("span", { textContent: x }), " "])),
        el("p", { textContent: L(`फोटो, वीडियो, गेम, चार्ट और लिखने के ${App.total()} तैयार प्रॉम्प्ट। ChatGPT, Gemini और Claude के लिए।`, `${App.total()} ready prompts for photos, video, games, charts and writing. For ChatGPT, Gemini and Claude.`) }),
        el("div", { className: "hero-search" }, box, btn(L("ढूँढो", "Search"), () => { f = blank(); q = input.value; go(); }, "main")), st,
        el("div", { className: "hero-words" }, words.map(w => btn(T(w), () => { f = blank(); q = T(w); go(); }, "ghost")))),
      el("div", { className: "hero-art" }, el("div", { className: "fan" }, [fest[1], fest[2], fest[0]].map(p => el("a", { href: hrefOf(p), aria: { label: T(p.t) } }, pic(Art.of(p))))),
        el("a", { className: "hero-note", href: "#festivals?f=" + next.f.id }, el("strong", { textContent: T(next.f.t) }), " " + inDays(next))));
    App.paint(hero, Art.ink(fest[0]));
    const picks = ["o-birthday", "r-age-change-", "r-restore-", "o-wedding-card", "r-photo-style-32", "r-photo-to-video-", "o-morning", "r-make-chart-eachcategorysshareofthetotal", "r-game-prop-awoodentreasurechest", "o-monsoon"].map(App.find).filter(Boolean);
    const change = ["age-change", "logo", "thumbnail", "outfit", "reel-script", "travel-plan", "shop-offer", "game-character", "resume", "room-design"].map(App.find).filter(Boolean);
    return el("div", { className: "home" }, hero, catTiles(),
      row(T(next.f.t) + L(" के लिए", " prompts"), fest, "#festivals?f=" + next.f.id),
      row(L("बस कॉपी करो", "Just copy"), picks, "#ready", () => reset()),
      row(L("अपने हिसाब से बदलो", "Make it yours"), change, "#fill", () => reset()),
      el("section", { className: "row-block" }, el("div", { className: "row-head" }, el("h2", { textContent: L("तुम क्या करते हो?", "What do you do?") })),
        el("div", { className: "tiles packs" }, PackData.packs.map(k => { const first = [...App.fillable, ...App.ready].find(p => p.pack === k.id); return el("a", { className: "tile wide", href: k.id === "occasion" ? "#ready" : "#fill", onclick() { reset({ pack: k.id }); } }, pic(Art.of(first)), el("strong", { textContent: T(k.t) })); }))),
      el("section", { className: "doors" }, [["build", L("अपना प्रॉम्प्ट बनाओ", "Build your own"), L("पाँच सवालों के जवाब दो, प्रॉम्प्ट बन जाएगा।", "Answer five questions and the prompt writes itself.")], ["ai", L("AI से करो", "Use AI"), L("अपनी key जोड़ो, फिर यहीं प्रॉम्प्ट सुधारो और चलाओ।", "Connect your key, then improve and run prompts here.")], ["learn", L("लिखना सीखो", "Learn to write them"), L("6 छोटे पाठ, क्विज़ और रोज़ का चैलेंज।", "Six short lessons, a quiz and a daily challenge.")]]
        .map(([id, t, d]) => el("a", { className: "door", href: "#" + id }, pic(Art.extra(id)), el("span", {}, el("strong", { textContent: t }), el("span", { textContent: d }))))),
      el("p", { className: "day-line" }, L("आज का प्रॉम्प्ट: ", "Prompt of the day: "), el("a", { href: hrefOf(day), textContent: T(day.t) })));
  };

  /* ---------- gallery ---------- */
  async function wizard() {
    const step = (title, options) => App.dialog(title, close => el("div", { className: "choices" }, options.map(([v, t]) => btn(t, () => close(v), "second"))));
    const need = await step(L("तुम्हारे पास क्या है?", "What do you have?"), [["photo", L("एक फोटो", "A photo")], ["file", L("एक फाइल", "A file")], ["", L("सिर्फ़ आइडिया", "Just an idea")]]);
    if (need === undefined) return;
    const list = [...App.ready, ...App.fillable].filter(p => p.need === need), cats = PromptData.categories.filter(c => list.some(p => p.cat === c.id));
    const cat = await step(L("क्या चाहिए?", "What do you want?"), cats.map(c => [c.id, T(c.t)]));
    if (cat === undefined) return;
    const how = await step(L("कैसे करना है?", "How do you want to do it?"), [["ready", L("बस कॉपी करना है", "Just copy")], ["fill", L("थोड़ा बदलना है", "Change it a little")]]);
    if (!how) return;
    reset({ need, cat });
    if (location.hash === "#" + how) App.render(); else location.hash = how;
  }


  function gallery(kind) {
    const st = App.status(), grid = el("div", { className: "grid", id: "grid" }), count = el("p", { className: "count", id: "count", aria: { live: "polite" } }), foot = el("div", { className: "more-row" });
    const list = () => (kind === "ready" ? readyList() : fillList());
    const update = () => {
      const found = list(); count.textContent = found.length ? L(`${found.length} प्रॉम्प्ट`, found.length === 1 ? "1 prompt" : `${found.length} prompts`) : "";
      grid.replaceChildren(...(found.length ? found.slice(0, limit).map(App.card) : [el("div", { className: "nothing" }, pic(Art.extra("empty")), el("p", { textContent: L("कुछ नहीं मिला। छोटा शब्द लिखो या फिल्टर हटाओ।", "Nothing found. Try a shorter word or clear the filters.") }), btn(L("फिल्टर हटाओ", "Clear filters"), () => { reset(); App.render(); }, "second"))]));
      foot.replaceChildren(...(found.length > limit ? [btn(L("और दिखाओ", "Show more"), () => { limit += 24; update(); }, "second")] : []));
    };
    const change = () => { limit = 24; update(); };
    const cats = el("div", { className: "cats", aria: { role: "group", label: L("कैटेगरी", "Categories") } });
    const drawCats = () => cats.replaceChildren(...[{ id: "", t: ["सभी", "All"] }, ...PromptData.categories].map(c => el("button", { type: "button", aria: { pressed: c.id === f.cat }, onclick() { f.cat = c.id; drawCats(); change(); } }, c.id && pic(Art.category(c.id)), el("span", { textContent: T(c.t) }))));
    drawCats();
    const any = L("कोई भी", "Any");
    const choose = (label, key, options) => { const s = el("select", { onchange() { f[key] = s.value; change(); } }, options.map(([v, t]) => el("option", { value: v, textContent: t }))); s.value = f[key]; return el("label", {}, el("span", { textContent: label }), s); };
    const on = () => ["need", "ai", "level", "pack"].filter(k => f[k] && f[k] !== "any").length + (f.fresh ? 1 : 0);
    const filters = el("div", { className: "filters", id: "filters", hidden: !(showFilters || on()) },
      choose(L("किसके लिए", "Made for"), "pack", [["", any], ...PackData.packs.map(p => [p.id, T(p.t)])]),
      choose(L("क्या लगेगा", "What it needs"), "need", [["any", any], ["", L("सिर्फ़ टेक्स्ट", "Text only")], ["photo", L("फोटो", "A photo")], ["file", L("फाइल", "A file")]]),
      choose(L("कौन सा AI", "Which AI"), "ai", [["", any], ["ChatGPT", "ChatGPT"], ["Gemini", "Gemini"], ["Claude", "Claude"]]),
      choose(L("लेवल", "Level"), "level", [["", any], ["easy", L("आसान", "Easy")], ["advanced", L("ज़्यादा विकल्प वाला", "More choices")]]),
      el("label", { className: "check" }, el("input", { type: "checkbox", checked: f.fresh, onchange(e) { f.fresh = e.target.checked; change(); } }), L("सिर्फ़ नए", "Only new")),
      btn(L("फिल्टर हटाओ", "Clear filters"), () => { reset(); showFilters = true; App.render(); }),
      btn(L("यह लिस्ट डाउनलोड करो", "Download this list"), () => App.download("prompts.csv", App.csv([[L("नाम", "Title"), L("प्रॉम्प्ट", "Prompt")], ...list().map(p => [T(p.t), blanks(p) ? E.fill(p, stateOf(p), App.lang).text : p[App.lang]])]), "text/csv;charset=utf-8")));
    const tool = (name, text, run, extra) => el("button", Object.assign({ type: "button", className: "tool", onclick: run }, extra), icon(name), text);
    const filterBtn = tool("sliders", L("फिल्टर", "Filters"), () => { showFilters = filters.hidden; filters.hidden = !filters.hidden; filterBtn.setAttribute("aria-expanded", !filters.hidden); }, { aria: { expanded: !filters.hidden, controls: "filters" } });
    update();
    return el("div", { className: "gallery" },
      el("div", { className: "seg", aria: { role: "group", label: L("किस तरह के प्रॉम्प्ट", "Kind of prompt") } }, [["ready", L("सीधे कॉपी करो", "Just copy")], ["fill", L("बदलकर कॉपी करो", "Change and copy")]].map(([id, t]) => el("a", { href: "#" + id, textContent: t, aria: id === kind ? { current: "true" } : {}, onclick() { limit = 24; } }))),
      searchBox(v => { q = v; change(); }, st), st, cats,
      el("div", { className: "toolbar" }, count, filterBtn, tool("wand", L("मेरे लिए चुनो", "Help me choose"), wizard), tool("dice", L("कुछ भी दिखाओ", "Surprise me"), () => { const all = kind === "ready" ? App.ready : App.fillable; App.open(all[Math.floor(Math.random() * all.length)]); }),
        tool("plus", L("नया प्रॉम्प्ट जोड़ो", "Add a new prompt"), () => App.addPrompt())), filters, grid, foot);
  }

  /* ---------- one prompt ---------- */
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

  function detail(p) {
    const st = App.status(), has = blanks(p), folds = el("div", { className: "folds" }), better = el("div"), title = T(p.t);
    const words = el("p", { className: has ? "sentence" : "sentence plain-text", id: "sentence" });
    let job = 0;
    const now = () => (has ? E.fill(p, stateOf(p), App.lang) : { text: p[App.lang], missing: [] });
    const drawFolds = () => {
      const open = [...folds.children].map(d => d.open);
      folds.replaceChildren(App.fold(L("प्रॉम्प्ट की जाँच और गिनती", "Prompt check and word count"), () => App.scoreView(now().text), open[0]),
        ...(has ? [App.fold(L("5 अलग वर्ज़न", "5 different versions"), () => el("ul", { className: "items" }, E.variants(p, stateOf(p), App.lang, 5).map(v => el("li", {}, el("p", { textContent: v.text }), App.copyButton(L("कॉपी करो", "Copy"), () => (now().missing.length ? finished() : v.text), title, p.id, "second small")))), open[1])] : []));
    };
    const changed = () => { job++; App.say(st, ""); better.replaceChildren(); drawFolds(); };
    const redraw = focus => {
      words.lang = p.own ? "" : App.lang;
      words.replaceChildren(...(has ? E.parts(p[App.lang]).map(x => (x.slot ? slotControl(p, x.slot, redraw, changed) : x.text)) : [p[App.lang]]));
      changed();
      if (typeof focus === "string") words.querySelector(`[data-slot="${CSS.escape(focus)}"]`).focus();
    };
    const finished = () => {
      const { text, missing } = now();
      if (!missing.length) return text;
      const c = words.querySelector(`[data-slot="${CSS.escape(missing[0])}"]`); c.classList.add("empty"); c.focus();
      App.say(st, L("पहले यह भरो: ", "Fill this in first: ") + T(p.s[missing[0]].l), true); return "";
    };
    const speak = App.canListen && Object.values(p.s).some(s => s.x) && btn(L("बोलकर भरो", "Fill by voice"), async () => {
      const key = now().missing[0] || Object.keys(p.s).find(k => p.s[k].x), heard = await App.listen(App.lang, st);
      if (heard) { stateOf(p)[key] = { own: heard }; redraw(key); }
    }, "second");
    const link = () => { if (!has) return "ready?show=" + p.id; const s = E.toLink(stateOf(p)); return p.id + (s ? "?" + s : ""); };
    const pack = p.pack && PackData.packs.find(k => k.id === p.pack), cat = PromptData.categories.find(c => c.id === p.cat);
    const art = el("div", { className: "detail-art" }, pic(Art.of(p))); App.paint(art, Art.ink(p));
    const more = p.fest ? App.festive.filter(x => x.fest === p.fest && x !== p) : E.related(p, has ? App.fillable : [...App.ready, ...App.fillable], 5);
    redraw();
    return el("div", { className: "detail" },
      el("a", { className: "back", href: p.fest ? "#festivals?f=" + p.fest : has ? "#fill" : "#ready" }, icon("back"), p.fest ? L("त्योहार पर वापस", "Back to the festival") : L("सभी प्रॉम्प्ट", "All prompts")),
      el("div", { className: "detail-top" }, art,
        el("section", { className: "work", id: "work" },
          el("div", { className: "work-head" }, el("h1", { id: "name", tabIndex: -1, textContent: title }), App.star(p.id)),
          el("p", { className: "facts" }, p.own && el("span", { textContent: L("मेरा जोड़ा", "Added by me") }), cat && el("span", { textContent: T(cat.t) }), pack && el("span", { textContent: T(pack.t) }), el("span", { textContent: L("चलेगा: ", "Works in: ") + E.toolsFor(p).join(", ") })),
          el("div", { className: "prompt-box" }, el("div", { className: "prompt-bar" }, el("span", { textContent: has ? L("पीली जगह बदलो", "Change the yellow parts") : L("पूरा तैयार, कुछ भरना नहीं है", "Complete, nothing to fill in") }), App.langButtons(App.render)), words),
          el("div", { className: "row" }, App.copyButton(L("प्रॉम्प्ट कॉपी करो", "Copy prompt"), finished, title, p.id, "main big"), App.improveButton(finished, better, st, () => job), speak),
          App.toNote(), st, App.needLong(p) && el("p", { className: "note" }, icon(p.need === "photo" ? "photo" : "file"), App.needLong(p)), App.ownTools(p), better,
          App.more(finished, title, { id: p.id, link, json: has ? () => JSON.stringify({ title, prompt: now().text, choices: Object.fromEntries(Object.keys(p.s).map(k => [E.at(p.s[k].l, App.lang), E.valueOf(p.s[k], stateOf(p)[k], App.lang)])) }, null, 2) : null }),
          folds,
          App.fold(L("नमूना और मेरा अनुभव", "Samples and my experience"), () => [App.samples(p, () => now().text), ...App.feedback(p.id)]),
          App.fold(L("यह क्यों काम करता है", "Why this works"), () => el("p", { textContent: T(LearnData.why[p.cat] || LearnData.why.write) })))),
      more.length > 0 && row(L("ऐसे ही और", "More like this"), more));
  }
  App.views.ready = args => { const p = args.get("show") && App.find(args.get("show")); return p ? detail(p) : gallery("ready"); };
  App.views.fill = (args, p) => { if (!p) return gallery("fill"); if (blanks(p) && [...args].length) states[p.id] = E.fromLink(p, location.hash.split("?").slice(1).join("?")); return detail(p); };

  /* ---------- festivals ---------- */
  App.views.festivals = args => {
    const up = FestivalData.upcoming(new Date()), known = up.map(u => u.f), rest = FestivalData.festivals.filter(x => !known.includes(x));
    const chosen = FestivalData.festivals.find(x => x.id === args.get("f")) || known[0] || FestivalData.festivals[0], u = up.find(x => x.f === chosen), list = App.festive.filter(p => p.fest === chosen.id);
    const when = x => (x.from.getTime() === x.to.getTime() ? App.date(x.from) : App.date(x.from) + L(" या ", " or ") + App.date(x.to));
    const banner = el("section", { className: "fest", id: "festival" }, el("div", { className: "fest-art" }, pic(Art.festival(chosen.id))), el("div", {}, el("h1", { textContent: T(chosen.t) }), el("p", { textContent: u ? (u.days ? when(u) + ", " + inDays(u) : L("आज, ", "Today, ") + when(u)) : L("तारीख जल्द", "Date to come") }), App.langButtons(App.render)));
    App.paint(banner, Art.ink(list[0]));
    const tile = (x, info) => el("a", { className: "tile", href: "#festivals?f=" + x.id, aria: x === chosen ? { current: "true" } : {} }, pic(Art.festival(x.id)), el("strong", { textContent: T(x.t) }), el("small", { textContent: info }));
    return el("div", {}, banner, cards(list, "grid four"),
      el("section", { className: "row-block" }, el("div", { className: "row-head" }, el("h2", { textContent: L("आने वाले त्योहार", "Coming up") }), el("a", { href: "#ready", textContent: L("जन्मदिन, शादी और बाकी मौके", "Birthdays, weddings and more"), onclick() { reset({ pack: "occasion" }); } })),
        el("div", { className: "tiles fests" }, up.map(x => tile(x.f, inDays(x))), rest.map(x => tile(x, L("तारीख जल्द", "Date to come")))),
        el("p", { className: "count", textContent: L("तारीखें इलाके और चाँद के हिसाब से एक दिन आगे-पीछे हो सकती हैं।", "Dates can shift by a day depending on the region and the moon.") })));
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
