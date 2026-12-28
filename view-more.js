/* Tabs: "Learn" and "Mine". */
(function () {
  const { el, btn, L, T } = App, E = PromptEngine;
  const dayNo = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };

  App.views.learn = () => {
    const D = LearnData, dl = rows => el("dl", {}, rows.flatMap(([a, b]) => [el("dt", { textContent: T(a) }), el("dd", { textContent: typeof b === "string" ? b : T(b) })]));
    return el("section", { className: "work single" }, el("h2", { textContent: L("प्रॉम्प्ट लिखना सीखो", "Learn to write prompts") }),
      el("p", { className: "lead" }, el("strong", { textContent: L("आज का चैलेंज: ", "Today's challenge: ") }), T(D.challenges[dayNo() % D.challenges.length])),
      App.fold(L("छोटा कोर्स, 6 पाठ", "Short course, 6 lessons"), () => D.lessons.map(([a, b]) => el("div", { className: "lesson" }, el("h3", { textContent: T(a) }), el("p", { textContent: T(b) }))), true),
      App.fold(L("कमज़ोर और अच्छा प्रॉम्प्ट", "Weak and strong prompts"), () => D.pairs.map(p => el("div", { className: "lesson" }, el("p", { className: "bad-line" }, el("strong", { textContent: L("कमज़ोर: ", "Weak: ") }), T(p.bad)), el("p", {}, el("strong", { textContent: L("अच्छा: ", "Strong: ") }), T(p.good)), el("p", { className: "need", textContent: T(p.why) })))),
      App.fold(L("आम गलतियाँ और उनका हल", "Common problems and fixes"), () => dl(D.mistakes)),
      App.fold(L("कौन सा AI किस काम के लिए", "Which AI for which job"), () => [dl(D.which), el("p", { className: "need", textContent: L("AI जल्दी बदलते हैं, इसलिए दो में आज़माकर देखो।", "AIs change quickly, so try your prompt in two of them.") })]),
      App.fold(L("AI के शब्दों का मतलब", "AI words explained"), () => dl(D.glossary)),
      App.fold(L("क्विज़, 5 सवाल", "Quiz, 5 questions"), quiz));
  };
  function quiz() {
    const box = el("div"), D = LearnData.quiz; let n = 0, right = 0;
    const draw = () => {
      if (n === D.length) return box.replaceChildren(el("p", {}, el("strong", { textContent: L(`${D.length} में से ${right} सही।`, `${right} of ${D.length} correct.`) })), btn(L("फिर से खेलो", "Play again"), () => { n = right = 0; draw(); }, "second"));
      const x = D[n], why = App.status(), next = btn(n + 1 < D.length ? L("अगला सवाल", "Next question") : L("नतीजा देखो", "See the result"), () => { n++; draw(); }, "second"); next.hidden = true;
      const opts = x.o.map((o, i) => btn(T(o), () => { opts.forEach((b, j) => { b.disabled = true; if (j === x.a) b.classList.add("right"); }); if (i === x.a) right++; App.say(why, (i === x.a ? L("सही। ", "Correct. ") : L("यह नहीं। ", "Not this one. ")) + T(x.w), i !== x.a); next.hidden = false; next.focus(); }, "second"));
      box.replaceChildren(el("p", {}, el("strong", { textContent: `${n + 1}. ${T(x.q)}` })), el("div", { className: "choices" }, opts), why, next);
    };
    draw(); return box;
  }

  /* ---------- Mine ---------- */
  const none = text => el("p", { className: "need", textContent: text });
  App.views.mine = () => {
    const D = Store.data, link = (id, title, info) => el("li", {}, el("a", { href: "#", onclick(e) { e.preventDefault(); const p = App.find(id); if (p) App.open(p); } }, el("strong", { textContent: title }), info && el("small", { textContent: info })));
    const known = ids => ids.map(id => App.find(id)).filter(Boolean);
    const saved = (list, name) => D[list].length ? el("ul", { className: "items" }, D[list].map(x => el("li", {}, el("div", { className: "item-head" }, el("h3", { textContent: x.title || "…" }), el("span", { className: "item-buttons" }, App.copyButton(L("कॉपी करो", "Copy"), () => x.text, x.title), btn(L("हटाओ", "Remove"), () => { Store.remove(list, x.id); App.render(); }))), el("p", { textContent: x.text }), App.more(() => x.text, x.title)))) : none(name);
    const top = Object.entries(D.copies).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([id, n]) => [App.find(id), n]).filter(x => x[0]);
    return el("section", { className: "work single" }, el("h2", { textContent: L("मेरा", "Mine") }),
      el("p", { className: "need", textContent: L("यह सब सिर्फ़ इसी ब्राउज़र में रहता है। ब्राउज़र का डेटा मिटाने पर यह भी मिट जाएगा, इसलिए बैकअप रखो।", "All of this stays in this browser only. Clearing browser data removes it, so keep a backup.") }),
      App.fold(L("पसंदीदा", "Favourites"), () => (known(D.favs).length ? el("ul", { className: "list" }, known(D.favs).map(p => link(p.id, T(p.t)))) : none(L("किसी प्रॉम्प्ट के ☆ पर दबाओ, वह यहाँ आ जाएगा।", "Press ☆ on a prompt and it will appear here."))), true),
      App.fold(L("सेव किए प्रॉम्प्ट", "Saved prompts"), () => saved("saved", L("“और विकल्प” में “सेव करो” दबाओ, वह यहाँ आ जाएगा।", "Use “Save to Mine” under “More options”."))),
      App.fold(L("हाल में कॉपी किए", "Recently copied"), () => (D.recent.length ? el("ul", { className: "items" }, D.recent.map(r => el("li", {}, el("div", { className: "item-head" }, el("h3", { textContent: r.title }), App.copyButton(L("कॉपी करो", "Copy"), () => r.text, r.title, r.id)), el("p", { textContent: r.text })))) : none(L("अभी कुछ कॉपी नहीं किया।", "Nothing copied yet.")))),
      App.fold(L("मैंने सबसे ज़्यादा कॉपी किए", "My most copied"), () => (top.length ? el("ul", { className: "list" }, top.map(([p, n]) => link(p.id, T(p.t), L(`${n} बार`, n === 1 ? "once" : `${n} times`)))) : none(L("अभी कुछ कॉपी नहीं किया।", "Nothing copied yet.")))),
      App.fold(L("मेरी गैलरी", "My gallery"), () => { const g = el("div", { className: "samples" }), draw = async () => { const all = await Samples.all(); g.replaceChildren(...(all.length ? all.sort((a, b) => b.at - a.at).map(x => App.sampleView(x, draw)) : [none(L("प्रॉम्प्ट के “नमूना” हिस्से में अपना नतीजा जोड़ो। फोटो इसी फोन में रहेगी।", "Add your results under “Samples” on a prompt. Photos stay on this device."))])); }; draw(); return g; }),
      App.fold(L("मेरे टेम्पलेट", "My templates"), templates, App.openMine === "templates"),
      App.fold(L("कई स्टेप वाली चेन", "Multi-step chains"), chains, App.openMine === "chains"),
      App.fold(L("दो प्रॉम्प्ट की तुलना", "Compare two prompts"), compare, !!App.compare),
      App.fold(L("फोन से बाहर क्या गया", "What left this device"), () => (D.activity.length ? el("ul", { className: "list log" }, D.activity.map(x => el("li", {}, el("strong", { textContent: L((x.to === "browser" ? "ब्राउज़र की कंपनी" : x.to === "share" ? "आपकी चुनी हुई ऐप" : x.to) + " को ", "") + (x.what === "photo" ? L("फोटो", "Photo") : x.what === "voice" ? L("आवाज़", "Voice") : L("टेक्स्ट", "Text")) + L("", " to " + (x.to === "browser" ? "your browser's company" : x.to === "share" ? "the app you chose" : x.to)) }), el("small", { textContent: new Date(x.at).toLocaleString(App.ui === "hi" ? "hi-IN" : "en-IN") })))) : none(L("इस साइट से अभी तक कुछ बाहर नहीं गया।", "Nothing has been sent from this site."))), App.openMine === "log"),
      App.fold(L("सेटिंग और बैकअप", "Settings and backup"), settings));
  };

  function templates() {
    const D = Store.data, st = App.status(), title = el("input", { type: "text" }), text = el("textarea", { rows: 4, placeholder: L("{दुकान} के लिए {चीज़} का पोस्टर बनाओ…", "Make a poster of {item} for {shop}…") });
    return [el("p", { className: "need", textContent: L("जो जगह बदलनी हो उसे { } में लिखो। वह पीली खाली जगह बन जाएगी।", "Put anything that changes in { }. It becomes a yellow blank.") }),
      el("label", { className: "part" }, el("span", { textContent: L("नाम", "Name") }), title), el("label", { className: "part" }, el("span", { textContent: L("टेम्पलेट", "Template") }), text),
      btn(L("टेम्पलेट सेव करो", "Save template"), () => { if (!title.value.trim() || !text.value.trim()) return App.say(st, L("नाम और टेम्पलेट दोनों भरो।", "Fill in both the name and the template."), true); Store.add("templates", { title: title.value.trim(), text: text.value.trim() }); App.openMine = "templates"; App.render(); }, "second"), st,
      el("ul", { className: "list" }, D.templates.map(x => el("li", { className: "with-x" }, el("a", { href: "#my-" + x.id }, el("strong", { textContent: x.title })), btn(L("हटाओ", "Remove"), () => { Store.remove("templates", x.id); App.openMine = "templates"; App.render(); }))))];
  }
  function chains() {
    const st = App.status(), title = el("input", { type: "text" }), text = el("textarea", { rows: 5, placeholder: L("हर लाइन में एक स्टेप", "One step per line") });
    const show = (name, steps, x) => App.fold(name, () => [el("ol", { className: "steps" }, steps.map(s => el("li", {}, el("p", { textContent: s }), App.copyButton(L("यह स्टेप कॉपी करो", "Copy this step"), () => s, name, "", "second")))), x && btn(L("चेन हटाओ", "Remove chain"), () => { Store.remove("chains", x.id); App.openMine = "chains"; App.render(); })]);
    return [el("p", { className: "need", textContent: L("एक ही चैट में एक-एक करके डालो और हर जवाब का इंतज़ार करो।", "Paste them one by one in the same chat and wait for each answer.") }),
      LookData.chains.map(c => show(T(c.t), c.steps.map(s => E.at(s, App.lang)))), Store.data.chains.map(x => show(x.title, x.steps, x)),
      el("h3", { textContent: L("अपनी चेन बनाओ", "Make your own chain") }), el("label", { className: "part" }, el("span", { textContent: L("नाम", "Name") }), title), el("label", { className: "part" }, el("span", { textContent: L("स्टेप", "Steps") }), text),
      btn(L("चेन सेव करो", "Save chain"), () => { const steps = text.value.split("\n").map(s => s.trim()).filter(Boolean); if (!title.value.trim() || steps.length < 2) return App.say(st, L("नाम और कम से कम 2 स्टेप लिखो।", "Write a name and at least 2 steps."), true); Store.add("chains", { title: title.value.trim(), steps }); App.openMine = "chains"; App.render(); }, "second"), st].flat();
  }
  function compare() {
    const [x, y] = App.compare || ["", ""], a = el("textarea", { rows: 6, value: x, aria: { label: L("पहला प्रॉम्प्ट", "First prompt") } }), b = el("textarea", { rows: 6, value: y, aria: { label: L("दूसरा प्रॉम्प्ट", "Second prompt") } }), out = el("div");
    const run = () => { App.compare = [a.value, b.value]; if (!a.value.trim() || !b.value.trim()) return out.replaceChildren(); out.replaceChildren(el("div", { className: "pair" }, [a, b].map(n => el("div", {}, App.scoreView(n.value)))), el("p", { className: "answer" }, E.diff(a.value, b.value).flatMap(([k, w]) => [k === "same" ? w : el(k === "new" ? "ins" : "del", { textContent: w }), " "]))); };
    a.oninput = b.oninput = run; run();
    return [el("div", { className: "pair" }, a, b), out];
  }
  function settings() {
    const st = App.status();
    const theme = el("select", { onchange() { Store.set("theme", theme.value); if (theme.value === "auto") delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = theme.value; } }, [["auto", L("फोन के हिसाब से", "Follow the device")], ["light", L("हल्का", "Light")], ["dark", L("डार्क", "Dark")]].map(([v, t]) => el("option", { value: v, textContent: t }))); theme.value = document.documentElement.dataset.theme || "auto";
    const zoom = el("select", { onchange() { Store.set("zoom", zoom.value); document.documentElement.style.fontSize = zoom.value + "%"; } }, [["90", L("छोटे", "Small")], ["100", L("सामान्य", "Normal")], ["115", L("बड़े", "Large")], ["130", L("बहुत बड़े", "Very large")]].map(([v, t]) => el("option", { value: v, textContent: t }))); zoom.value = Store.get("zoom") || "100";
    const file = el("input", { type: "file", accept: ".json,application/json", async onchange() { try { Store.import(await file.files[0].text()); App.render(); } catch { App.say(st, L("यह इस साइट की बैकअप फाइल नहीं है।", "This is not a backup file from this site."), true); } } });
    return [el("label", { className: "part" }, el("span", { textContent: L("थीम", "Theme") }), theme), el("label", { className: "part" }, el("span", { textContent: L("अक्षर", "Letter size") }), zoom),
      el("h3", { textContent: L("बैकअप", "Backup") }), el("p", { className: "need", textContent: L("बैकअप में फोटो और API key नहीं होती।", "The backup does not include photos or API keys.") }),
      btn(L("बैकअप डाउनलोड करो", "Download backup"), () => App.download("prompt-library-backup.json", Store.export(), "application/json"), "second"), el("label", { className: "part" }, el("span", { textContent: L("बैकअप वापस लाओ", "Restore a backup") }), file),
      el("h3", { textContent: L("कीबोर्ड शॉर्टकट", "Keyboard shortcuts") }), el("p", {}, el("kbd", { textContent: "/" }), L(" सर्च, ", " search, "), el("kbd", { textContent: "C" }), L(" खुला प्रॉम्प्ट कॉपी, ", " copy the open prompt, "), el("kbd", { textContent: "1" }), "–", el("kbd", { textContent: "7" }), L(" टैब", " tabs")),
      el("h3", { textContent: L("सब मिटाओ", "Delete everything") }), btn(L("मेरा सारा डेटा मिटाओ", "Delete all my data"), async () => { if (await App.confirm(L("सब मिटा दें?", "Delete everything?"), L("पसंदीदा, सेव किए प्रॉम्प्ट, फोटो और API key इस ब्राउज़र से हट जाएँगे। यह वापस नहीं आएगा।", "Favourites, saved prompts, photos and API keys will be removed from this browser. This cannot be undone."), L("सब मिटाओ", "Delete everything"))) { await Store.clear(); location.reload(); } }, "second"), st];
  }
})();
