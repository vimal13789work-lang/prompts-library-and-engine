/* Engine: splits a prompt into text and slots, fills it, and searches. No page code here. */
(function (root) {
  const LANGS = ["hi", "en"];
  const at = (pair, lang) => pair[LANGS.indexOf(lang)];

  // "abc {x} d" -> [{text:"abc "},{slot:"x"},{text:" d"}]
  function parts(template) {
    return template.split(/(\{[^{}]+\})/).filter(Boolean).map(p =>
      /^\{[^{}]+\}$/.test(p) ? { slot: p.slice(1, -1) } : { text: p });
  }

  // A choice slot stores { pick: index } or { own: "text" }; a free-text slot stores { own: "text" }.
  function valueOf(slot, state, lang) {
    if (state && state.own !== undefined) return state.own.trim();
    return slot.o ? at(slot.o[(state && state.pick) || 0], lang) : "";
  }

  function fill(prompt, state, lang) {
    const missing = [];
    const text = parts(prompt[lang]).map(p => {
      if (p.text !== undefined) return p.text;
      const v = valueOf(prompt.s[p.slot], state[p.slot], lang);
      if (!v) missing.push(p.slot);
      return v || "[" + at(prompt.s[p.slot].l, lang) + "]";
    }).join("");
    return { text, missing };
  }

  // Ready-made prompts -> the same shape search() and the page use, with finished text in both languages.
  function expand(ready, prompts) {
    return ready.map(r => {
      const p = prompts.find(x => x.id === r.id), out = { t: r.t, cat: p.cat, need: p.need, k: p.k + " " + p.t.join(" "), s: {}, id: "r-" + r.id + "-" + Object.values(r.set).map(v => (Array.isArray(v) ? v[1].toLowerCase().replace(/[^a-z0-9]+/g, "") : v)).join("-"), pack: p.pack, text: p.text || TEXT_IDS.includes(p.id) };
      LANGS.forEach((lang, i) => {
        const state = {};
        for (const [key, v] of Object.entries(r.set)) state[key] = Array.isArray(v) ? { own: v[i] } : { pick: v };
        const { text, missing } = fill(p, state, lang);
        if (missing.length) throw new Error(r.id + " needs " + missing);
        out[lang] = text;
      });
      return out;
    });
  }

  const clean = s => s.normalize("NFC").toLowerCase();
  const hayOf = p => p._hay || (p._hay = clean([p.k, ...p.t, p.hi, p.en, ...Object.values(p.s).flatMap(s => (s.o || []).flat())].join(" ")));

  // True when two words differ by at most one letter (added, missing or changed) or two swapped neighbours.
  function near(a, b) {
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0; while (i < a.length && a[i] === b[i]) i++;
    let x = a.length - 1, y = b.length - 1; while (x >= i && y >= i && a[x] === b[y]) { x--; y--; }
    return (x - i < 1 && y - i < 1) || (x - i === 1 && y - i === 1 && a[i] === b[y] && a[x] === b[i]);
  }

  function search(prompts, query, cat) {
    const words = clean(query).split(/\s+/).filter(Boolean);
    const pool = prompts.filter(p => !cat || p.cat === cat);
    const exact = pool.filter(p => words.every(w => hayOf(p).includes(w)));
    if (exact.length || !words.length) return exact;
    // Nothing matched: allow one wrong letter in the title and search words.
    return pool.filter(p => {
      const own = clean([p.k, ...p.t].join(" ")).split(/[\s:,/]+/);
      return words.every(w => hayOf(p).includes(w) || (w.length > 3 && own.some(o => near(w, o))));
    });
  }

  function related(prompt, prompts, n) {
    const words = p => new Set(clean([p.k, ...p.t].join(" ")).split(/[\s:,]+/).filter(w => w.length > 2));
    const mine = words(prompt);
    return prompts.filter(p => p.id !== prompt.id).map(p => {
      let score = (p.cat === prompt.cat ? 2 : 0) + (p.pack && p.pack === prompt.pack ? 3 : 0) + (p.need === prompt.need ? 1 : 0);
      for (const w of words(p)) if (mine.has(w)) score += 2;
      return { p, score };
    }).sort((a, b) => b.score - a.score).slice(0, n || 4).map(x => x.p);
  }

  // Which AI tools can do this job. Pictures: not Claude. Video: Gemini.
  const TEXT_IDS = ["reel-script", "browser-game", "image-to-table", "photo-to-table"];
  function toolsFor(p) {
    if (p.text || TEXT_IDS.includes(p.id) || ["doc", "write", "mine"].includes(p.cat)) return ["ChatGPT", "Gemini", "Claude"];
    return p.cat === "video" ? ["Gemini"] : ["ChatGPT", "Gemini"];
  }
  const levelOf = p => (Object.keys(p.s).length > 2 ? "advanced" : "easy");

  // Rough count: about 4 Latin letters or 2 Devanagari letters per token.
  function count(text) {
    const words = (text.trim().match(/\S+/g) || []).length, hi = (text.match(/[\u0900-\u097F]/g) || []).length;
    return { words, letters: text.length, tokens: Math.ceil((text.length - hi) / 4 + hi / 2) };
  }

  // Five simple checks, 20 points each. It looks at the shape of a prompt, not whether its facts are right.
  function score(text) {
    const has = r => r.test(text), n = count(text).words;
    const checks = [
      ["task", has(/लिखो|बनाओ|बनाने|बदल|करो|हटाओ|दो[ ,।:]|दिखाओ|समझाओ|बताओ|पूछो|\b(write|create|make|turn|change|show|explain|give|design|build|review|plan|draw|restore|summari[sz]e|suggest|improve|help|test|prepare|find|clean|practise|say|describe|redesign|look|ask)\b/i)],
      ["detail", n >= 15],
      ["format", has(/टेबल|पॉइंट|शब्द|साइज़|लाइन|पेज|सेकंड|मिनट|कॉलम|फोटो|फ्रेम|चौकोर|स्टाइल|सवाल|\d+:\d+|A4|\b(table|points?|bullets?|words?|size|lines?|page|seconds?|minutes?|columns?|resolution|format|photo|square|style|framing|questions?)\b/i)],
      ["limits", has(/मत |नहीं|न हो|से बचो|सिर्फ़|बिना|से कम|ज़्यादा से ज़्यादा|\b(do not|don't|not|only|without|under|no|avoid|never|keep|exactly)\b/i)],
      ["complete", !has(/\[[^\]]*\]|\{[^}]*\}/)]
    ].map(([id, ok]) => ({ id, ok }));
    return { points: n ? checks.filter(c => c.ok).length * 20 : 0, checks };
  }

  // Up to n different fillings of the same prompt. Text the person typed stays as it is.
  function variants(prompt, state, lang, n) {
    const keys = Object.keys(prompt.s).filter(k => prompt.s[k].o && !(state[k] && state[k].own !== undefined));
    const out = [], seen = new Set();
    for (let i = 0; i < 60 && out.length < n; i++) {
      const st = Object.assign({}, state);
      keys.forEach((k, j) => { const len = prompt.s[k].o.length; st[k] = { pick: (((state[k] && state[k].pick) || 0) + i * (j + 1) + (j ? Math.floor(i / len) : 0)) % len }; });
      const { text } = fill(prompt, st, lang);
      if (!seen.has(text)) { seen.add(text); out.push({ text, state: st }); }
    }
    return out;
  }

  // A prompt the person added: any {name} in it becomes a blank to fill in.
  function fromTemplate(x) {
    const s = {};
    for (const p of parts(x.text)) if (p.slot) s[p.slot] = { l: [p.slot, p.slot], x: [p.slot, p.slot] };
    return { id: "my-" + x.id, own: x.id, cat: x.cat || "mine", need: x.need || "", k: "mera my", t: [x.title, x.title], hi: x.text, en: x.text, s };
  }

  // Words that are the same, new in b, or only in a.
  function diff(a, b) {
    const x = a.split(/\s+/).filter(Boolean).slice(0, 600), y = b.split(/\s+/).filter(Boolean).slice(0, 600);
    const m = Array.from({ length: x.length + 1 }, () => new Array(y.length + 1).fill(0));
    for (let i = x.length - 1; i >= 0; i--) for (let j = y.length - 1; j >= 0; j--) m[i][j] = x[i] === y[j] ? m[i + 1][j + 1] + 1 : Math.max(m[i + 1][j], m[i][j + 1]);
    const out = []; let i = 0, j = 0;
    while (i < x.length || j < y.length) {
      if (i < x.length && j < y.length && x[i] === y[j]) { out.push(["same", x[i]]); i++; j++; }
      else if (j < y.length && (i === x.length || m[i][j + 1] >= m[i + 1][j])) out.push(["new", y[j++]]);
      else out.push(["old", x[i++]]);
    }
    return out;
  }

  // Filled-in blanks as a link: "age=2&name=~Ganga"
  function toLink(state) {
    return Object.entries(state).map(([k, v]) => encodeURIComponent(k) + "=" + (v.own !== undefined ? "~" + encodeURIComponent(v.own) : v.pick)).join("&");
  }
  function fromLink(prompt, text) {
    const state = {};
    for (const bit of text.split("&")) {
      const at = bit.indexOf("="); if (at < 1) continue;
      let k, v; try { k = decodeURIComponent(bit.slice(0, at)); v = decodeURIComponent(bit.slice(at + 1)); } catch { continue; }
      const slot = Object.hasOwn(prompt.s, k) && prompt.s[k]; if (!slot) continue;
      if (v[0] === "~") state[k] = { own: v.slice(1, 300) };
      else if (slot.o && slot.o[+v]) state[k] = { pick: +v };
    }
    return state;
  }

  // Five parts -> one prompt. Empty parts are left out; only the action is required.
  // state: { role, context, action, output: {pick}|{own}, rules: [indexes], ownRule: "text" }
  const HEADINGS = {
    role: ["रोल", "Role"], context: ["कॉन्टेक्स्ट", "Context"], action: ["काम", "Task"],
    output: ["आउटपुट", "Output"], rules: ["इन बातों का ध्यान रखो", "Follow these rules"],
    look: ["रूप", "Look"], length: ["लंबाई", "Length"], avoid: ["यह नहीं चाहिए", "Avoid"], example: ["उदाहरण", "Example"]
  };
  function partOf(preset, state, key, lang) {
    const st = state[key];
    if (!st) return "";
    return st.own !== undefined ? st.own.trim() : at(preset[key][st.pick], lang);
  }
  function compose(preset, state, lang) {
    const blocks = ["role", "context", "action", "output"].map(k => [k, partOf(preset, state, k, lang)])
      .filter(b => b[1]).map(([k, v]) => at(HEADINGS[k], lang) + ": " + v);
    const extra = (k, v) => { if (v && v.trim()) blocks.push(at(HEADINGS[k], lang) + ": " + v.trim()); };
    extra("look", (state.look || []).map(p => at(p, lang)).join(", "));
    extra("length", state.length ? at(state.length, lang) : "");
    const rules = state.rules.map(i => at(preset.rules[i], lang));
    if (state.ownRule.trim()) rules.push(state.ownRule.trim());
    if (rules.length) blocks.push(at(HEADINGS.rules, lang) + ":\n" + rules.map(r => "- " + r).join("\n"));
    extra("avoid", state.avoid);
    extra("example", state.example);
    return { text: blocks.join("\n\n"), missing: partOf(preset, state, "action", lang) ? [] : ["action"] };
  }
  function asJson(preset, state, lang) {
    const out = {}, put = (k, v) => { if (v && v.length) out[k] = v; };
    for (const [k, name] of [["role", "role"], ["context", "context"], ["action", "task"], ["output", "output"]]) put(name, partOf(preset, state, k, lang));
    put("look", (state.look || []).map(p => at(p, lang)));
    if (state.length) put("length", at(state.length, lang));
    put("rules", [...state.rules.map(i => at(preset.rules[i], lang)), state.ownRule.trim()].filter(Boolean));
    put("avoid", (state.avoid || "").trim());
    put("example", (state.example || "").trim());
    return JSON.stringify(out, null, 2);
  }
  // Fresh state for a category, keeping whatever the person typed themselves.
  function startBuild(preset, old) {
    const typed = k => (old && old[k] && old[k].own ? old[k] : undefined);
    return { role: typed("role") || { pick: 0 }, context: typed("context"), action: typed("action"),
      output: typed("output") || { pick: 0 }, rules: Array.from({ length: preset.on }, (_, i) => i), ownRule: (old && old.ownRule) || "",
      avoid: (old && old.avoid) || "", example: (old && old.example) || "", length: (old && old.length) || null, look: [] };
  }

  const api = { at, parts, valueOf, fill, expand, search, near, related, toolsFor, levelOf, count, score, variants, fromTemplate, diff, toLink, fromLink, asJson, partOf, compose, startBuild };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PromptEngine = api;
})(this);
