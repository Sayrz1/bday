/* The two stars of the show. Scenes move them; props on them (crown, pin, cookie, food, gift) belong to the scenes that use them. */
const Cast = (() => {
  const her = $("#her"), him = $("#him");
  const herAct = $(".act", her), himAct = $(".act", him), herBob = $(".bob", her), himBob = $(".bob", him);
  const herSay = $("#herSay"), himSay = $("#himSay"), himArm = $(".arm", him);
  const timers = new WeakMap();

  function say(el, text, ms = 1900) {
    el.textContent = text;
    // they "talk": a few chirps, about one per word
    Sound.play("babble", "her", Math.min(8, Math.max(2, text.split(/\s+/).length + 1)));
    gsap.killTweensOf(el);
    // measure the bubble at full size and nudge it back inside the screen if a long line would spill off the edge
    gsap.set(el, { scale: 1, xPercent: -50, x: 0 });
    const r = el.getBoundingClientRect(), m = 8;
    const dx = !r.width ? 0 : r.left < m ? m - r.left : r.right > innerWidth - m ? innerWidth - m - r.right : 0;
    gsap.fromTo(el, { scale: 0, xPercent: -50, x: dx }, { scale: 1, xPercent: -50, x: dx, duration: T(.4), ease: "back.out(3)", transformOrigin: "50% 100%" });
    clearTimeout(timers.get(el));
    timers.set(el, setTimeout(() => gsap.to(el, { scale: 0, duration: .2, ease: "power2.in" }), ms));
  }
  const hop = (t, act, h = -30, at) => t.call(() => Sound.play("hop"), null, at).to(act, { y: D(h), duration: .16, yoyo: true, repeat: 1, ease: "power2.out" }, "<");
  const hopNow = (act, h) => hop(gsap.timeline(), act, h);

  function showHim(on = true) { gsap.set(him, { visibility: on ? "visible" : "hidden" }); }
  // smaller, so cards and letters have the room
  function compact(on) { $("#stage").classList.toggle("compact", on); }

  // gold sparkle stars over a character's eyes (eye positions are in the cutout image's own pixels)
  const EYES = { her: { w: 734, h: 900, eyes: [[257, 340], [432, 324]], r: 50 }, him: { w: 724, h: 900, eyes: [[258, 335], [430, 325]], r: 46 } };
  function starEyes(who, ms = 2400) {
    const e = EYES[who], bob = who === "her" ? herBob : himBob, s = e.r;
    const star = ([x, y]) => `<g class="star" data-o="${x} ${y}"><path class="twinkle" d="M${x} ${y - s} Q${x + s * .18} ${y - s * .18} ${x + s} ${y} Q${x + s * .18} ${y + s * .18} ${x} ${y + s} Q${x - s * .18} ${y + s * .18} ${x - s} ${y} Q${x - s * .18} ${y - s * .18} ${x} ${y - s}Z" fill="#FFC93C" stroke="#0B0618" stroke-width="5" stroke-linejoin="round"/><circle cx="${x - s * .22}" cy="${y - s * .22}" r="${s * .12}" fill="#fff"/></g>`;
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", `0 0 ${e.w} ${e.h}`);
    svg.setAttribute("aria-hidden", "true");
    svg.classList.add("star-eyes");
    svg.innerHTML = e.eyes.map(star).join("");
    bob.appendChild(svg);
    // each star spins and pulses around its eye's exact point (svgOrigin), never around a measured box, so it can't drift off the eye
    $$(".star", svg).forEach(g => {
      const o = g.dataset.o;
      gsap.fromTo(g, { scale: 0, rotate: -90, svgOrigin: o }, { scale: 1, rotate: 0, svgOrigin: o, duration: .4, ease: "back.out(3)" });
      if (!RM) gsap.to(g, { scale: 1.15, rotate: 12, svgOrigin: o, duration: .25, yoyo: true, repeat: Math.max(1, Math.floor(ms / 250) - 3), delay: .4, ease: "sine.inOut" });
    });
    gsap.to(svg, { opacity: 0, duration: .35, delay: ms / 1000, onComplete: () => svg.remove() });
  }

  // the first-meeting wave, finally returned
  function waveBack() {
    Sound.play("giggle");
    say(herSay, "👋👋👋 hiii", 2600);
    Fx.floaters(her, him, ["👋", "🤍"], 8);
    const t = gsap.timeline();
    hop(t, herAct, -26); hop(t, herAct, -26, ">");
    t.call(() => { say(himSay, "hiii back 🥹👋", 2600); Sound.play("chime"); }, null, ">-.1")
     // her art is already mid-wave, so the whole of her rocks side to side instead of one arm
     .to(himAct, { rotate: D(-6), duration: .2, ease: "back.out(2)" }, "<")
     .to(himAct, { rotate: D(6), duration: .2, yoyo: true, repeat: 5, ease: "sine.inOut" })
     .to(himAct, { rotate: 0, duration: T(.45), ease: "power2.inOut" });
    return t;
  }

  // back to standing at their marks, nothing in hand
  function reset() {
    gsap.killTweensOf([her, him, herAct, himAct, herBob, himBob, himArm]);
    gsap.set([herAct, himAct], { x: 0, y: 0, rotate: 0 });
    gsap.set([her, him], { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 });
    gsap.set(himArm, { rotate: 0 });
    gsap.set(herBob, { clearProps: "transform" });
    showHim(false);
    compact(false);
  }

  return { her, him, herAct, himAct, herBob, himBob, herSay, himSay, himArm, say, hop, hopNow, showHim, compact, starEyes, waveBack, reset };
})();

/* Pixels: every .px sprite renders through an SVG pixelate filter. The secret ending upgrades the graphics to HD. */
const Pixels = (() => {
  const SIZES = { s: 3, m: 4, l: 6 };
  function setBlock(id, b) {
    const f = document.getElementById("px-" + id);
    const h = Math.max(1, Math.floor(b / 2));
    f.querySelector("feFlood").setAttribute("x", h);
    f.querySelector("feFlood").setAttribute("y", h);
    f.querySelector("feComposite").setAttribute("width", b);
    f.querySelector("feComposite").setAttribute("height", b);
    f.querySelector("feMorphology").setAttribute("radius", h);
  }
  function lowRes() { document.documentElement.classList.remove("hd"); Object.entries(SIZES).forEach(([k, b]) => setBlock(k, b)); }
  // steps down the block size like a console re-rendering, then drops the filter
  function upgrade() {
    const t = gsap.timeline();
    [.66, .4, .2].forEach((k, i) => t.call(() => { Object.entries(SIZES).forEach(([id, b]) => setBlock(id, Math.max(1, Math.round(b * k)))); Sound.play("blip"); }, null, i * .22));
    t.call(hd, null, .66);
    return t;
  }
  function hd() { document.documentElement.classList.add("hd"); }
  lowRes();
  return { lowRes, upgrade, hd };
})();
