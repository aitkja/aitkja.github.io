/* Christmas season add-on for forestcitylaser.com.
   Adds, while today is between FROM and UNTIL: warm glow, frosted line-art boughs with
   holly, swaying red and gold ornaments and gentle falling snow in the top photo banner,
   plus a greeting above the footer's copyright line and an optional banner above the
   header (e.g. holiday closing dates; see "ribbons").
   It switches itself off after UNTIL. For next Christmas just change the dates; to remove
   it for good, delete the seasons/ folder and its three lines in each page's <head>.
   Preview outside the dates with ?season=on; hide with ?season=off.
   The home page and blog are a compiled React app, so this waits for the page to render
   and re-applies after in-app navigation; the service pages are static HTML. */
(() => {
  const SEASON = {
    from: "2026-12-01",
    until: "2027-01-06",
    snow: true,
    greeting: "Merry Christmas and a happy New Year from Forest City Laser",
    // Banner above the header on every page: the first message whose dates include today
    // (each has its own optional from/until). Remove or change a message to update it.
    ribbons: [
      { text: "Closed for the holidays from December 23 to 28. We're back on December 29.", until: "2026-12-28" }
    ]
  };

  const d = new Date();
  const today = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const force = new URLSearchParams(location.search).get("season");
  if (force === "off" || (force !== "on" && (today < SEASON.from || today > SEASON.until))) return;
  document.documentElement.classList.add("season", "season--christmas");

  const star = (cls) => '<svg class="' + cls + '" width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l1.8 7.2L21 12l-7.2 1.8L12 22l-1.8-8.2L3 12l7.2-2.8z"/></svg>';

  // Line-art bough: a few curved branches with fine needles both sides (fixed pattern).
  const bough = (x0, y0, x1, y1, bend, len) => {
    const mx = (x0 + x1) / 2 - (y1 - y0) * bend, my = (y0 + y1) / 2 + (x1 - x0) * bend;
    let stem = "M" + x0 + " " + y0 + " Q" + mx.toFixed(1) + " " + my.toFixed(1) + " " + x1 + " " + y1, dark = "", light = "";
    const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 4.2);
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const x = u * u * x0 + 2 * u * t * mx + t * t * x1, y = u * u * y0 + 2 * u * t * my + t * t * y1;
      const dx = 2 * u * (mx - x0) + 2 * t * (x1 - mx), dy = 2 * u * (my - y0) + 2 * t * (y1 - my), a = Math.atan2(dy, dx);
      const l = len * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, t * 1.15))), k = 0.5 + ((i * 7) % 5) / 10;
      [a + 0.75, a - 0.75].forEach((b, j) => {
        const seg = "M" + x.toFixed(1) + " " + y.toFixed(1) + " l" + (Math.cos(b) * l * k).toFixed(1) + " " + (Math.sin(b) * l * k).toFixed(1) + " ";
        if ((i + j) % 2) dark += seg; else light += seg;
      });
    }
    return [stem, dark, light];
  };
  const parts = [bough(228, 2, 36, 120, 0.08, 26), bough(150, 50, 118, 146, -0.12, 18), bough(180, 30, 88, 20, 0.15, 17), bough(212, 12, 196, 112, -0.1, 18)];
  const sprig = (extra) => '<svg class="season-sprig' + extra + '" width="230" height="160" fill="none" viewBox="0 0 230 160" aria-hidden="true">' +
    '<g class="season-sprig__stem"><path d="' + parts.map((p) => p[0]).join(" ") + '"/></g>' +
    '<g class="season-sprig__dark"><path d="' + parts.map((p) => p[1]).join("") + '"/></g>' +
    '<g class="season-sprig__light"><path d="' + parts.map((p) => p[2]).join("") + '"/></g>' +
    '<g class="season-sprig__holly"><path d="M128 78 c-12-12-34-10-42-1 c9 0 11 6 6 10 c9-1 12 6 7 11 c12-3 22-8 29-20z"/>' +
    '<path d="M134 80 c6-16 26-24 36-18 c-7 3-6 10 1 11 c-7 4-5 12 2 14 c-12 4-30 3-39-7z"/></g>' +
    '<g class="season-sprig__berries"><circle cx="131" cy="86" r="5.5"/><circle cx="142" cy="91" r="5"/><circle cx="133" cy="97" r="4.5"/></g></svg>';

  // Ornaments: [position across, thread length, kind, size]
  const hang = [["70%", 58, "red", 26], ["79%", 118, "star", 40], ["87%", 78, "gold", 34], ["94%", 140, "red", 22], ["8%", 96, "gold", 24], ["15%", 52, "red", 20]];

  const decorate = (hero) => {
    const deco = document.createElement("div");
    deco.className = "season-deco";
    deco.setAttribute("aria-hidden", "true");
    let flakes = "";
    if (SEASON.snow) for (let i = 0; i < 60; i++) {
      flakes += '<i style="left:' + (Math.random() * 100).toFixed(1) + "%;--s:" + (3 + Math.random() * Math.random() * 7).toFixed(1) + "px;--d:" +
        (10 + Math.random() * 10).toFixed(1) + "s;--delay:-" + (Math.random() * 20).toFixed(1) + "s;--x:" + Math.round(Math.random() * 40 - 20) + 'px"></i>';
    }
    const ornaments = hang.map(([x, len, kind, size], i) =>
      '<span class="season-orn season-orn--' + kind + (parseFloat(x) < 50 ? " season-orn--left" : "") + '" style="left:' + x + ";--len:" + len + "px;--size:" + size + "px;--sway:" + (7 + i * 1.7).toFixed(1) + 's">' +
      (kind === "star" ? star("season-orn__star") : "<b></b>") + "</span>").join("");
    deco.innerHTML = '<span class="season-glow"></span>' + sprig(" season-sprig--left") + sprig("") + ornaments +
      (flakes ? '<span class="season-snow">' + flakes + "</span>" : "");
    // Just behind the banner text (the last child), above the photo and its dark overlay.
    const textLayer = parseInt(getComputedStyle(hero.lastElementChild).zIndex, 10);
    deco.style.zIndex = isNaN(textLayer) ? 0 : textLayer - 1;
    hero.insertBefore(deco, hero.lastElementChild);
    deco.style.setProperty("--fall", hero.offsetHeight + 20 + "px");
  };

  const greet = (footer) => {
    // Above the copyright: its wrapping block in the app, or the line itself on static pages.
    const copy = [...footer.querySelectorAll("p")].find((p) => p.textContent.includes("©"));
    const block = copy && (copy.parentElement === footer ? copy : copy.parentElement);
    if (!block || !SEASON.greeting) return;
    const p = document.createElement("p");
    p.className = "season-greeting";
    p.innerHTML = star("season-star") + "<span></span>" + star("season-star");
    p.querySelector("span").textContent = SEASON.greeting;
    block.before(p);
  };

  const ribbon = (SEASON.ribbons || []).find((m) => (!m.from || today >= m.from) && (!m.until || today <= m.until));
  const addRibbon = (header) => {
    const bar = document.createElement("div");
    bar.className = "season-ribbon";
    bar.setAttribute("role", "note");
    bar.innerHTML = "<p>" + star("season-star") + "<span></span>" + star("season-star") + "</p>";
    bar.querySelector("span").textContent = ribbon.text;
    header.before(bar);
  };

  let queued = false;
  const apply = () => {
    queued = false;
    // Above the site header (the app's sticky header, or the static pages' top bar).
    const header = document.querySelector("header.sticky, header.fcl-top");
    if (ribbon && header && !(header.previousElementSibling && header.previousElementSibling.classList.contains("season-ribbon"))) addRibbon(header);
    // Banners: the app's photo hero and blog post header, and the static pages' green hero.
    const hero = document.querySelector("main > section.text-white:first-child, main > article > header:first-child, section.fcl-hero");
    if (hero && hero.lastElementChild && !hero.querySelector(":scope > .season-deco")) decorate(hero);
    const footer = document.querySelector("footer");
    if (footer && !footer.querySelector(".season-greeting")) greet(footer);
  };
  const schedule = () => { if (!queued) { queued = true; requestAnimationFrame(apply); } };
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
  addEventListener("resize", () => document.querySelectorAll(".season-deco").forEach((deco) => {
    deco.style.setProperty("--fall", deco.parentElement.offsetHeight + 20 + "px");
  }));
  schedule();
})();
