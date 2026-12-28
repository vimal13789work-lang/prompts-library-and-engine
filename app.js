(function () {
  const { categories, prompts } = PromptData;
  const B = BuilderData;
  const E = PromptEngine;
  const readyPrompts = E.expand(ReadyData, prompts);
  const $ = id => document.getElementById(id);
  const TEXT = {
    title: ["AI से काम करवाने के तैयार प्रॉम्प्ट", "Ready prompts for getting things done with AI"],
    tabFill: ["बदलकर कॉपी करो", "Change and copy"], tabReady: ["सीधे कॉपी करो", "Just copy"],
    readyHelp: ["ये पूरे तैयार हैं, कुछ भरना नहीं है। कॉपी करो और ChatGPT, Gemini या Claude में पेस्ट करो।", "These are complete, with nothing to fill in. Copy one and paste it into ChatGPT, Gemini or Claude."],
    copyShort: ["कॉपी करो", "Copy"], copiedShort: ["कॉपी हो गया", "Copied"],
    page: ["प्रॉम्प्ट लाइब्रेरी", "Prompt library"],
    other: ["English", "हिंदी"], search: ["क्या बनाना है?", "What do you want to make?"],
    all: ["सभी", "All"], back: ["वापस लिस्ट पर", "Back to the list"],
    copy: ["प्रॉम्प्ट कॉपी करो", "Copy prompt"], open: ["फिर यहाँ पेस्ट करो:", "Then paste it in:"],
    copied: ["प्रॉम्प्ट कॉपी हो गया।", "Prompt copied."],
    fail: ["कॉपी नहीं हो पाया। प्रॉम्प्ट नीचे चुना हुआ है, खुद कॉपी कर लो।", "Copying was blocked. The prompt is selected below, copy it yourself."],
    fillIn: ["पहले यह भरो: ", "Fill this in first: "], own: ["अपना लिखो…", "Write your own…"],
    none: ["कुछ नहीं मिला। छोटा शब्द लिखो या “सभी” चुनो।", "Nothing found. Try a shorter word or choose “All”."],
    photo: ["इसके साथ अपनी फोटो लगानी होगी। किसी और की फोटो हो तो पहले उनसे पूछ लो।", "Attach your photo with this prompt. If it shows someone else, ask them first."],
    file: ["इसके साथ अपनी फाइल लगानी होगी।", "Attach your file with this prompt."],
    build: ["अपना प्रॉम्प्ट बनाओ", "Build your own prompt"],
    buildHelp: ["पाँच हिस्से भरो, प्रॉम्प्ट अपने आप बनता जाएगा। सिर्फ़ एक्शन भरना ज़रूरी है।", "Fill in the five parts and the prompt writes itself. Only the action is required."],
    about: ["किस बारे में है?", "What is it about?"], result: ["तैयार प्रॉम्प्ट", "Your prompt"],
    role: ["रोल: AI कौन बने?", "Role: who should the AI be?"],
    context: ["कॉन्टेक्स्ट: पीछे की बात क्या है?", "Context: what is the background?"],
    action: ["एक्शन: क्या करना है?", "Action: what should it do?"],
    output: ["आउटपुट: नतीजा कैसा चाहिए?", "Output: what should the result look like?"],
    rules: ["कंस्ट्रेंट्स: किन बातों का ध्यान रखे?", "Constraints: what must it respect?"],
    ownRule: ["अपनी शर्त जोड़ो", "Add your own rule"], eg: ["जैसे: ", "For example: "],
    connect: ["Connect with Google Gemini", "Connect with Google Gemini"], connected: ["Gemini जुड़ा है", "Gemini connected"],
    gTitle: ["अपना Google Gemini जोड़ो", "Connect your own Google Gemini"], close: ["बंद करो", "Close"],
    gOpen: ["Google AI Studio का पेज खोलो", "Open the Google AI Studio page"],
    gSteps: [["और अपने Google अकाउंट से साइन इन करो।", "“Create API key” पर क्लिक करो।", "जो key बने उसे कॉपी करो।", "वापस यहाँ आकर नीचे पेस्ट करो।"],
      ["and sign in with your Google account.", "Click “Create API key”.", "Copy the key it creates.", "Come back here and paste it below."]],
    gKey: ["अपनी API key यहाँ पेस्ट करो", "Paste your API key here"], gSave: ["जोड़ो", "Connect"],
    gRemember: ["इस ब्राउज़र में याद रखो। दूसरे लोग भी यह फोन या कंप्यूटर चलाते हों तो मत चुनो।", "Remember in this browser. Leave this off on a shared phone or computer."],
    gForget: ["key हटाओ", "Remove key"], gChecking: ["key जाँच रहे हैं…", "Checking the key…"],
    gDone: ["Gemini जुड़ गया। अब किसी भी प्रॉम्प्ट पर “AI से सुधारो” दबाओ।", "Gemini is connected. Press “Improve with AI” on any prompt."],
    gGone: ["key इस ब्राउज़र से हट गई।", "The key was removed from this browser."],
    gNote: ["key हमारे पास नहीं आती, आपके ब्राउज़र से सीधे Google को जाती है। मुफ़्त इस्तेमाल की लिमिट Google तय करता है। मुफ़्त प्लान में भेजा गया टेक्स्ट Google अपने प्रोडक्ट सुधारने में इस्तेमाल कर सकता है, इसलिए निजी जानकारी मत भेजो।",
      "We never receive your key; it goes from your browser straight to Google. Google sets the free usage limit. On the free plan Google may use the text you send to improve its products, so do not send private information."],
    improve: ["AI से सुधारो", "Improve with AI"], improving: ["Gemini प्रॉम्प्ट सुधार रहा है…", "Gemini is improving the prompt…"],
    better: ["सुधरा हुआ प्रॉम्प्ट", "Improved prompt"], betterDone: ["प्रॉम्प्ट सुधर गया। पढ़ लो, चाहो तो बदल लो।", "Your improved prompt is ready. Read it and edit it if you like."],
    betterCopy: ["सुधरा हुआ कॉपी करो", "Copy improved prompt"],
    errKey: ["Google ने यह key नहीं मानी। पूरी key दोबारा कॉपी करके पेस्ट करो।", "Google did not accept this key. Copy the whole key again and paste it."],
    errLimit: ["आपकी मुफ़्त लिमिट अभी पूरी हो गई है। थोड़ी देर बाद कोशिश करो।", "You have reached your free limit for now. Try again later."],
    errBusy: ["Gemini अभी व्यस्त है। एक मिनट बाद कोशिश करो।", "Gemini is busy. Try again in a minute."],
    errNetwork: ["Google तक नहीं पहुँच पाए। इंटरनेट देखो और फिर कोशिश करो।", "Could not reach Google. Check your internet and try again."],
    errEmpty: ["Gemini ने कोई जवाब नहीं दिया। प्रॉम्प्ट थोड़ा बदलकर कोशिश करो।", "Gemini gave no answer. Change the prompt a little and try again."],
    errOther: ["Gemini से प्रॉम्प्ट नहीं सुधर पाया। थोड़ी देर बाद कोशिश करो।", "Gemini could not improve the prompt. Try again later."],
    needPhoto: ["फोटो चाहिए", "Needs a photo"], needFile: ["फाइल चाहिए", "Needs a file"]
  };

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* private window */ } }
  };
  const okLang = v => (v === "en" ? "en" : "hi");
  let ui = okLang(store.get("ui")), lang = okLang(store.get("prompt-lang") || ui);
  let cat = "", current = prompts[0];
  let tab = "fill", building = false, buildCat = "photo", build = E.startBuild(B.photo);
  const states = {}; // what the person filled in, per prompt, for this visit
  const T = k => E.at(TEXT[k], ui);
  const stateOf = p => (states[p.id] = states[p.id] || {});

  function el(tag, props, ...kids) {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids);
    return n;
  }
  // say("") means the prompt changed, so an older improved version no longer belongs to it.
  let job = 0;
  function say(text, bad) {
    if (!text) { job++; $("better").hidden = true; $("improve").disabled = false; }
    $("status").textContent = text; $("status").className = "status" + (bad ? " bad" : "");
  }

  function drawChrome() {
    document.documentElement.lang = ui;
    document.title = T("page");
    $("title").textContent = T("title");
    $("ui-lang").textContent = T("other");
    $("ui-lang").lang = ui === "hi" ? "en" : "hi";
    $("ready-help").textContent = T("readyHelp");
    $("tabs").replaceChildren(...[["fill", "tabFill"], ["ready", "tabReady"], ["build", "build"]].map(([id, key]) => {
      const a = el("a", { href: "#" + id, textContent: T(key) });
      if (id === tab) a.setAttribute("aria-current", "page");
      return a;
    }));
    drawGemini();
    $("search-label").textContent = T("search");
    $("back").textContent = T("back");
    $("copy").textContent = T("copy");
    $("open-label").textContent = T("open");
    $("cats").replaceChildren(...[{ id: "", t: TEXT.all }, ...categories].map(c => {
      const b = el("button", { type: "button", textContent: E.at(c.t, ui), onclick() { cat = c.id; drawChrome(); drawList(); } });
      b.setAttribute("aria-pressed", c.id === cat);
      return b;
    }));
  }

  function gSay(text, bad) { $("g-status").textContent = text; $("g-status").className = "status" + (bad ? " bad" : ""); }
  function drawGemini() {
    const on = Gemini.connected();
    $("connect").textContent = T(on ? "connected" : "connect");
    $("g-title").textContent = T(on ? "connected" : "gTitle");
    $("g-close").textContent = T("close");
    $("g-form").hidden = on;
    $("g-forget").hidden = !on;
    $("g-forget").textContent = T("gForget");
    const link = el("a", { href: $("connect").href, target: "_blank", rel: "noopener", textContent: T("gOpen") });
    $("g-steps").replaceChildren(...T("gSteps").map((s, i) => i ? el("li", { textContent: s }) : el("li", {}, link, " " + s)));
    $("g-key-label").textContent = T("gKey");
    $("g-save").textContent = T("gSave");
    $("g-remember-label").textContent = T("gRemember");
    $("g-note").textContent = T("gNote");
    $("improve").textContent = T("improve");
    $("better-label").textContent = T("better");
    $("better-copy").textContent = T("betterCopy");
  }
  function openGemini(focusId) {
    $("gemini").hidden = false;
    if (focusId) { $("gemini").scrollIntoView({ block: "start" }); $(focusId).focus({ preventScroll: true }); }
  }
  const errText = e => T({ key: "errKey", limit: "errLimit", busy: "errBusy", network: "errNetwork", empty: "errEmpty" }[e.kind] || "errOther");

  async function connectGemini() {
    if ($("g-save").disabled) return;
    $("g-save").disabled = true;
    gSay(T("gChecking"));
    try {
      await Gemini.connect($("g-key").value, $("g-remember").checked);
      $("g-key").value = "";
      drawGemini();
      gSay(T("gDone"));
    } catch (e) { gSay(errText(e), true); $("g-key").focus(); }
    $("g-save").disabled = false;
  }

  async function improvePrompt() {
    if (!Gemini.connected()) { gSay(""); return openGemini("g-title"); }
    const text = finished();
    if (!text) return;
    say("");
    const mine = job;
    $("improve").disabled = true;
    say(T("improving"));
    try {
      const better = await Gemini.improve(text);
      if (mine !== job) return; // the prompt changed while Gemini was working
      $("better-text").value = better;
      $("better-text").lang = lang;
      $("better").hidden = false;
      say(T("betterDone"));
    } catch (e) {
      if (mine !== job) return;
      say(errText(e), true);
      if (e.kind === "key") { Gemini.forget(); drawGemini(); gSay(errText(e), true); openGemini("g-title"); }
    }
    $("improve").disabled = false;
  }

  function drawList() {
    const found = E.search(tab === "ready" ? readyPrompts : prompts, $("search").value, cat);
    $("count").textContent = found.length ? (ui === "hi" ? found.length + " प्रॉम्प्ट" : found.length + (found.length === 1 ? " prompt" : " prompts")) : T("none");
    if (tab === "ready") return drawReady(found);
    $("list").replaceChildren(...found.map(p => {
      const b = el("button", { type: "button", onclick: () => open(p) }, el("strong", { textContent: E.at(p.t, ui) }));
      if (p.need) b.append(el("small", { textContent: T(p.need === "photo" ? "needPhoto" : "needFile") }));
      if (p === current) b.setAttribute("aria-current", "true");
      return el("li", {}, b);
    }));
  }

  function drawReady(found) {
    langButtons("ready-lang", drawList);
    $("ready-list").replaceChildren(...found.map(p => {
      const text = el("p", { lang, textContent: p[lang] });
      const b = el("button", { type: "button", textContent: T("copyShort"), async onclick() {
        try { await navigator.clipboard.writeText(p[lang]); b.textContent = T("copiedShort"); setTimeout(() => { b.textContent = T("copyShort"); }, 2000); }
        catch { getSelection().selectAllChildren(text); } // blocked: leave the text selected to copy by hand
      } });
      b.setAttribute("aria-live", "polite");
      const head = el("div", { className: "ready-head" }, el("h2", { textContent: E.at(p.t, ui) }), b);
      const li = el("li", {}, head, text);
      if (p.need) head.firstChild.after(el("small", { textContent: T(p.need === "photo" ? "needPhoto" : "needFile") }));
      return li;
    }));
  }

  function langButtons(id, redraw) {
    $(id).replaceChildren(...["hi", "en"].map(l => {
      const b = el("button", { type: "button", lang: l, textContent: l === "hi" ? "हिंदी" : "English", onclick() { lang = l; store.set("prompt-lang", l); redraw(); } });
      b.setAttribute("aria-pressed", l === lang);
      return b;
    }));
  }

  function slotControl(p, key) {
    const slot = p.s[key], st = stateOf(p), label = E.at(slot.l, lang);
    let c;
    if (slot.o && !(st[key] && st[key].own !== undefined)) {
      c = el("select", {}, ...slot.o.map((o, i) => el("option", { value: i, textContent: E.at(o, lang) })), el("option", { value: "own", textContent: T("own") }));
      c.value = (st[key] && st[key].pick) || 0;
      c.onchange = () => {
        if (c.value === "own") { st[key] = { own: "" }; drawSentence(); $("sentence").querySelector(`[data-slot="${key}"]`).focus(); }
        else st[key] = { pick: +c.value };
        say("");
      };
    } else {
      c = el("input", { type: "text", value: (st[key] && st[key].own) || "", placeholder: slot.x ? E.at(slot.x, lang) : label });
      const size = () => { c.size = Math.max(6, (c.value || c.placeholder).length); };
      size();
      c.oninput = () => { st[key] = { own: c.value }; size(); c.classList.remove("empty"); say(""); };
      // An emptied "write your own" goes back to the ready choices.
      if (slot.o) c.onblur = () => { if (!c.value.trim()) { delete st[key]; drawSentence(); } };
    }
    c.classList.add("slot");
    c.dataset.slot = key;
    c.setAttribute("aria-label", label);
    return c;
  }

  function drawSentence() {
    $("sentence").lang = lang;
    $("sentence").replaceChildren(...E.parts(current[lang]).map(x => x.slot ? slotControl(current, x.slot) : x.text));
  }

  function drawBuilder() {
    const preset = B[buildCat], preview = el("div", { className: "preview", lang });
    preview.id = "preview";
    const refresh = () => { preview.textContent = E.compose(preset, build, lang).text; say(""); };
    const about = el("select", { onchange() { buildCat = about.value; build = E.startBuild(B[buildCat], build); drawBuilder(); $("about").focus(); } },
      ...categories.map(c => el("option", { value: c.id, textContent: E.at(c.t, ui) })));
    about.id = "about"; about.value = buildCat;
    const rows = [el("label", { className: "part" }, el("span", { textContent: T("about") }), about)];

    for (const key of ["role", "context", "action", "output"]) {
      const picks = key === "context" ? [] : preset[key];
      const input = el("input", { type: "text", id: "b-" + key, lang, value: E.partOf(preset, build, key, lang) });
      if (key === "context") input.placeholder = T("eg") + E.at(preset.context, lang);
      const chips = picks.map((pair, i) => el("button", { type: "button", lang, textContent: E.at(pair, lang), onclick() {
        build[key] = { pick: i }; input.value = E.at(pair, lang); input.classList.remove("empty"); mark(); refresh();
      } }));
      const mark = () => chips.forEach((c, i) => c.setAttribute("aria-pressed", !!build[key] && build[key].pick === i));
      input.oninput = () => { build[key] = { own: input.value }; input.classList.remove("empty"); mark(); refresh(); };
      mark();
      const label = el("label", { textContent: T(key) }); label.htmlFor = input.id;
      rows.push(el("div", { className: "part" }, label, input, el("div", { className: "chips" }, ...chips)));
    }

    const own = el("input", { type: "text", lang, value: build.ownRule, placeholder: T("ownRule"), oninput() { build.ownRule = own.value; refresh(); } });
    own.setAttribute("aria-label", T("ownRule"));
    rows.push(el("fieldset", { className: "part" }, el("legend", { textContent: T("rules") }),
      ...preset.rules.map((pair, i) => {
        const box = el("input", { type: "checkbox", checked: build.rules.includes(i), onchange() {
          build.rules = preset.rules.map((_, n) => n).filter(n => (n === i ? box.checked : build.rules.includes(n))); refresh();
        } });
        return el("label", { className: "rule", lang }, box, E.at(pair, lang));
      }), own));
    $("builder").replaceChildren(...rows, el("h3", { textContent: T("result") }), preview);
    refresh();
  }

  function drawWork() {
    $("name").textContent = building ? T("build") : E.at(current.t, ui);
    $("need").textContent = building ? T("buildHelp") : current.need ? T(current.need) : "";
    $("sentence").hidden = building;
    $("builder").hidden = !building;
    langButtons("plang", drawWork);
    say("");
    if (building) drawBuilder(); else drawSentence();
  }

  const fromHash = () => prompts.find(p => p.id === location.hash.slice(1));
  function open(p) {
    if (location.hash.slice(1) === p.id) show(p, true);
    else location.hash = p.id; // hashchange shows it, so the phone's back button works
  }
  function show(p, focus) {
    current = p;
    document.body.classList.add("open");
    setTab("fill");
    if (focus) $("name").focus({ preventScroll: true });
    if (matchMedia("(max-width: 800px)").matches) scrollTo(0, 0);
  }
  function setTab(name) {
    tab = document.body.dataset.tab = name;
    building = name === "build";
    drawChrome(); drawList(); drawWork();
  }
  function route(focus) {
    const p = fromHash(), h = location.hash.slice(1);
    if (p) return show(p, focus);
    document.body.classList.remove("open");
    setTab(h === "ready" || h === "build" ? h : "fill");
  }
  addEventListener("hashchange", () => route(true));

  // The finished prompt, or "" after pointing at the part that is still empty.
  function finished() {
    const { text, missing } = building ? E.compose(B[buildCat], build, lang) : E.fill(current, stateOf(current), lang);
    if (building && missing.length) {
      $("b-action").classList.add("empty"); $("b-action").focus();
      say(T("fillIn") + T("action"), true);
      return "";
    }
    if (missing.length) {
      const c = $("sentence").querySelector(`[data-slot="${missing[0]}"]`);
      c.classList.add("empty"); c.focus();
      say(T("fillIn") + E.at(current.s[missing[0]].l, ui), true);
      return "";
    }
    return text;
  }

  async function copy() {
    const text = finished();
    if (!text) return;
    try { await navigator.clipboard.writeText(text); say(T("copied")); }
    catch {
      say(T("fail"), true);
      const box = el("textarea", { value: text, readOnly: true, rows: 6 });
      box.style.cssText = "display:block;width:100%;margin-top:8px;font:inherit";
      $("status").append(box); box.select();
    }
  }

  $("copy").onclick = copy;
  $("improve").onclick = improvePrompt;
  $("better-copy").onclick = async () => {
    try { await navigator.clipboard.writeText($("better-text").value); say(T("copied")); }
    catch { $("better-text").select(); }
  };
  // Not connected: the link opens Google's page and the steps wait here. Connected: it only opens the panel.
  $("connect").onclick = e => { if (Gemini.connected()) e.preventDefault(); gSay(""); openGemini("g-title"); };
  $("g-close").onclick = () => { $("gemini").hidden = true; $("connect").focus(); };
  $("g-save").onclick = connectGemini;
  $("g-key").onkeydown = e => { if (e.key === "Enter") connectGemini(); };
  $("g-forget").onclick = () => { Gemini.forget(); drawGemini(); gSay(T("gGone")); $("g-title").focus(); };
  $("back").onclick = () => { location.hash = "fill"; };
  $("search").oninput = drawList;
  $("ui-lang").onclick = () => { ui = ui === "hi" ? "en" : "hi"; store.set("ui", ui); drawChrome(); drawList(); drawWork(); };

  route();
})();
