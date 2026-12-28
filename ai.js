/* The only file that sends anything to the internet.
   Each person uses their own key, which goes straight from their browser to the company they chose.
   Every send is written to the "what went out" list. No key belongs in this repository. */
(function (root) {
  const providers = {
    gemini: { name: "Google Gemini", keys: "https://aistudio.google.com/apikey", button: "Create API key", photo: true,
      base: "https://generativelanguage.googleapis.com/v1beta/", prefer: ["gemini-flash-latest", "gemini-3.5-flash-lite"] },
    groq: { name: "Groq", keys: "https://console.groq.com/keys", button: "Create API Key",
      base: "https://api.groq.com/openai/v1/", prefer: ["openai/gpt-oss-120b", "openai/gpt-oss-20b"] },
    openrouter: { name: "OpenRouter", keys: "https://openrouter.ai/settings/keys", button: "Create Key",
      base: "https://openrouter.ai/api/v1/", check: "key", only: id => id.endsWith(":free"), prefer: [] },
    mistral: { name: "Mistral", keys: "https://console.mistral.ai/api-keys", button: "Create new key",
      base: "https://api.mistral.ai/v1/", prefer: ["mistral-small-latest"] },
    ollama: { name: "Ollama", local: true, keys: "https://ollama.com/download", base: "http://localhost:11434/v1/", prefer: [] }
  };
  const IMAGE_MODELS = ["gemini-nano-banana-2.1", "gemini-3.1-flash-image"];
  const NOT_CHAT = /whisper|guard|tts|orpheus|embed|ocr|moderation|image|transcribe|voxtral|rerank/i;
  const NAME = "ai-keys";

  const box = kind => { try { return root[kind]; } catch { return null; } };
  const read = kind => { try { return JSON.parse(box(kind).getItem(NAME)) || {}; } catch { return {}; } };
  const write = (kind, v) => { try { box(kind).setItem(NAME, JSON.stringify(v)); } catch { /* lasts until the page closes */ } };
  let on = Object.assign({}, read("localStorage"), read("sessionStorage")); // { gemini: { key, model, models } }
  let chosen = "";

  class AIError extends Error { constructor(kind, who) { super(kind); this.kind = kind; this.who = who; } }

  // Which message to show: "key", "limit", "busy", "missing" or "other"
  function kindOf(status, body) {
    const text = JSON.stringify(body || "");
    if (status === 401 || status === 403 || /API_KEY_INVALID|API key not valid/i.test(text)) return "key";
    if (status === 402 || status === 429) return "limit";
    if (status === 404) return "missing";
    if (status >= 500) return "busy";
    return "other";
  }

  async function call(id, path, key, payload, ms) {
    const p = providers[id], auth = id === "gemini" ? { "x-goog-api-key": key } : key ? { Authorization: "Bearer " + key } : {};
    let res;
    try {
      res = await fetch(p.base + path, {
        method: payload ? "POST" : "GET",
        headers: Object.assign(auth, payload && { "Content-Type": "application/json" }),
        body: payload && JSON.stringify(payload), signal: AbortSignal.timeout(ms || 90000), credentials: "omit", referrerPolicy: "no-referrer"
      });
    } catch { throw new AIError(p.local ? "local" : "network", id); }
    const body = await res.json().catch(() => null);
    if (!res.ok) throw new AIError(p.local && res.status === 403 ? "local" : kindOf(res.status, body), id);
    return body;
  }

  async function connect(id, typed, remember) {
    const p = providers[id], key = (typed || "").trim();
    if (!p.local && !/^[\x21-\x7e]{20,}$/.test(key)) throw new AIError("key", id);
    let models = p.prefer;
    if (id === "gemini") await call(id, "models?pageSize=1", key);
    else {
      if (p.check) await call(id, p.check, key);
      const all = ((await call(id, "models", key)).data || []).map(m => m.id).filter(m => !NOT_CHAT.test(m) && (!p.only || p.only(m)));
      models = [...p.prefer.filter(m => all.includes(m)), ...all.filter(m => !p.prefer.includes(m)).sort()].slice(0, 60);
      if (!models.length) throw new AIError("nomodel", id);
    }
    forget(id);
    on[id] = { key, model: models[0], models };
    const kind = remember ? "localStorage" : "sessionStorage", saved = read(kind);
    saved[id] = on[id]; write(kind, saved);
    chosen = id;
  }
  function forget(id) {
    delete on[id];
    for (const kind of ["localStorage", "sessionStorage"]) { const s = read(kind); if (s[id]) { delete s[id]; write(kind, s); } }
    if (chosen === id) chosen = "";
  }
  function setModel(id, model) {
    on[id].model = model;
    for (const kind of ["localStorage", "sessionStorage"]) { const s = read(kind); if (s[id]) { s[id].model = model; write(kind, s); } }
  }
  const connected = () => Object.keys(providers).filter(id => on[id]);
  const active = () => (on[chosen] ? chosen : connected()[0] || "");

  function textOf(body) {
    const parts = body?.candidates?.[0]?.content?.parts || [];
    return parts.filter(p => p.text && !p.thought).map(p => p.text).join("").trim();
  }
  const chatText = body => String(body?.choices?.[0]?.message?.content || "").replace(/<think>[\s\S]*?<\/think>/g, "").trim();

  // messages: [{ role: "user" | "assistant", text, photo?: { mime, data } }]
  async function text(system, messages, id, oneModel) {
    id = id || active();
    const me = on[id], hasPhoto = messages.some(m => m.photo);
    if (!me) throw new AIError("none", id);
    if (hasPhoto && !providers[id].photo) throw new AIError("nophoto", id);
    const models = oneModel ? [oneModel] : id === "gemini" ? [me.model, ...me.models.filter(m => m !== me.model)] : [me.model];
    if (!providers[id].local) Store.sent(providers[id].name, hasPhoto ? "photo" : "text");
    let last;
    for (const model of models) {
      try {
        const out = id === "gemini"
          ? textOf(await call(id, `models/${model}:generateContent`, me.key, {
            systemInstruction: { parts: [{ text: system }] },
            contents: messages.map(m => ({ role: m.role === "user" ? "user" : "model", parts: [...(m.photo ? [{ inlineData: { mimeType: m.photo.mime, data: m.photo.data } }] : []), { text: m.text }] }))
          }))
          : chatText(await call(id, "chat/completions", me.key, { model, messages: [{ role: "system", content: system }, ...messages.map(m => ({ role: m.role, content: m.text }))] }, providers[id].local ? 300000 : 90000));
        if (!out) throw new AIError("empty", id);
        return out;
      } catch (e) { last = e; if (!["missing", "busy", "limit"].includes(e.kind)) throw e; }
    }
    throw last;
  }

  // Makes or edits a picture with Gemini. Returns { mime, data }.
  async function image(prompt, photo) {
    const me = on.gemini;
    if (!me) throw new AIError("nophoto", "gemini");
    Store.sent(providers.gemini.name, photo ? "photo" : "text");
    let last;
    for (const model of IMAGE_MODELS) {
      try {
        const body = await call("gemini", "interactions", me.key, { model, store: false,
          input: [...(photo ? [{ type: "image", mime_type: photo.mime, data: photo.data }] : []), { type: "text", text: prompt }] }, 180000);
        const found = (body?.steps || []).filter(s => s.type === "model_output").flatMap(s => s.content || []).find(c => c.type === "image" && c.data) || body?.output_image;
        if (!found?.data) throw new AIError("empty", "gemini");
        return { mime: found.mime_type || "image/png", data: found.data };
      } catch (e) { last = e; if (!["missing", "busy"].includes(e.kind)) break; }
    }
    if (last.kind === "limit") last = new AIError("paid", "gemini");
    throw last;
  }

  const api = { providers, connect, forget, setModel, connected, active, choose: id => { chosen = id; }, info: id => on[id], text, image, kindOf, textOf, chatText };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.AI = api;
})(globalThis);
