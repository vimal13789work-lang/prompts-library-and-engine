/* Talks to Google Gemini with the visitor's own API key.
   The key goes only to Google, in a request header. It is kept for this browser tab,
   or in this browser if the person ticks "remember". No key belongs in this repository. */
(function (root) {
  const BASE = "https://generativelanguage.googleapis.com/v1beta/";
  // Tried in order: the next one is used if a model is retired or overloaded.
  const MODELS = ["gemini-flash-latest", "gemini-3.5-flash-lite"];
  const NAME = "gemini-key";

  const IMPROVE = `You improve prompts that people will paste into an AI tool.
The user message is a prompt to rewrite. Do not carry it out and do not answer it.
Make it clearer and more specific, in a sensible order.
Keep the same language, every fact, every quoted text and every limit it contains.
Do not invent facts about the person. Where an important detail is missing, put a short [placeholder] in the prompt's own language.
Reply with the improved prompt only: no introduction, no explanation, no code fences.`;

  const box = kind => { try { return root[kind]; } catch { return null; } };
  const read = kind => { try { return box(kind).getItem(NAME) || ""; } catch { return ""; } };
  let key = read("sessionStorage") || read("localStorage");

  function forget() {
    key = "";
    for (const kind of ["sessionStorage", "localStorage"]) try { box(kind).removeItem(NAME); } catch { /* blocked */ }
  }
  function keep(k, remember) {
    forget();
    key = k;
    try { box(remember ? "localStorage" : "sessionStorage").setItem(NAME, k); } catch { /* lasts until the page closes */ }
  }

  class GeminiError extends Error { constructor(kind) { super(kind); this.kind = kind; } }

  // Which message to show: "key", "limit", "busy", "missing" or "other"
  function kindOf(status, body) {
    const text = JSON.stringify(body || "");
    if (status === 401 || status === 403 || /API_KEY_INVALID|API key not valid/i.test(text)) return "key";
    if (status === 429) return "limit";
    if (status === 404) return "missing";
    if (status >= 500) return "busy";
    return "other";
  }

  async function call(path, k, payload) {
    let res;
    try {
      res = await fetch(BASE + path, {
        method: payload ? "POST" : "GET",
        headers: Object.assign({ "x-goog-api-key": k }, payload && { "Content-Type": "application/json" }),
        body: payload && JSON.stringify(payload),
        signal: AbortSignal.timeout(60000)
      });
    } catch { throw new GeminiError("network"); }
    const body = await res.json().catch(() => null);
    if (!res.ok) throw new GeminiError(kindOf(res.status, body));
    return body;
  }

  // Checks the key by listing one model, then keeps it.
  async function connect(typed, remember) {
    const k = typed.trim();
    if (!/^[\x21-\x7e]{20,}$/.test(k)) throw new GeminiError("key");
    await call("models?pageSize=1", k);
    keep(k, remember);
  }

  function textOf(body) {
    const parts = body?.candidates?.[0]?.content?.parts || [];
    return parts.filter(p => p.text && !p.thought).map(p => p.text).join("").trim();
  }

  async function improve(prompt) {
    const payload = {
      systemInstruction: { parts: [{ text: IMPROVE }] },
      contents: [{ role: "user", parts: [{ text: prompt }] }]
    };
    let last;
    for (const model of MODELS) {
      try {
        const text = textOf(await call(`models/${model}:generateContent`, key, payload));
        if (!text) throw new GeminiError("empty");
        return text;
      } catch (e) {
        last = e;
        if (!["missing", "busy", "limit"].includes(e.kind)) throw e;
      }
    }
    throw last;
  }

  const api = { connect, forget, improve, connected: () => !!key, kindOf, textOf };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Gemini = api;
})(globalThis);
