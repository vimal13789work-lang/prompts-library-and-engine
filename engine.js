/* Engine: splits a prompt into text and slots, fills it, and searches. No page code here. */
(function (root) {
  const LANGS = ["hi", "en"];
  const at = (pair, lang) => pair[LANGS.indexOf(lang)];

  // "abc {x} d" -> [{text:"abc "},{slot:"x"},{text:" d"}]
  function parts(template) {
    return template.split(/(\{\w+\})/).filter(Boolean).map(p =>
      /^\{\w+\}$/.test(p) ? { slot: p.slice(1, -1) } : { text: p });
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
      const p = prompts.find(x => x.id === r.id), out = { t: r.t, cat: p.cat, need: p.need, k: p.k + " " + p.t.join(" "), s: {} };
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

  function search(prompts, query, cat) {
    const words = clean(query).split(/\s+/).filter(Boolean);
    return prompts.filter(p => {
      if (cat && p.cat !== cat) return false;
      const choices = Object.values(p.s).flatMap(s => (s.o || []).flat());
      const hay = clean([p.k, ...p.t, p.hi, p.en, ...choices].join(" "));
      return words.every(w => hay.includes(w));
    });
  }

  // Five parts -> one prompt. Empty parts are left out; only the action is required.
  // state: { role, context, action, output: {pick}|{own}, rules: [indexes], ownRule: "text" }
  const HEADINGS = {
    role: ["रोल", "Role"], context: ["कॉन्टेक्स्ट", "Context"], action: ["काम", "Task"],
    output: ["आउटपुट", "Output"], rules: ["इन बातों का ध्यान रखो", "Follow these rules"]
  };
  function partOf(preset, state, key, lang) {
    const st = state[key];
    if (!st) return "";
    return st.own !== undefined ? st.own.trim() : at(preset[key][st.pick], lang);
  }
  function compose(preset, state, lang) {
    const blocks = ["role", "context", "action", "output"].map(k => [k, partOf(preset, state, k, lang)])
      .filter(b => b[1]).map(([k, v]) => at(HEADINGS[k], lang) + ": " + v);
    const rules = state.rules.map(i => at(preset.rules[i], lang));
    if (state.ownRule.trim()) rules.push(state.ownRule.trim());
    if (rules.length) blocks.push(at(HEADINGS.rules, lang) + ":\n" + rules.map(r => "- " + r).join("\n"));
    return { text: blocks.join("\n\n"), missing: partOf(preset, state, "action", lang) ? [] : ["action"] };
  }
  // Fresh state for a category, keeping whatever the person typed themselves.
  function startBuild(preset, old) {
    const typed = k => (old && old[k] && old[k].own ? old[k] : undefined);
    return { role: typed("role") || { pick: 0 }, context: typed("context"), action: typed("action"),
      output: typed("output") || { pick: 0 }, rules: Array.from({ length: preset.on }, (_, i) => i), ownRule: (old && old.ownRule) || "" };
  }

  const api = { at, parts, valueOf, fill, expand, search, partOf, compose, startBuild };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PromptEngine = api;
})(this);
