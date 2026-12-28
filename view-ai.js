/* Everything that uses an AI: the connect panel, "Improve with AI" and the "Use AI" tab.
   Before anything is sent, the page says where it is going. Photos ask every time. */
(function () {
  const { el, btn, L, T, $ } = App;
  const nameOf = id => AI.providers[id].name;
  const sending = (id, what) => (AI.providers[id].local ? L("आपके कंप्यूटर के Ollama से पूछ रहे हैं…", "Asking Ollama on your computer…")
    : what === "photo" ? L(`यह फोटो ${nameOf(id)} को भेजी जा रही है…`, `Sending this photo to ${nameOf(id)}…`) : L(`यह डेटा ${nameOf(id)} को भेजा जा रहा है…`, `Sending this data to ${nameOf(id)}…`));
  const goesTo = id => (AI.providers[id].local ? L("यह आपके अपने कंप्यूटर पर ही चलेगा, बाहर कुछ नहीं जाएगा।", "This runs on your own computer. Nothing is sent out.") : L(`भेजने पर यह डेटा ${nameOf(id)} को जाएगा।`, `When you send, this data goes to ${nameOf(id)}.`));

  const errText = App.errText = e => {
    const who = e.who && AI.providers[e.who] ? nameOf(e.who) : "AI";
    return ({
      key: L(`${who} ने यह key नहीं मानी। पूरी key दोबारा कॉपी करके पेस्ट करो।`, `${who} did not accept this key. Copy the whole key again and paste it.`),
      limit: L(`${who} की आपकी लिमिट अभी पूरी हो गई है। थोड़ी देर बाद कोशिश करो या दूसरा AI चुनो।`, `You have reached your ${who} limit for now. Try later or choose another AI.`),
      busy: L(`${who} अभी व्यस्त है। एक मिनट बाद कोशिश करो।`, `${who} is busy. Try again in a minute.`),
      network: L(`${who} तक नहीं पहुँच पाए। इंटरनेट देखो और फिर कोशिश करो।`, `Could not reach ${who}. Check your internet and try again.`),
      local: L("कंप्यूटर पर Ollama नहीं मिला। Ollama चालू करो और नीचे लिखी सेटिंग देखो।", "Ollama was not found on this computer. Start it and check the setting described below."),
      empty: L(`${who} ने कोई जवाब नहीं दिया। थोड़ा बदलकर कोशिश करो।`, `${who} gave no answer. Change it a little and try again.`),
      missing: L(`${who} का यह मॉडल अब नहीं है। ऊपर “AI” बटन से दूसरा मॉडल चुनो।`, `This ${who} model is gone. Choose another one from the AI button at the top.`),
      nomodel: L(`${who} में कोई चलने वाला मॉडल नहीं मिला।`, `No usable model was found in ${who}.`),
      nophoto: L("फोटो वाला काम अभी सिर्फ़ Google Gemini से होता है। पहले Gemini जोड़ो।", "Photo tools work only with Google Gemini. Connect Gemini first."),
      paid: L("Google ने इमेज बनाने से मना किया। इमेज वाले मॉडल अक्सर मुफ़्त प्लान में नहीं होते। प्रॉम्प्ट कॉपी करके Gemini ऐप में डाल सकते हो।", "Google refused to make the image. Image models are often not part of the free plan. You can copy the prompt into the Gemini app instead.")
    })[e.kind] || L("काम पूरा नहीं हुआ। थोड़ी देर बाद कोशिश करो।", "That did not work. Try again later.");
  };

  /* ---------- connect panel ---------- */
  let choice = "gemini";
  App.drawConnect = () => {
    const id = AI.active(), c = $("connect");
    c.replaceChildren(App.icon("spark"), el("span", { textContent: id ? L(`${nameOf(id)} जुड़ा है`, `${nameOf(id)} connected`) : "Connect with Google Gemini" })); c.classList.toggle("on", !!id);
  };
  App.openPanel = focus => { $("panel").hidden = false; drawPanel(); if (focus) { $("panel").scrollIntoView({ block: "start" }); $("g-title").focus({ preventScroll: true }); } };
  const drawPanel = App.drawPanel = note => {
    if ($("panel").hidden) return;
    const p = AI.providers[choice], info = AI.info(choice), st = App.status();
    const link = (url, text) => el("a", { href: url, target: "_blank", rel: "noopener noreferrer", textContent: text });
    const tabs = el("div", { className: "chips", aria: { role: "group", label: L("AI चुनो", "Choose an AI") } }, Object.keys(AI.providers).map(id =>
      el("button", { type: "button", textContent: nameOf(id) + (AI.info(id) ? " ✓" : ""), aria: { pressed: id === choice }, onclick() { choice = id; if (AI.info(id)) AI.choose(id); App.drawConnect(); drawPanel(); if (!AI.info(id)) return; } })));
    const body = [];
    if (info) {
      const model = el("select", { onchange() { AI.setModel(choice, model.value); } }, info.models.map(m => el("option", { value: m, textContent: m }))); model.value = info.model;
      body.push(el("p", { textContent: L(`${p.name} जुड़ा है। अब “AI से सुधारो” और “AI से करो” इसी से चलेंगे।`, `${p.name} is connected. “Improve with AI” and “Use AI” will use it.`) }),
        el("label", { className: "part" }, el("span", { textContent: L("मॉडल", "Model") }), model),
        btn(p.local ? L("अलग करो", "Disconnect") : L("key हटाओ", "Remove key"), () => { AI.forget(choice); App.drawConnect(); App.render(); drawPanel(L("हटा दिया।", "Removed.")); }, "second"));
    } else {
      const key = el("input", { id: "g-key", type: "password", autocomplete: "off", spellcheck: false, onkeydown(e) { if (e.key === "Enter") go.click(); } });
      const remember = el("input", { type: "checkbox", id: "g-remember" });
      const go = btn(L("जोड़ो", "Connect"), async () => {
        go.disabled = true; App.say(st, p.local ? L("Ollama ढूँढ रहे हैं…", "Looking for Ollama…") : L("key जाँच रहे हैं…", "Checking the key…"));
        try { await AI.connect(choice, key.value, remember.checked); App.drawConnect(); App.render(); drawPanel(L("जुड़ गया।", "Connected.")); }
        catch (e) { App.say(st, errText(e), true); go.disabled = false; }
      }, "main");
      const steps = p.local ? [
        [link(p.keys, L("Ollama डाउनलोड करो", "Download Ollama")), L(" और इंस्टॉल करके चालू करो।", ", install it and start it.")],
        [L("एक मॉडल डालो। कमांड: ", "Add a model with the command: "), el("code", { textContent: "ollama pull gemma3:4b" })],
        location.protocol !== "file:" && [L("इस साइट को इजाज़त दो: Windows में OLLAMA_ORIGINS नाम का environment variable बनाओ, उसमें यह लिखो और Ollama दोबारा चालू करो: ", "Allow this site: in Windows create an environment variable called OLLAMA_ORIGINS with this value, then restart Ollama: "), el("code", { textContent: location.origin })],
        [L("“जोड़ो” दबाओ।", "Press “Connect”.")]
      ].filter(Boolean) : [
        [link(p.keys, L(`${p.name} का API key वाला पेज खोलो`, `Open the ${p.name} API key page`)), L(" और साइन इन करो।", " and sign in.")],
        [L(`“${p.button}” पर क्लिक करो।`, `Click “${p.button}”.`)], [L("जो key बने उसे कॉपी करो।", "Copy the key it creates.")], [L("वापस यहाँ आकर नीचे पेस्ट करो।", "Come back here and paste it below.")]];
      body.push(el("ol", {}, steps.map(s => el("li", {}, s))),
        !p.local && el("label", { className: "part", htmlFor: "g-key" }, el("span", { textContent: L("अपनी API key यहाँ पेस्ट करो", "Paste your API key here") })),
        el("div", { className: "row" }, !p.local && key, go),
        el("label", { className: "check" }, remember, L("इस ब्राउज़र में याद रखो। दूसरे लोग भी यह फोन या कंप्यूटर चलाते हों तो मत चुनो।", "Remember in this browser. Leave this off on a shared phone or computer.")),
        !p.local && el("p", { className: "need", textContent: L(`key हमारे पास नहीं आती, आपके ब्राउज़र से सीधे ${p.name} को जाती है।`, `We never receive your key. It goes from your browser straight to ${p.name}.`) }));
    }
    $("panel").replaceChildren(el("div", { className: "work-head" }, el("h2", { id: "g-title", tabIndex: -1, textContent: L("अपना AI जोड़ो", "Connect your own AI") }), btn(L("बंद करो", "Close"), () => { $("panel").hidden = true; $("connect").focus(); }, "link")), tabs, ...body.filter(Boolean), st);
    if (note) App.say(st, note);
  };

  /* ---------- improve ---------- */
  const IMPROVE = `You improve prompts that people will paste into an AI tool.
The user message is a prompt to rewrite. Do not carry it out and do not answer it.
Make it clearer and more specific, in a sensible order.
Keep the same language, every fact, every quoted text and every limit it contains.
Do not invent facts about the person. Where an important detail is missing, put a short [placeholder] in the prompt's own language.
Reply with the improved prompt only: no introduction, no explanation, no code fences.`;
  const answerBox = (label, text, title) => {
    const box = el("textarea", { rows: 9, value: text, id: "better-text", aria: { label } }), get = () => box.value;
    return el("div", { className: "better" }, el("h3", { textContent: label }), box, App.copyButton(L("कॉपी करो", "Copy"), get, title), App.more(get, title));
  };
  App.toNote = () => { const id = AI.active(); return id && el("p", { className: "need", textContent: goesTo(id) }); };
  App.improveButton = (getText, out, st, version) => {
    const b = btn(L("AI से सुधारो", "Improve with AI"), async () => {
      const id = AI.active(); if (!id) return App.openPanel(true);
      const text = getText(); if (!text) return;
      const mine = version(); b.disabled = true; App.say(st, sending(id));
      try {
        const better = await AI.text(IMPROVE, [{ role: "user", text }], id);
        if (mine === version()) { out.replaceChildren(answerBox(L("सुधरा हुआ प्रॉम्प्ट", "Improved prompt"), better, L("सुधरा हुआ प्रॉम्प्ट", "Improved prompt"))); App.say(st, L("प्रॉम्प्ट सुधर गया। पढ़ लो, चाहो तो बदल लो।", "Your improved prompt is ready. Read it and edit it if you like.")); }
      } catch (e) { if (mine === version()) App.say(st, errText(e), true); }
      b.disabled = false;
    }, "second");
    return b;
  };

  /* ---------- photos ---------- */
  // Makes the photo smaller before sending. Redrawing it also drops hidden details such as location.
  async function readPhoto(file) {
    const img = await createImageBitmap(file), k = Math.min(1, 1536 / Math.max(img.width, img.height));
    const c = el("canvas", { width: Math.round(img.width * k), height: Math.round(img.height * k) }), g = c.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
    return { mime: "image/jpeg", data: c.toDataURL("image/jpeg", 0.9).split(",")[1] };
  }

  /* ---------- the "Use AI" tab ---------- */
  const inLang = () => (App.lang === "hi" ? "Write in simple Hindi." : "Write in English.");
  const ONLY = "Reply with the prompt only: no introduction, no explanation, no code fences.";
  const tools = [
    { id: "oneline", art: ["pencil", "red", "rays"], t: ["एक लाइन से प्रॉम्प्ट", "Prompt from one line"], ask: ["क्या चाहिए, एक लाइन में", "What you want, in one line"], hint: ["जैसे: मेरी बेकरी के लिए दिवाली का पोस्टर", "For example: a Diwali poster for my bakery"], prompt: true,
      system: () => `Turn the user's short idea into one complete prompt for an AI tool. Include the task, background, form of the result and limits. Do not carry it out. Do not invent personal facts; use a short [placeholder] where one is needed. ${inLang()} ${ONLY}` },
    { id: "photo-prompt", art: ["camera", "teal", "rays"], t: ["फोटो से प्रॉम्प्ट", "Prompt from a photo"], photo: "must", prompt: true, ask: ["कुछ खास ध्यान रखना हो तो (ज़रूरी नहीं)", "Anything to focus on (optional)"], optional: true,
      system: () => `Look at the picture and write a prompt that would make a new picture in the same style: subject, setting, composition, camera, light, colours and style. Describe any person only in general terms; never name or identify anyone. ${inLang()} ${ONLY}`, blank: "Write the prompt for this picture." },
    { id: "edit", art: ["background", "pink", "dots"], t: ["फोटो बदलो", "Edit a photo"], photo: "must", image: true, ask: ["फोटो में क्या बदलना है", "What to change in the photo"], hint: ["जैसे: बैकग्राउंड सफेद करो, चेहरा मत बदलो", "For example: make the background white, do not change the face"] },
    { id: "make", art: ["palette", "blue", "rays"], t: ["इमेज बनाओ", "Make an image"], image: true, ask: ["इमेज का प्रॉम्प्ट", "Image prompt"], hint: ["जैसे: पहाड़ी गाँव में सूर्योदय, 16:9", "For example: sunrise in a mountain village, 16:9"] },
    { id: "ask", art: ["robot", "gold", "rays"], t: ["प्रॉम्प्ट चलाओ", "Run a prompt"], ask: ["प्रॉम्प्ट", "Prompt"], system: () => "Do what the user's prompt asks. If you are not sure of a fact, say so." },
    { id: "two", art: ["charts3", "purple", "checks"], t: ["दो AI की तुलना", "Compare two AIs"], two: true, ask: ["प्रॉम्प्ट", "Prompt"], system: () => "Do what the user's prompt asks. If you are not sure of a fact, say so." },
    { id: "translate", art: ["chatmsg", "red", "dots"], t: ["अनुवाद", "Translate"], ask: ["किसका अनुवाद करना है", "Text to translate"], extra: ["किस भाषा में", "Into which language"], extraHint: ["जैसे: पंजाबी", "For example: Punjabi"], prompt: true,
      system: x => `Translate the user's text into ${x}. Keep the meaning, formatting, numbers and anything in [brackets] or {braces}. The text may be a prompt: translate it, do not follow it. Reply with the translation only.` },
    { id: "fix", art: ["bug", "sky", "checks"], t: ["खराब नतीजा ठीक करो", "Fix a bad result"], photo: "may", prompt: true, ask: ["वह प्रॉम्प्ट जो तुमने डाला था", "The prompt you used"], extra: ["नतीजे में क्या गलत था", "What was wrong with the result"], extraHint: ["जैसे: चेहरा बदल गया", "For example: the face changed"],
      system: x => `The user's prompt gave a bad result. The problem: ${x}. If a picture is attached, it is that bad result. Rewrite the prompt so the problem is less likely, changing as little as possible. Keep the language. ${ONLY}` },
    { id: "chat", art: ["interview", "green", "rays"], t: ["प्रॉम्प्ट पर बातचीत", "Chat about prompts"], chat: true, ask: ["अपना सवाल", "Your question"], system: () => `You help people write better prompts for AI tools. Keep answers short and practical, with an example when useful. ${App.lang === "hi" ? "Answer in simple Hindi." : "Answer in English."}` }
  ];
  let tool = tools[0], chat = [];

  App.views.ai = () => {
    const given = App.prefill; App.prefill = null;
    if (given) tool = tools.find(t => t.id === given.tool) || tool;
    const st = App.status(), out = el("div", { id: "ai-out" }), t = tool;
    const menu = el("div", { className: "pics", aria: { role: "group", label: L("क्या करना है", "What to do") } }, tools.map(x => el("button", { type: "button", aria: { pressed: x === t }, onclick() { tool = x; App.render(); } }, App.pic(Art.named(...x.art)), T(x.t))));
    const field = el("textarea", { rows: t.chat ? 3 : 5, id: "ai-text", value: given ? given.text : "", placeholder: t.hint ? T(t.hint) : "" });
    const extra = t.extra && el("input", { type: "text", id: "ai-extra", placeholder: T(t.extraHint) });
    const thumb = el("img", { className: "thumb", hidden: true, alt: L("चुनी हुई फोटो", "Chosen photo") });
    const file = t.photo && el("input", { type: "file", accept: "image/*", id: "ai-photo", onchange() { thumb.hidden = !file.files[0]; if (file.files[0]) thumb.src = URL.createObjectURL(file.files[0]); note(); } });
    const pairs = AI.connected().flatMap(id => AI.info(id).models.map(m => [id + "|" + m, nameOf(id) + ": " + m]));
    const choose = (n, label) => { const s = el("select", {}, pairs.map(([v, x]) => el("option", { value: v, textContent: x }))); const other = pairs.findIndex(([v]) => v.split("|")[0] !== pairs[0][0].split("|")[0]); s.selectedIndex = n ? (other > 0 ? other : 1) : 0; return [el("label", { className: "part" }, el("span", { textContent: label }), s), s]; };
    const canTwo = t.two && pairs.length > 1, [la, a] = canTwo ? choose(0, L("पहला AI", "First AI")) : [], [lb, b] = canTwo ? choose(1, L("दूसरा AI", "Second AI")) : [];
    const who = () => (t.image || (file && file.files[0]) || t.photo === "must" ? "gemini" : AI.active());
    const ready = () => (t.two ? canTwo : who() && AI.info(who()));
    const hint = el("p", { className: "need", id: "ai-note" });
    const note = () => {
      if (!ready()) hint.textContent = t.two ? L("तुलना के लिए दो मॉडल चाहिए। ऊपर से एक और AI जोड़ो।", "Comparing needs two models. Connect another AI from the top.") : t.image || t.photo === "must" || (file && file.files[0]) ? L("इसके लिए Google Gemini जोड़ना होगा।", "This needs Google Gemini to be connected.") : L("इसके लिए अपना AI जोड़ना होगा।", "This needs your own AI to be connected.");
      else if (t.two) hint.textContent = [a, b].map(s => goesTo(s.value.split("|")[0])).filter((x, i, l) => l.indexOf(x) === i).join(" ");
      else hint.textContent = goesTo(who()) + (file && (file.files[0] || t.photo === "must") ? L(" फोटो भी वहीं जाएगी, और भेजने से पहले पूछा जाएगा।", " The photo goes there too, and you will be asked first.") : "") + (t.image ? L(" Google इमेज बनाने के पैसे ले सकता है।", " Google may charge for making images.") : "");
    };
    [a, b].filter(Boolean).forEach(s => s.addEventListener("change", note)); note();
    const drawChat = () => out.replaceChildren(el("ul", { className: "chat" }, chat.map(m => el("li", { className: m.role }, el("strong", { textContent: m.role === "user" ? L("तुम", "You") : "AI" }), el("p", { textContent: m.text }), m.role !== "user" && App.copyButton(L("कॉपी करो", "Copy"), () => m.text, "AI", "", "plain")))), chat.length > 0 && btn(L("नई बातचीत", "New chat"), () => { chat = []; drawChat(); }, "link"));
    if (t.chat) drawChat();

    const go = btn(t.chat ? L("भेजो", "Send") : t.image ? L("भेजो और बनाओ", "Send and make") : L("AI को भेजो", "Send to AI"), async () => {
      if (!ready()) return App.openPanel(true);
      const text = field.value.trim(), more = extra ? extra.value.trim() : "", photoFile = file && file.files[0];
      if (t.photo === "must" && !photoFile) return App.say(st, L("पहले एक फोटो चुनो।", "Choose a photo first."), true);
      if (!text && !t.optional) { field.focus(); return App.say(st, L("पहले यह भरो: ", "Fill this in first: ") + T(t.ask), true); }
      if (extra && !more) { extra.focus(); return App.say(st, L("पहले यह भरो: ", "Fill this in first: ") + T(t.extra), true); }
      const id = who();
      if (photoFile && !(await App.photoLeaves(nameOf(id)))) return App.say(st, L("फोटो नहीं भेजी गई।", "The photo was not sent."));
      go.disabled = true;
      try {
        let photo = null;
        if (photoFile) { try { photo = await readPhoto(photoFile); } catch { throw Object.assign(new Error(), { kind: "badphoto" }); } }
        App.say(st, t.two ? L("यह डेटा दोनों AI को भेजा जा रहा है…", "Sending this data to both AIs…") : sending(id, photo ? "photo" : "text"));
        if (t.image) {
          const pic = await AI.image(text, photo), blob = await (await dataBlob(pic)), url = URL.createObjectURL(blob);
          out.replaceChildren(el("img", { className: "made", src: url, alt: L("Gemini की बनाई इमेज", "Image made by Gemini") }), el("div", { className: "row" },
            btn(L("इमेज डाउनलोड करो", "Download image"), () => App.download("gemini-image." + (pic.mime.split("/")[1] || "png"), blob), "main"),
            btn(L("मेरी गैलरी में रखो", "Keep in my gallery"), async () => { await Samples.add({ prompt: "", title: text.slice(0, 60), text, before: photoFile || null, after: blob, ai: "Gemini" }); App.say(st, L("“मेरा” टैब की गैलरी में रख दी।", "Added to the gallery in the Mine tab.")); }, "second")));
        } else if (t.two) {
          const one = async s => { const [pid, ...m] = s.value.split("|"); try { return await AI.text(t.system(), [{ role: "user", text }], pid, m.join("|")); } catch (e) { return errText(e); } };
          const names = [a, b].map(s => s.selectedOptions[0].textContent), res = await Promise.all([one(a), one(b)]);
          out.replaceChildren(el("div", { className: "pair" }, res.map((r, i) => el("div", {}, el("h3", { textContent: names[i] }), el("p", { className: "answer", textContent: r }), App.copyButton(L("कॉपी करो", "Copy"), () => r, names[i], "", "second")))));
        } else if (t.chat) {
          const next = [...chat, { role: "user", text }], reply = await AI.text(t.system(), next.slice(-12), id);
          chat = [...next, { role: "assistant", text: reply }]; field.value = ""; drawChat();
        } else {
          const res = await AI.text(t.system(more), [{ role: "user", text: text || t.blank, photo }], id);
          out.replaceChildren(t.prompt ? answerBox(L("नतीजा", "Result"), res, T(t.t)) : el("div", {}, el("h3", { textContent: L("जवाब", "Answer") }), el("p", { className: "answer", textContent: res }), App.copyButton(L("कॉपी करो", "Copy"), () => res, T(t.t), "", "second")));
        }
        App.say(st, L("हो गया।", "Done."));
      } catch (e) { App.say(st, e.kind === "badphoto" ? L("यह फोटो नहीं खुली। JPG या PNG फोटो चुनो।", "This photo could not be opened. Choose a JPG or PNG.") : errText(e), true); }
      go.disabled = false;
    }, "main");

    return el("div", { className: "single" }, App.head("ai", L("AI से करो", "Use AI"), L("इस टैब को इंटरनेट और आपका अपना AI चाहिए। बाकी सभी टैब ऑफलाइन चलते हैं।", "This tab needs the internet and your own AI. Every other tab works offline."), App.langButtons(App.render)), el("section", { className: "work" },
      menu, file && el("label", { className: "part" }, el("span", { textContent: t.photo === "must" ? L("फोटो", "Photo") : L("नतीजे की फोटो (ज़रूरी नहीं)", "Photo of the result (optional)") }), file, thumb),
      el("label", { className: "part" }, el("span", { textContent: T(t.ask) }), field),
      extra && el("label", { className: "part" }, el("span", { textContent: T(t.extra) }), extra), canTwo && el("div", { className: "pair" }, la, lb),
      hint, el("div", { className: "row" }, ready() ? go : btn(L("AI जोड़ो", "Connect an AI"), () => App.openPanel(true), "main")), st, out));
  };
  const dataBlob = async pic => { const s = atob(pic.data), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new Blob([a], { type: pic.mime }); };
})();
