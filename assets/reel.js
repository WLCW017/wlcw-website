/* WLCW photo reel: a moving, swipeable, clickable photo carousel with a lightbox.
   Use: <div class="reel" data-photos='[{"src":"assets/walks/x.jpg","tag":"Caption"}]'></div>
   then load this file once at the end of the page. */
(function () {
  const css = `
.reel{position:relative}
.reel-view{overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;cursor:grab}
.reel-view::-webkit-scrollbar{display:none}
.reel-track{display:flex;gap:14px;width:max-content;padding:4px 0}
.reel-tile{flex:none;width:clamp(240px,30vw,400px);aspect-ratio:4/3;border-radius:20px;overflow:hidden;position:relative;border:0;padding:0;background:#d9dddf;cursor:zoom-in}
.reel-tile img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .6s}
.reel-tile:hover img,.reel-tile:focus-visible img{transform:scale(1.04)}
.reel-tile em{position:absolute;left:12px;bottom:12px;font-style:normal;background:#000;color:#fff;font:800 12px/1 Montserrat,system-ui,sans-serif;padding:7px 12px;border-radius:999px;max-width:calc(100% - 24px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.reel-tile:focus-visible{outline:3px solid #38B2E6;outline-offset:3px}
.reel-btns{display:flex;gap:8px;margin-top:14px}
.reel-btns button{width:46px;height:46px;border-radius:50%;border:2px solid currentColor;background:transparent;color:inherit;font:800 18px/1 system-ui;cursor:pointer;opacity:.85}
.reel-btns button:hover{background:#38B2E6;border-color:#38B2E6;color:#000;opacity:1}
.reel-box{position:fixed;inset:0;background:rgba(0,0,0,.92);z-index:2147483000;display:none;align-items:center;justify-content:center;padding:4vw}
.reel-box.on{display:flex}
.reel-box figure{margin:0;max-width:min(1100px,92vw);text-align:center}
.reel-box img{max-width:100%;max-height:78vh;border-radius:16px;display:block;margin:0 auto}
.reel-box figcaption{color:#fff;font:700 15px/1.4 Montserrat,system-ui,sans-serif;margin-top:14px}
.reel-box button{position:absolute;width:52px;height:52px;border-radius:50%;border:0;background:#38B2E6;color:#000;font:800 22px/1 system-ui;cursor:pointer}
.reel-box .x{top:18px;right:18px}.reel-box .p{left:18px;top:50%}.reel-box .n{right:18px;top:50%}
@media(max-width:600px){.reel-box .p,.reel-box .n{top:auto;bottom:18px}.reel-box .p{left:30%}.reel-box .n{right:30%}}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  const esc = t => String(t).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* one shared lightbox */
  const box = document.createElement("div");
  box.className = "reel-box"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "Photo viewer");
  box.innerHTML = '<figure><img alt=""><figcaption></figcaption></figure><button class="p" aria-label="Previous photo">&larr;</button><button class="n" aria-label="Next photo">&rarr;</button><button class="x" aria-label="Close">&times;</button>';
  document.body.appendChild(box);
  let cur = null, idx = 0, opener = null;
  const show = () => { const p = cur[idx]; box.querySelector("img").src = p.src; box.querySelector("img").alt = p.tag || "WLCW community photo"; box.querySelector("figcaption").textContent = p.tag || ""; };
  const open = (list, i, from) => { cur = list; idx = i; opener = from; show(); box.classList.add("on"); box.querySelector(".x").focus(); };
  const close = () => { box.classList.remove("on"); if (opener) opener.focus(); };
  box.querySelector(".x").onclick = close;
  box.querySelector(".p").onclick = () => { idx = (idx - 1 + cur.length) % cur.length; show(); };
  box.querySelector(".n").onclick = () => { idx = (idx + 1) % cur.length; show(); };
  box.addEventListener("click", e => { if (e.target === box) close(); });
  document.addEventListener("keydown", e => {
    if (!box.classList.contains("on")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") box.querySelector(".p").click();
    if (e.key === "ArrowRight") box.querySelector(".n").click();
  });

  document.querySelectorAll(".reel[data-photos]").forEach(reel => {
    let list = [];
    try { list = JSON.parse(reel.dataset.photos); } catch (e) { return; }
    if (!list.length) return;
    const tile = (p, i, copy) => '<button class="reel-tile" data-i="' + i + '"' + (copy ? ' tabindex="-1" aria-hidden="true"' : ' aria-label="Open photo: ' + esc(p.tag || "community photo") + '"') + '><img src="' + esc(p.src) + '" alt="' + esc(p.tag || "WLCW community") + '" loading="lazy">' + (p.tag ? "<em>" + esc(p.tag) + "</em>" : "") + "</button>";
    /* drawn twice so it can loop without a gap */
    reel.innerHTML = '<div class="reel-view"><div class="reel-track">' + list.map((p, i) => tile(p, i, 0)).join("") + list.map((p, i) => tile(p, i, 1)).join("") + '</div></div>' + (reel.dataset.btns === "0" ? "" : '<div class="reel-btns"><button class="rp" aria-label="Scroll back">&larr;</button><button class="rn" aria-label="Scroll forward">&rarr;</button></div>');
    const view = reel.querySelector(".reel-view"), track = reel.querySelector(".reel-track");
    let hold = 0, last = performance.now();
    const pauseFor = ms => { hold = performance.now() + ms; };
    ["pointerdown", "wheel", "touchstart", "focusin"].forEach(ev => view.addEventListener(ev, () => pauseFor(4000), { passive: true }));
    view.addEventListener("mouseenter", () => pauseFor(1e9));
    view.addEventListener("mouseleave", () => pauseFor(800));
    const step = () => { const t = track.querySelector(".reel-tile"); return t ? t.offsetWidth + 14 : 300; };
    /* rows that share data-group move together when the arrows are used */
    const grp = reel.dataset.group || "";
    const rows = (window.__reelRows = window.__reelRows || {});
    (rows[grp] = rows[grp] || []).push({ view, step, pauseFor });
    const move = d => (grp ? rows[grp] : [{ view, step, pauseFor }]).forEach(r => { r.pauseFor(5000); r.view.scrollBy({ left: d * r.step(), behavior: "smooth" }); });
    const rp = reel.querySelector(".rp"), rn = reel.querySelector(".rn");
    if (rp) rp.onclick = () => move(-1);
    if (rn) rn.onclick = () => move(1);
    track.addEventListener("click", e => { const b = e.target.closest(".reel-tile"); if (b) open(list, +b.dataset.i, b); });
    /* data-dir="rev" drifts the other way, so two stacked rows pass each other */
    const rev = reel.dataset.dir === "rev";
    let pos = 0, ready = !rev;
    const tick = now => {
      const half = track.scrollWidth / 2;
      if (!ready && half > 0) { pos = half; view.scrollLeft = pos; ready = true; }
      if (!still && ready && now > hold && !box.classList.contains("on")) {
        pos += (rev ? -1 : 1) * Math.min(now - last, 50) * (parseFloat(reel.dataset.speed) || 0.04);
        if (pos >= half) pos -= half;
        if (rev && pos <= 0) pos += half;
        view.scrollLeft = pos;
      } else {
        pos = view.scrollLeft;
        if (pos >= half) { pos -= half; view.scrollLeft = pos; }
        if (pos <= 0 && now < hold) { pos += half; view.scrollLeft = pos; }
      }
      last = now; requestAnimationFrame(tick);
    };
    requestAnimationFrame(t => { last = t; tick(t); });
  });
})();
