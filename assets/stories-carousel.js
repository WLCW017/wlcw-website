/* Member stories banner (home page). Reads window.WLCW_STORIES from assets/stories.js */
(function(){
  var STORIES = window.WLCW_STORIES || [];
  var track = document.getElementById("track"), bookEl = document.getElementById("book");
  if (!track || !bookEl || !STORIES.length) return;
  var esc = function(t){ return String(t).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
  var card = function(x, i){
    var pics = '<div class="ph"><img src="'+esc(x.before)+'" alt="Before" loading="lazy"><em>Before</em></div><div class="ph after"><img src="'+esc(x.after)+'" alt="After" loading="lazy"><em>After</em></div>';
    var quote = (x.result ? '<strong class="res">'+esc(x.result)+'</strong>' : '') + (x.quote ? '<blockquote>&ldquo;'+esc(x.quote)+'&rdquo;</blockquote>' : '');
    var href = x.link ? esc(x.link) : "https://www.facebook.com/WLCW.AU";
    return '<a class="story" href="'+href+'" target="_blank" rel="noopener"'+(i ? ' tabindex="-1" aria-hidden="true"' : '')+'><div class="pair">'+pics+'</div><div class="txt">'+quote+'<span class="who">'+esc(x.who)+'</span><span class="go">Read the full story &rarr;</span></div></a>';
  };
  var list = STORIES.slice();
  while (list.length < 4) list = list.concat(STORIES);
  track.innerHTML = list.map(function(x){ return card(x, 0); }).join("") + list.map(function(x){ return card(x, 1); }).join("");
  var note = document.getElementById("storyNote"); if (note) note.textContent = window.WLCW_STORY_NOTE || "";
  var pause = document.getElementById("pause");
  pause.addEventListener("click", function(){
    var on = bookEl.classList.toggle("paused");
    pause.setAttribute("aria-pressed", String(on));
    pause.innerHTML = on ? "&#9654;" : "&#10074;&#10074;";
    pause.setAttribute("aria-label", on ? "Play the stories" : "Pause the stories");
  });
  var view = bookEl, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hold = 0, last = performance.now(), pos = 0, seen = true;
  var hit = function(ms){ hold = performance.now() + ms; };
  ["pointerdown","wheel","touchstart","focusin"].forEach(function(ev){ view.addEventListener(ev, function(){ hit(5000); }, { passive: true }); });
  view.addEventListener("pointerenter", function(e){ if (e.pointerType === "mouse") hit(1e9); });
  view.addEventListener("pointerleave", function(e){ if (e.pointerType === "mouse") hit(800); });
  if (window.IntersectionObserver) new IntersectionObserver(function(e){ seen = e[0].isIntersecting; }).observe(view);
  var half = function(){ return track.scrollWidth / 2; };
  var step = function(){ var c = track.querySelector(".story"); return c ? c.offsetWidth + 18 : 320; };
  document.getElementById("prevStory").addEventListener("click", function(){
    hit(6000);
    if (view.scrollLeft < step()) view.scrollLeft += half();
    view.scrollBy({ left: -step(), behavior: "smooth" });
  });
  document.getElementById("nextStory").addEventListener("click", function(){
    hit(6000);
    if (view.scrollLeft + step() >= half()) view.scrollLeft -= half();
    view.scrollBy({ left: step(), behavior: "smooth" });
  });
  var tick = function(now){
    var h = half();
    if (!still && seen && now > hold && !bookEl.classList.contains("paused")) {
      pos += Math.min(now - last, 50) * 0.04;
      if (pos >= h) pos -= h;
      view.scrollLeft = pos;
    } else {
      pos = view.scrollLeft;
      if (pos >= h) { pos -= h; view.scrollLeft = pos; }
    }
    last = now; requestAnimationFrame(tick);
  };
  requestAnimationFrame(function(t){ last = t; tick(t); });
})();
