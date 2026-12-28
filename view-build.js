/* Tab: "Build your own prompt". */
(function () {
  const { el, btn, L, T, $ } = App, E = PromptEngine, { looks, lengths } = LookData;
  let cat = "photo", build = E.startBuild(BuilderData.photo), lookPicks = {};
  const LOOK_CATS = ["photo", "image", "video", "game"];

  App.views.build = () => {
    const preset = BuilderData[cat], lang = App.lang, st = App.status(), better = el("div"), check = el("div"); let job = 0;
    const preview = el("div", { className: "preview", id: "preview", lang });
    const compose = () => {
      build.look = LOOK_CATS.includes(cat) ? Object.entries(lookPicks).map(([k, i]) => looks[k].o[i]) : [];
      return E.compose(preset, build, lang);
    };
    const refresh = () => { job++; preview.textContent = compose().text; App.say(st, ""); better.replaceChildren(); check.replaceChildren(App.fold(L("प्रॉम्प्ट की जाँच और गिनती", "Prompt check and word count"), () => App.scoreView(compose().text), check.firstChild && check.firstChild.open)); };
    const finished = () => {
      const { text, missing } = compose();
      if (missing.length) { $("b-action").classList.add("empty"); $("b-action").focus(); App.say(st, L("पहले एक्शन भरो: क्या करना है?", "Fill in the action first: what should it do?"), true); return ""; }
      if (!Store.data.history.some(h => h.text === text)) Store.add("history", { title: E.partOf(preset, build, "action", lang).slice(0, 60), text }, 30);
      return text;
    };
    const labels = { role: L("रोल: AI कौन बने?", "Role: who should the AI be?"), context: L("कॉन्टेक्स्ट: पीछे की बात क्या है?", "Context: what is the background?"), action: L("एक्शन: क्या करना है?", "Action: what should it do?"), output: L("आउटपुट: नतीजा कैसा चाहिए?", "Output: what should the result look like?") };
    const rows = [el("div", { className: "part", aria: { role: "group", label: L("किस बारे में है?", "What is it about?") } }, el("span", { textContent: L("किस बारे में है?", "What is it about?") }), el("div", { className: "pics", id: "about" }, PromptData.categories.map(c =>
      el("button", { type: "button", data: { cat: c.id }, aria: { pressed: c.id === cat }, onclick() { cat = c.id; build = E.startBuild(BuilderData[cat], build); lookPicks = {}; App.render(); $("about").querySelector("[aria-pressed=true]").focus({ preventScroll: true }); } }, App.pic(Art.category(c.id)), T(c.t)))))];
    for (const key of ["role", "context", "action", "output"]) {
      const picks = key === "context" ? [] : preset[key];
      const input = el("input", { type: "text", id: "b-" + key, lang, value: E.partOf(preset, build, key, lang), oninput() { build[key] = { own: input.value }; input.classList.remove("empty"); mark(); refresh(); } });
      if (key === "context") input.placeholder = L("जैसे: ", "For example: ") + E.at(preset.context, lang);
      const chips = picks.map((pair, i) => el("button", { type: "button", lang, textContent: E.at(pair, lang), onclick() { build[key] = { pick: i }; input.value = E.at(pair, lang); input.classList.remove("empty"); mark(); refresh(); } }));
      const mark = () => chips.forEach((c, i) => c.setAttribute("aria-pressed", !!build[key] && build[key].pick === i));
      mark();
      rows.push(el("div", { className: "part" }, el("label", { htmlFor: input.id, textContent: labels[key] }), input, el("div", { className: "chips" }, chips)));
    }
    const line = (key, label, hint) => { const i = el("input", { type: "text", lang, value: build[key], placeholder: hint, aria: { label }, oninput() { build[key] = i.value; refresh(); } }); return i; };
    rows.push(el("fieldset", { className: "part" }, el("legend", { textContent: L("कंस्ट्रेंट्स: किन बातों का ध्यान रखे?", "Constraints: what must it respect?") }),
      preset.rules.map((pair, i) => el("label", { className: "check", lang }, el("input", { type: "checkbox", checked: build.rules.includes(i), onchange(e) { build.rules = preset.rules.map((_, n) => n).filter(n => (n === i ? e.target.checked : build.rules.includes(n))); refresh(); } }), E.at(pair, lang))),
      line("ownRule", L("अपनी शर्त", "Your own rule"), L("अपनी शर्त जोड़ो", "Add your own rule"))));

    const extras = () => {
      const out = [];
      if (LOOK_CATS.includes(cat)) for (const [key, x] of Object.entries(looks)) {
        const chips = x.o.map((pair, i) => el("button", { type: "button", lang, onclick() { if (lookPicks[key] === i) delete lookPicks[key]; else lookPicks[key] = i; mark(); refresh(); } },
          x.swatch && el("span", { className: "swatch" }, x.swatch[i].map(c => { const s = el("i"); s.style.background = c; return s; })), E.at(pair, lang)));
        const mark = () => chips.forEach((c, i) => c.setAttribute("aria-pressed", lookPicks[key] === i)); mark();
        out.push(el("div", { className: "part", aria: { role: "group", label: T(x.l) } }, el("span", { textContent: T(x.l) }), el("div", { className: "chips" }, chips)));
      }
      const len = el("select", { onchange() { const l = lengths[len.value]; build.length = l[2] ? [l[2], l[3]] : null; refresh(); } }, lengths.map((l, i) => el("option", { value: i, textContent: L(l[0], l[1]) })));
      len.value = Math.max(0, lengths.findIndex(l => build.length && l[2] === build.length[0]));
      out.push(el("label", { className: "part" }, el("span", { textContent: L("जवाब की लंबाई", "Length of the answer") }), len),
        el("label", { className: "part" }, el("span", { textContent: L("क्या नहीं चाहिए", "What to avoid") }), line("avoid", L("क्या नहीं चाहिए", "What to avoid"), L("जैसे: धुंधला चेहरा, ज़्यादा चमक", "For example: blurry face, too much shine"))),
        el("label", { className: "part" }, el("span", { textContent: L("एक उदाहरण", "One example") }), line("example", L("एक उदाहरण", "One example"), L("जैसा नतीजा चाहिए, उसका नमूना लिखो", "Write a sample of the result you want"))));
      return out;
    };
    const usedExtras = Object.keys(lookPicks).length || build.length || build.avoid || build.example;

    const node = el("div", { className: "single" }, App.head("build", L("अपना प्रॉम्प्ट बनाओ", "Build your own prompt"), L("पाँच हिस्से भरो, प्रॉम्प्ट अपने आप बनता जाएगा। सिर्फ़ एक्शन भरना ज़रूरी है।", "Fill in the five parts and the prompt writes itself. Only the action is required."), App.langButtons(App.render)), el("section", { className: "work" },
      
      el("div", { className: "builder" }, rows,
        App.fold(LOOK_CATS.includes(cat) ? L("कैमरा, रोशनी, स्टाइल, रंग और बाकी विकल्प", "Camera, light, style, colours and more") : L("लंबाई, उदाहरण और बाकी विकल्प", "Length, example and more"), extras, usedExtras),
        el("h3", { textContent: L("तैयार प्रॉम्प्ट", "Your prompt") }), preview),
      el("div", { className: "row" }, App.copyButton(L("प्रॉम्प्ट कॉपी करो", "Copy prompt"), finished, L("मेरा बनाया प्रॉम्प्ट", "My own prompt"), "", "main big"), App.improveButton(finished, better, st, () => job),
        btn(L("सेव करो", "Save"), () => { const text = finished(); if (text) { Store.add("saved", { title: E.partOf(preset, build, "action", lang).slice(0, 60), text }); App.say(st, L("“मेरा” टैब में सेव हो गया।", "Saved in the Mine tab.")); } }, "second")),
      App.toNote(), st, better, check,
      App.fold(L("पुराने वर्ज़न", "Earlier versions"), () => (Store.data.history.length ? el("ul", { className: "items" }, Store.data.history.map(h => el("li", {}, el("small", { textContent: new Date(h.at).toLocaleString(App.ui === "hi" ? "hi-IN" : "en-IN") }), el("p", { textContent: h.text }), App.copyButton(L("कॉपी करो", "Copy"), () => h.text, h.title, "", "second"))))
        : el("p", { textContent: L("कॉपी या सेव किए गए प्रॉम्प्ट यहाँ दिखेंगे।", "Prompts you copy or save will show here.") }))),
      App.more(finished, L("मेरा बनाया प्रॉम्प्ट", "My own prompt"), { json: () => { compose(); return E.asJson(preset, build, lang); } })));
    refresh();
    return node;
  };
})();
