/* The real WLCW logo turns into the RAW Solutions circles.
   drawMorph(svg, t) draws the frame at t seconds. playMorph(svg) plays it once in the page.
   Logo layers (cut from the WLCW logo file): logo-base.png, logo-swoosh1.png, logo-swoosh2.png, logo-text.png
   Options on the <svg>: data-src="assets/" (folder of the layers), data-tag="1" adds the three habits line. */
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const CY = "#38B2E6", ST = "#496175", BK = "#000000";
  const CX = 300, CYY = 170, R0 = 120;
  const SIZE = 480 * R0 / 218;              // logo file: circle radius 218 in a 480px square
  const cl = (x) => Math.max(0, Math.min(1, x));
  const seg = (t, a, b) => cl((t - a) / (b - a));
  const eo = (x) => 1 - Math.pow(1 - x, 3);
  const ei = (x) => x * x * x;
  const eio = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const back = (x) => { const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const mix = (a, b, k) => a + (b - a) * k;
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const col = (a, b, k) => { const A = rgb(a), B = rgb(b); return "rgb(" + A.map((v, i) => Math.round(mix(v, B[i], k))).join(",") + ")"; };
  const el = (n, at, p) => { const e = document.createElementNS(NS, n); for (const k in at) e.setAttribute(k, at[k]); if (p) p.appendChild(e); return e; };
  const xf = (e, s, r, dx, dy, sx, sy) => e.setAttribute("transform",
    "translate(" + (CX + (dx || 0)) + " " + (CYY + (dy || 0)) + ") rotate(" + (r || 0) + ") scale(" + (sx == null ? s : sx) + " " + (sy == null ? s : sy) + ") translate(" + -CX + " " + -CYY + ")");

  function build(svg) {
    const src = svg.dataset.src || "assets/";
    const tag = svg.dataset.tag === "1";
    svg.setAttribute("viewBox", tag ? "0 0 600 470" : "0 0 600 420");
    svg.innerHTML = "";
    const P = { c: [], l: [], tag };
    const img = (f) => el("image", { href: src + f, x: CX - SIZE / 2, y: CYY - SIZE / 2, width: SIZE, height: SIZE }, svg);
    [0, 1, 2].forEach((i) => { P.c[i] = el("circle", { cx: CX, cy: CYY, r: R0, stroke: "#fff", "stroke-width": 0 }, svg); });
    P.base = img("logo-base.png");
    P.text = img("logo-text.png");
    P.s1 = img("logo-swoosh1.png");
    P.s2 = img("logo-swoosh2.png");
    const defs = el("defs", {}, svg);
    const f = el("filter", { id: "cyanSw" }, defs);
    el("feFlood", { "flood-color": CY, result: "c" }, f);
    el("feComposite", { in: "c", in2: "SourceAlpha", operator: "in" }, f);
    P.c1 = img("logo-swoosh1.png"); P.c1.setAttribute("filter", "url(#cyanSw)");
    P.c2 = img("logo-swoosh2.png"); P.c2.setAttribute("filter", "url(#cyanSw)");
    ["R", "A", "W"].forEach((ch, i) => {
      const t = el("text", { "text-anchor": "middle", "dominant-baseline": "central", "font-family": "Montserrat, Arial, sans-serif", "font-weight": 900, "font-size": 80 }, svg);
      t.textContent = ch; t.setAttribute("fill", "#fff"); P.l[i] = t;
    });
    P.pill = el("rect", { x: CX - 236, y: 296, width: 472, height: 68, rx: 34, fill: "#121212" }, svg);
    P.sol = el("text", { x: CX, y: 330, "text-anchor": "middle", "font-family": "Montserrat, Arial, sans-serif", "font-weight": 800, "font-size": 34, "dominant-baseline": "central" }, svg);
    P.sol.textContent = "SOLUTIONS";
    if (tag) {
      P.tag = el("text", { x: CX, y: 398, "text-anchor": "middle", "font-family": "Montserrat, Arial, sans-serif", "font-weight": 700, "font-size": 21, fill: ST }, svg);
      P.tag.textContent = "Real food · Accountability · Walk & Workout";
    }
    svg.__p = P; return P;
  }

  function drawMorph(svg, t) {
    const P = svg.__p || build(svg);
    const ink = svg.dataset.ink || "#000";
    const xs = [164, 300, 436], fills = ["#237BA8", CY, ST];

    // 1. the real logo pops in with a small twist (0 - .75s)
    const pin = back(seg(t, 0, .75)), fin = eo(seg(t, 0, .4));
    const twist = mix(-25, 0, eo(seg(t, 0, .75)));
    // breathing hold (.75 - 1.35s)
    const breath = 1 + .025 * Math.sin(seg(t, .75, 1.35) * Math.PI);
    // 2. swooshes wind up, then whip round and fly out (1.0 - 2.15s)
    const wind = -12 * eio(seg(t, 1.0, 1.35));
    const whip = 420 * ei(seg(t, 1.35, 2.15));
    const fly = eio(seg(t, 1.55, 2.15));
    // 3. WLCW lifts away (1.45 - 2.0s)
    const lift = eio(seg(t, 1.45, 2.0));
    // 4. circle squashes, flattens to plain colour and splits (2.0 - 3.05s)
    const squash = Math.sin(seg(t, 2.0, 2.3) * Math.PI) * .06;
    const flat = eio(seg(t, 2.0, 2.35));
    const sp = back(seg(t, 2.25, 3.05));
    const spc = eio(seg(t, 2.25, 3.05));

    const s0 = Math.max(0, pin) * breath;
    // logo base: fades to flat circles underneath once split begins
    P.base.style.opacity = fin * (1 - flat);
    xf(P.base, s0, twist, 0, 0, s0 * (1 + squash), s0 * (1 - squash));
    P.text.style.opacity = fin * (1 - lift);
    xf(P.text, s0 * mix(1, .7, lift), twist, 0, -40 * lift);
    const out = cl(fly * 2.2), gone = eio(seg(t, 1.95, 2.3));
    [P.s1, P.s2, P.c1, P.c2].forEach((s) => xf(s, s0 * mix(1, 1.6, fly), twist + wind + whip));
    P.s1.style.opacity = P.s2.style.opacity = fin * (1 - out);
    P.c1.style.opacity = P.c2.style.opacity = fin * out * (1 - gone);

    const R = mix(R0, 85, spc);
    P.c.forEach((c, i) => {
      c.setAttribute("cx", mix(CX, xs[i], sp).toFixed(2));
      c.setAttribute("r", (R * (i === 0 ? 1 : 1)).toFixed(2));
      c.setAttribute("fill", col("#3aaee0", fills[i], spc));
      c.style.opacity = flat;
      c.setAttribute("stroke-width", (9 * spc).toFixed(2));
      if (spc < .05) c.setAttribute("transform", "translate(" + CX + " " + CYY + ") scale(" + (1 + squash) + " " + (1 - squash) + ") translate(" + -CX + " " + -CYY + ")");
      else c.removeAttribute("transform");
    });

    // 5. letters pop (2.9 - 3.6s)
    P.l.forEach((l, i) => {
      const k = back(seg(t, 2.9 + i * .13, 3.35 + i * .13));
      l.setAttribute("x", xs[i]); l.setAttribute("y", CYY + 3);
      l.setAttribute("transform", "translate(" + xs[i] + " " + (CYY + 3) + ") scale(" + Math.max(0, k) + ") translate(" + -xs[i] + " " + -(CYY + 3) + ")");
      l.style.opacity = cl(k * 1.6);
    });
    // 6. SOLUTIONS tracks in (3.45 - 4.2s)
    const so = eo(seg(t, 3.45, 4.2));
    P.sol.setAttribute("fill", "#fff");
    P.sol.style.opacity = so;
    P.pill.style.opacity = so;
    P.pill.setAttribute("transform", "translate(" + CX + " 330) scale(" + mix(.85, 1, so).toFixed(3) + " 1) translate(" + -CX + " -330)");
    P.sol.setAttribute("letter-spacing", mix(34, 14, so).toFixed(1));
    if (P.tag) { const g = eo(seg(t, 4.15, 4.8)); P.tag.style.opacity = g; P.tag.setAttribute("transform", "translate(0 " + mix(12, 0, g) + ")"); }
  }

  function playMorph(svg) {
    build(svg);
    const len = svg.__p.tag ? 4.8 : 4.25;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { drawMorph(svg, len); return; }
    let t0 = null, run = false;
    const step = (now) => { if (t0 === null) t0 = now; const t = (now - t0) / 1000; drawMorph(svg, Math.min(t, len)); if (t < len) requestAnimationFrame(step); else run = false; };
    const go = () => { if (run) return; run = true; t0 = null; requestAnimationFrame(step); };
    drawMorph(svg, 0);
    // wait for the logo layers so the first frames are not blank
    Promise.all(["logo-base", "logo-text", "logo-swoosh1", "logo-swoosh2"].map((f) => new Promise((r) => { const i = new Image(); i.onload = i.onerror = r; i.src = (svg.dataset.src || "assets/") + f + ".png"; }))).then(go);
    svg.addEventListener("click", go);
  }
  window.drawMorph = drawMorph; window.playMorph = playMorph;
})();
