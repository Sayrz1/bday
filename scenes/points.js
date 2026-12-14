/* Level 7: good boy points, as an XP bar. A few stingy points, -1000 for not working hard enough, +1 for the birthday. */
(() => {
  const { herAct, himAct, herSay, himSay, say, hop } = Cast;
  // little stars dancing round the card: [left %, top %, size px, colour]
  const STAR_SPOTS = [[-5, 12, 40, "#FFC93C"], [-7, 52, 30, "#F4A9A3"], [-4, 90, 36, "#7FE3FF"], [104, 8, 34, "#F4A9A3"],
                      [107, 48, 42, "#FFC93C"], [103, 88, 30, "#9BD35A"], [24, -6, 28, "#9BD35A"], [78, -7, 32, "#FFC93C"]];
  const SEGMENTS = 20;
  const starSVG = fill => `<svg viewBox="0 0 60 60" aria-hidden="true">
    <path d="M30 4 L37.6 20.4 L55.5 22.6 L42.2 35 L45.8 52.8 L30 44 L14.2 52.8 L17.8 35 L4.5 22.6 L22.4 20.4 Z" fill="${fill}" stroke="#0B0618" stroke-width="4" stroke-linejoin="round"/>
    <path d="M22 16 L25 12" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>
    <circle cx="25" cy="30" r="2.4" fill="#0B0618"/><circle cx="35" cy="30" r="2.4" fill="#0B0618"/>
    <path d="M25.5 35.5 Q30 40 34.5 35.5" fill="none" stroke="#0B0618" stroke-width="2.4" stroke-linecap="round"/>
    <ellipse cx="21" cy="35" rx="2.6" ry="1.6" fill="#FF77A8" opacity=".6"/><ellipse cx="39" cy="35" rx="2.6" ry="1.6" fill="#FF77A8" opacity=".6"/></svg>`;

  Game.scene("points", {
    name: "good girl points",
    bonus: 100000,
    html: `<div class="card pxbox" id="points" aria-live="polite">
      <p class="xp-title">official announcement 📣</p>
      <div class="score-big"><span class="plus">+</span><span id="gbp">0</span></div>
      <p class="label" id="gbpLabel">good girl points</p>
      <div class="xpbar" aria-hidden="true"></div>
      <ul id="reasons"></ul>
      <p id="lvl">1 whole point. well done!!!! 🏅</p>
      <div class="dance-stars">${STAR_SPOTS.map(([x, y, sz, c]) => `<span class="dance-star px-s" style="left:${x}%;top:${y}%;--sz:${sz}px">${starSVG(c)}</span>`).join("")}</div>
    </div>`,
    mount() { $("#points .xpbar").innerHTML = "<i></i>".repeat(SEGMENTS); },
    reset() { Screen.resetCard($("#points")); },
    play(ctx) {
      const t = gsap.timeline(), card = $("#points"), score = $("#gbp"), segs = $$("#points .xpbar i"), list = $("#reasons"), lvl = $("#lvl");
      // running totals, floored at 0 (she takes points away, but he can't go into debt)
      const runs = []; CONFIG.points.reduce((s, [, p]) => (runs.push(Math.max(0, s + p)), runs.at(-1)), 0);
      const dancers = $$(".dance-star", card), max = Math.max(1, ...runs), label = $("#gbpLabel");
      list.innerHTML = CONFIG.points.map(([r, p]) => `<li${p < 0 ? ' class="neg"' : ""}><span>${esc(r)}</span><b>${p < 0 ? "−" + Math.abs(p) : "+" + p}</b></li>`).join("");
      score.textContent = "0"; label.textContent = "good girl points"; segs.forEach(s => s.classList.remove("on")); gsap.set(lvl, { opacity: 0, scale: .6 });
      ctx.onLeave(() => { gsap.killTweensOf([...dancers, ...dancers.map(d => $("svg", d))]); Screen.hideCard(card); });
      t.to(herAct, { x: 0, rotate: 0, duration: .4 });
      Screen.popWords(t, Screen.setWords([{ t: "breaking news", cls: "tiny" }]), "<");
      t.set(card, { visibility: "visible" })
       .from(card, RM ? { opacity: 0, duration: .3 } : { y: 80, opacity: 0, rotate: -4, scale: .8, duration: .7, ease: "back.out(1.8)" }, ">-.1")
       .fromTo(dancers, { scale: 0, rotate: -120 }, { scale: 1, rotate: 0, duration: .45, stagger: .05, ease: "back.out(3)" }, "<.35")
       .call(() => {
         say(himSay, "points?? 👀");
         if (RM) return;
         // each star bobs, wiggles and sways on its own beat
         dancers.forEach((d, k) => {
           gsap.to(d, { y: -10 - (k % 3) * 3, duration: .32 + (k % 4) * .04, yoyo: true, repeat: -1, ease: "steps(3)", delay: k * .07 });
           gsap.to(d, { rotate: k % 2 ? 16 : -16, duration: .5 + (k % 3) * .08, yoyo: true, repeat: -1, ease: "steps(3)" });
         });
       }, null, ">");
      const total = { v: 0 };
      $$("li", list).forEach((li, k) => {
        const target = runs[k], neg = CONFIG.points[k][1] < 0;
        // slow on purpose: each row gets time to be read before the next one lands
        hop(t, herAct, -22, k === 0 ? ">.6" : neg ? ">1.6" : ">1.1").call(() => Sound.play("stamp"), null, "<");
        t.from(li, { opacity: 0, x: -30, duration: .45, ease: "back.out(2)" }, "<");
        if (neg) {
          // a beat to read it, then he's shook
          t.call(() => {
            Fx.shake(22); Fx.hitstop(200); Sound.play("hurt");
            say(himSay, "NOOOO WHERE DID MY POINTS GO 😭😭", 3400); say(herSay, "give my hoodie back 😤", 3400);
          }, null, ">1.2");
          if (!RM) t.to(himAct, { x: 18, rotate: 6, duration: .06, yoyo: true, repeat: 9, ease: "none" }, "<")
                    .set(himAct, { x: 0, rotate: 0 });
        }
        t.to(total, { v: target, duration: neg ? 2.4 : .9, ease: neg ? "power2.in" : "power1.out", onUpdate: () => {
           const v = Math.round(total.v);
           score.textContent = v; label.textContent = v === 1 ? "good girl point" : "good girl points";
           const lit = Math.round(total.v / max * SEGMENTS);
           segs.forEach((s, n) => s.classList.toggle("on", n < lit));
           Sound.play("tick");
         } }, neg ? "<.3" : "<.25")
         .call(() => Sound.play(neg ? "clunk" : "ding"), null, ">-.1");
      });
      t.to(lvl, { opacity: 1, scale: 1, duration: .5, ease: "back.out(3)" }, ">1")
       .call(() => {
         Sound.play("levelup"); Fx.burst(card, 90, 120); Fx.hitstop(120);
         say(himSay, "+1?? LET'S GOOO 🥰", 2400); say(herSay, "don't get used to it 🏅", 2400);
         Cast.starEyes("him", 2000);
         // the stars celebrate: a big jump and a full spin each, one after another
         if (!RM) dancers.forEach((d, k) => gsap.timeline({ delay: k * .06 })
           .to($("svg", d), { y: -34, rotate: 360, scale: 1.35, duration: .45, ease: "power2.out" })
           .to($("svg", d), { y: 0, scale: 1, duration: .4, ease: "bounce.out" })
           .set($("svg", d), { rotate: 0 }));
       }, null, "<");
      hop(t, himAct, -44, "<"); hop(t, himAct, -44, ">");
      return t;
    },
  });
})();
