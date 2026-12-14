/* Shared helpers: DOM lookup, reduced-motion, particles and screen juice. Depends on gsap + confetti. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
// reduced motion: durations collapse and travel distances drop to zero, holds and pacing stay
const T = d => (RM ? .01 : d);
const D = v => (RM ? 0 : v);

const PALETTE = {
  party: ["#FF77A8", "#FFC93C", "#7FE3FF", "#9BD35A", "#F4A9A3", "#B98CFF", "#FFFFFF"],
  club: ["#008357", "#FFFFFF", "#19D18A", "#FFC93C"],
  crumbs: ["#E3A857", "#C98D35", "#4A2C20"],
};

const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const isArabic = s => /[؀-ۿ]/.test(s);

const Fx = (() => {
  const layer = () => $("#fx");
  function center(el) { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r }; }

  // square confetti so it reads as pixels
  function confettiAt(opts) {
    if (RM || typeof confetti !== "function") return;
    confetti({ shapes: ["square"], scalar: 1.1, zIndex: 31, colors: PALETTE.party, ...opts });
  }
  function burst(el, n = 70, spread = 80, colors = PALETTE.party) {
    Sound.play("confetti");
    const c = center(el);
    confettiAt({ particleCount: n, spread, startVelocity: 42, colors, origin: { x: c.x / innerWidth, y: c.r.top / innerHeight + .1 } });
  }
  function clubBurst(y = .4) { confettiAt({ particleCount: 130, spread: 105, startVelocity: 46, colors: PALETTE.club, origin: { x: .5, y } }); }
  function bigConfetti(ms = 1400) {
    Sound.play("horn");
    if (RM || typeof confetti !== "function") return;
    const end = Date.now() + ms;
    (function frame() {
      confettiAt({ particleCount: 5, angle: 60, spread: 60, origin: { x: 0, y: .7 } });
      confettiAt({ particleCount: 5, angle: 120, spread: 60, origin: { x: 1, y: .7 } });
      if (Date.now() < end) requestAnimationFrame(frame);
    })();
  }
  function crumbs(el) {
    const c = center(el);
    confettiAt({ particleCount: 10, angle: 270, spread: 70, startVelocity: 6, gravity: 1.4, ticks: 70, scalar: .5, colors: PALETTE.crumbs, origin: { x: c.x / innerWidth, y: c.y / innerHeight } });
  }

  // glyphs drifting up from one element (towards another, if given)
  function floaters(fromEl, toEl, glyphs, n = 12) {
    const a = center(fromEl), b = toEl ? center(toEl) : { x: a.x, y: a.y - 300 };
    for (let i = 0; i < n; i++) {
      const h = document.createElement("span");
      h.className = "floater"; h.textContent = glyphs[i % glyphs.length];
      h.style.left = a.x + "px"; h.style.top = a.y - 40 + "px";
      layer().appendChild(h);
      gsap.to(h, {
        x: (b.x - a.x) * gsap.utils.random(.4, 1) + gsap.utils.random(-60, 60),
        y: (b.y - a.y) - gsap.utils.random(80, 260),
        scale: gsap.utils.random(.7, 1.6), rotate: gsap.utils.random(-30, 30),
        opacity: 0, duration: gsap.utils.random(1.4, 2.4), delay: i * .07, ease: "power1.out",
        onComplete: () => h.remove(),
      });
    }
  }

  // a shout that pops up and floats away (GOAL!, CEO!, +23,000)
  function chant(text, x, y, cls = "") {
    if (cls === "score-pop") Sound.play("coin");
    const c = document.createElement("span");
    c.className = "chant " + cls; c.textContent = text; c.dir = "auto";
    c.style.left = x + "px"; c.style.top = y + "px";
    layer().appendChild(c);
    gsap.fromTo(c, { xPercent: -50, scale: .4, opacity: 0, rotate: gsap.utils.random(-10, 10) }, { scale: 1, opacity: 1, duration: .25, ease: "back.out(3)" });
    gsap.to(c, { y: -60, opacity: 0, duration: .6, delay: .55, ease: "power1.in", onComplete: () => c.remove() });
  }

  function shake(amt = 12) { Sound.play("thud"); if (!RM) gsap.fromTo("#stage", { x: -amt }, { x: 0, duration: .6, ease: "elastic.out(1,.25)" }); }
  // a split-second freeze on big hits, like a fighting game
  function hitstop(ms = 90) {
    if (RM) return;
    gsap.globalTimeline.pause();
    setTimeout(() => gsap.globalTimeline.resume(), ms);
  }
  function flash(opacity = .55) { if (!RM) gsap.fromTo("#flash", { opacity }, { opacity: 0, duration: .28, ease: "power2.out" }); }

  // pixel sparks wherever you tap
  function sparks(x, y) {
    if (RM) return;
    for (let i = 0; i < 6; i++) {
      const s = document.createElement("i");
      s.className = "spark";
      s.style.left = x + "px"; s.style.top = y + "px";
      s.style.background = PALETTE.party[i % PALETTE.party.length];
      document.body.appendChild(s);
      const a = (i / 6) * Math.PI * 2 + Math.random() * .5, r = gsap.utils.random(26, 54);
      gsap.to(s, { x: Math.cos(a) * r, y: Math.sin(a) * r, opacity: 0, duration: .5, ease: "steps(5)", onComplete: () => s.remove() });
    }
  }

  return { center, burst, clubBurst, bigConfetti, crumbs, floaters, chant, shake, hitstop, flash, sparks };
})();
