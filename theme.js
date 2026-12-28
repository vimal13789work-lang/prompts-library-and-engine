/* Runs before the page is drawn so the saved theme and letter size do not flash. */
try {
  const t = localStorage.getItem("theme"), z = localStorage.getItem("zoom");
  if (t === "dark" || t === "light") document.documentElement.dataset.theme = t;
  if (/^(90|100|115|130)$/.test(z)) document.documentElement.style.fontSize = z + "%";
} catch { /* storage blocked */ }
