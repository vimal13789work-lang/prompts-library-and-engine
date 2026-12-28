const test = require("node:test"), assert = require("node:assert");
const { categories, prompts } = require("../prompts.js");
const E = require("../engine.js");

test("every prompt is complete and its slots match in both languages", () => {
  assert.equal(new Set(prompts.map(p => p.id)).size, prompts.length);
  for (const p of prompts) {
    assert.ok(categories.some(c => c.id === p.cat), p.id);
    assert.ok(["", "photo", "file"].includes(p.need), p.id);
    const names = Object.keys(p.s).sort();
    for (const l of ["hi", "en"])
      assert.deepEqual(E.parts(p[l]).filter(x => x.slot).map(x => x.slot).sort(), names, p.id + " " + l);
    for (const s of Object.values(p.s)) {
      assert.ok(!!s.o !== !!s.x, p.id);
      for (const pair of [s.l, ...(s.o || [s.x])]) assert.ok(pair.length === 2 && pair[0] && pair[1], p.id);
    }
  }
});
test("fill uses choices, own text, and reports empty slots", () => {
  const age = prompts.find(p => p.id === "age-change");
  assert.match(E.fill(age, {}, "en").text, /at 70 years old/);
  assert.match(E.fill(age, { age: { pick: 2 } }, "hi").text, /90 साल का/);
  assert.match(E.fill(age, { age: { own: "at 60" } }, "en").text, /photo at 60\./);
  assert.deepEqual(E.fill(prompts.find(p => p.id === "logo"), {}, "en").missing, ["name", "business"]);
});
test("search works in Hindi, English and Hinglish, and within a category", () => {
  const ids = (q, c) => E.search(prompts, q, c).map(p => p.id);
  assert.ok(ids("budha").includes("age-change"));
  assert.ok(ids("पाई चार्ट").includes("make-chart"));
  assert.ok(ids("PIE chart").includes("make-chart"));
  assert.deepEqual(ids("pie chart", "photo"), []);
});
test("builder data is complete and builds a prompt from the five parts", () => {
  const B = require("../builder-data.js");
  assert.deepEqual(Object.keys(B), categories.map(c => c.id));
  for (const b of Object.values(B))
    for (const pair of [b.context, ...b.role, ...b.action, ...b.output, ...b.rules]) assert.ok(pair.length === 2 && pair[0] && pair[1]);
  const st = E.startBuild(B.photo);
  assert.deepEqual(E.compose(B.photo, st, "en").missing, ["action"]);
  st.action = { pick: 0 }; st.context = { own: "old wedding photo" }; st.ownRule = "Keep the frame";
  const { text, missing } = E.compose(B.photo, st, "en");
  assert.deepEqual(missing, []);
  assert.match(text, /^Role: an experienced photo editor\n\nContext: old wedding photo\n\nTask: Make this photo realistic\n\nOutput: .+\n\nFollow these rules:\n- .+\n- .+\n- Keep the frame$/);
  const moved = E.startBuild(B.doc, st);
  assert.equal(moved.context.own, "old wedding photo");
  assert.equal(moved.action, undefined);
});
test("ready-made prompts are finished text in both languages", () => {
  const list = E.expand(require("../ready.js"), prompts);
  for (const c of categories) assert.ok(list.some(p => p.cat === c.id), c.id);
  for (const p of list) for (const l of ["hi", "en"]) assert.ok(p[l].length > 40 && !/[{}]|undefined/.test(p[l]), p.t[1]);
  assert.ok(E.search(list, "pie", "").length);
});
test("Gemini errors and answers are read correctly", () => {
  const G = require("../gemini.js");
  assert.equal(G.kindOf(400, { error: { details: [{ reason: "API_KEY_INVALID" }] } }), "key");
  assert.equal(G.kindOf(403), "key");
  assert.equal(G.kindOf(429), "limit");
  assert.equal(G.kindOf(503), "busy");
  assert.equal(G.kindOf(400, { error: { message: "bad" } }), "other");
  assert.equal(G.textOf({ candidates: [{ content: { parts: [{ text: "hmm", thought: true }, { text: "Hello" }] } }] }), "Hello");
  assert.equal(G.textOf({ promptFeedback: {} }), "");
});
