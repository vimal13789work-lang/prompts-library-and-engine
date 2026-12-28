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
const all = [...prompts, ...require("../packs.js").prompts];
test("AI errors and answers are read correctly", () => {
  const A = require("../ai.js");
  assert.equal(A.kindOf(400, { error: { details: [{ reason: "API_KEY_INVALID" }] } }), "key");
  assert.equal(A.kindOf(403), "key"); assert.equal(A.kindOf(429), "limit"); assert.equal(A.kindOf(503), "busy");
  assert.equal(A.textOf({ candidates: [{ content: { parts: [{ text: "hmm", thought: true }, { text: "Hello" }] } }] }), "Hello");
  assert.equal(A.chatText({ choices: [{ message: { content: "<think>x</think> Hi" } }] }), "Hi");
});
test("pack, festival and occasion prompts are complete", () => {
  const { packs, prompts: extra } = require("../packs.js"), F = require("../festivals.js"), O = require("../occasions.js");
  const ids = [...all, ...F.prompts, ...O, ...E.expand(require("../ready.js"), prompts)].map(p => p.id);
  assert.deepEqual(ids.filter((x, i) => ids.indexOf(x) !== i), []);
  for (const p of extra) {
    assert.ok(packs.some(k => k.id === p.pack), p.id);
    for (const l of ["hi", "en"]) assert.deepEqual([...new Set(E.parts(p[l]).filter(x => x.slot).map(x => x.slot))].sort(), Object.keys(p.s).sort(), p.id + l);
    for (const s of Object.values(p.s)) for (const pair of [s.l, ...(s.o || [s.x])]) assert.ok(pair.length === 2 && pair[0] && pair[1], p.id);
  }
  for (const p of [...F.prompts, ...O]) for (const l of ["hi", "en"]) assert.ok(p[l].length > 40 && !/[{}]|undefined/.test(p[l]), p.id);
});
test("the next festival is found, today counts, and unknown years are skipped", () => {
  const F = require("../festivals.js");
  const next = d => F.upcoming(new Date(d + "T10:00:00"))[0];
  assert.deepEqual([next("2026-12-28").f.id, next("2026-12-28").days], ["new-year", 4]);
  assert.deepEqual([next("2027-10-29").f.id, next("2027-10-29").days], ["diwali", 0]);
  assert.deepEqual([next("2027-03-23").f.id, next("2027-03-23").days], ["holi", 0]);
  assert.equal(next("2030-08-14").f.id, "independence-day");
  assert.ok(!F.upcoming(new Date("2030-01-01T10:00:00")).some(x => x.f.id === "diwali"));
});
test("a wrong letter still finds the prompt", () => {
  assert.ok(E.search(all, "resme", "").some(p => p.id === "resume"));
  assert.ok(E.search(all, "thumbnial", "").some(p => p.id === "thumbnail"));
  assert.equal(E.search(all, "qqqqzzzz", "").length, 0);
});
test("score, variants, links, templates, diff and JSON", () => {
  assert.equal(E.score("").points, 0);
  assert.ok(E.score("nice photo").points < 60);
  const age = prompts[0], low = [];
  for (const l of ["hi", "en"]) for (const p of all) { const st = {}; for (const [k, s] of Object.entries(p.s)) if (s.x) st[k] = { own: s.x[0] }; if (E.score(E.fill(p, st, l).text).points < 60) low.push(p.id + l); }
  assert.deepEqual(low, []);
  assert.equal(new Set(E.variants(age, {}, "en", 5).map(x => x.text)).size, 5);
  assert.deepEqual(E.fromLink(age, E.toLink({ age: { own: "a & b=ç" }, look: { pick: 2 } })), { age: { own: "a & b=ç" }, look: { pick: 2 } });
  assert.deepEqual(E.fromLink(age, "age=99&zz=1&__proto__=1&bad"), {});
  const mine = E.fromTemplate({ id: "1", title: "T", text: "{नाम} को {काम} के लिए" });
  assert.equal(E.fill(mine, { "नाम": { own: "राम" }, "काम": { own: "मदद" } }, "hi").text, "राम को मदद के लिए");
  assert.deepEqual(E.diff("a b c", "a x c").map(d => d[0]).sort(), ["new", "old", "same", "same"]);
  const B = require("../builder-data.js"), st = E.startBuild(B.photo); st.action = { pick: 0 }; st.avoid = "blur"; st.look = [["पास से", "close-up"]];
  const j = JSON.parse(E.asJson(B.photo, st, "en")); assert.equal(j.look[0], "close-up"); assert.equal(j.avoid, "blur");
  assert.match(E.compose(B.photo, st, "en").text, /Look: close-up[\s\S]*Avoid: blur$/);
});
test("only ai.js and the offline worker make network requests", () => {
  const fs = require("fs"), path = require("path"), root = path.join(__dirname, "..");
  for (const f of fs.readdirSync(root).filter(f => /\.(js|html|css)$/.test(f) && !["ai.js", "sw.js"].includes(f)))
    assert.ok(!/\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|src="https?:|url\(["']?https?:|rel="stylesheet" href="http/.test(fs.readFileSync(path.join(root, f), "utf8")), f);
});
test("every prompt has a picture and every picture draws", () => {
  const A = require("../art.js"), F = require("../festivals.js"), O = require("../occasions.js");
  for (const p of [...all, ...F.prompts, ...O, ...E.expand(require("../ready.js"), all)]) { const s = A.of(p); assert.ok(s.startsWith("<svg") && !/undefined|NaN/.test(s), p.id); }
  for (const p of [...all, ...O]) assert.ok(A.PICK[p.id], "no picture chosen for " + p.id);
  for (const f of F.festivals) assert.ok(A.FEST[f.id], f.id);
  for (const n of A.names) assert.ok(!/undefined|NaN/.test(A.named(n, "teal", "rays")), n);
});
