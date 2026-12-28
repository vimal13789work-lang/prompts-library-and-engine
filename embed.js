/* A small "prompt of the day" box for other pages:
   <iframe src="YOUR-SITE/embed.html" width="360" height="320" title="Prompt of the day" allow="clipboard-write"></iframe>
   On a festival it shows that festival's greeting image prompt. Add ?lang=en for English. */
(function () {
  const lang = new URLSearchParams(location.search).get("lang") === "en" ? "en" : "hi", hi = lang === "hi", now = new Date();
  const all = [...OccasionData, ...PromptEngine.expand(ReadyData, PromptData.prompts)], fest = FestivalData.upcoming(now)[0];
  const p = fest && fest.days === 0 ? FestivalData.prompts.find(x => x.fest === fest.f.id) : all[(Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5) * 37) % all.length];
  const make = (tag, props) => Object.assign(document.createElement(tag), props), text = make("p", { textContent: p[lang] });
  const b = make("button", { type: "button", className: "main", textContent: hi ? "कॉपी करो" : "Copy", async onclick() { try { await navigator.clipboard.writeText(p[lang]); b.textContent = hi ? "कॉपी हो गया" : "Copied"; } catch { getSelection().selectAllChildren(text); } } });
  document.documentElement.lang = lang;
  document.getElementById("box").append(Object.assign(document.createElement("div"), { className: "embed-art", innerHTML: Art.of(p) }), make("h2", { textContent: PromptEngine.at(p.t, lang) }), text, b);
})();
