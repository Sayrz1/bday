/* Levels 1-6: the hello, the crown, the chips, the stats, "special" and the favourite-sister badge. */
(() => {
  const { her, him, herAct, himAct, herSay, himSay, himArm, say, hop } = Cast;
  const crown = $("#him .crown"), hat = $("#her .hat"), pin = $("#him .badge-pin"), cookie = $("#him .promo-cookie");
  const { sub, chips, setWords, popWords, setSub } = Screen;

  Game.scene("birthday", {
    name: "it's your birthday",
    play() {
      // one thing at a time, so the eye always knows where to look:
      // a breath of empty stage, she walks in, her tag, then the words, then her line, then the small print
      const t = gsap.timeline();
      const ws = setWords([{ t: "it's your", cls: "sm" }, { t: "birthday!!", cls: "xl" }]);
      const IN = .7;                  // the quiet beat before she enters
      t.fromTo(her, { x: "-70vw" }, { x: 0, duration: T(1.7), ease: "steps(20)" }, IN);
      if (!RM) for (let k = 0; k < 3; k++) {
        t.to(herAct, { y: -30, duration: .17, ease: "power1.out" }, IN + k * .5).call(() => Sound.play("hop"), null, "<")
         .to(herAct, { y: 0, duration: .17, ease: "power1.in" }, IN + k * .5 + .17);
      }
      // once she's standing still, her greeting pops mid-screen (and is gone before the words arrive)
      t.call(() => Fx.chant("HEY SIS", innerWidth / 2, innerHeight / 2, "score-pop"), null, ">+.15");
      popWords(t, ws.slice(0, 2), ">+1.1", .25);   // (gsap.from keeps each word hidden until its turn)
      // the big word gets its own moment
      t.from(ws[2], RM ? { opacity: 0, duration: .3 } : { opacity: 0, scale: .3, y: 30, duration: .75, ease: "back.out(2)" }, ">.45")
       .call(() => Sound.play("pop"), null, "<");
      t.call(() => { say(herSay, "surpriiise!! 🎉"); Sound.play("giggle"); Fx.burst(her); }, null, ">.6");
      t.to(hat, { y: -36, rotate: -40, duration: .25, ease: "power2.out", yoyo: true, repeat: 1 }, "<");
      t.from(sub, { opacity: 0, y: 14, duration: .6, onStart: () => setSub("(yes, today is officially about you)") }, ">+1");
      return t;
    },
  });

  // he arrives, and a crown power-up lands on his head
  Game.scene("best", {
    name: "you're the best",
    reset() { gsap.set(crown, { y: "-80vh", rotate: -50 }); },
    settle() { Cast.showHim(); gsap.set(crown, { y: 0, rotate: -6 }); },
    play() {
      const t = gsap.timeline();
      Cast.showHim();
      t.call(() => { Sound.play("whoosh"); Fx.chant("A WILD BIRTHDAY GIRL APPEARED", innerWidth / 2, innerHeight * .55, "score-pop"); })
       .fromTo(him, { x: "70vw" }, { x: 0, duration: T(1), ease: "power3.out" });
      if (!RM) t.to(himAct, { rotate: 5, duration: .12, yoyo: true, repeat: 7, ease: "sine.inOut" }, 0).set(himAct, { rotate: 0 });
      t.fromTo(crown, { y: "-80vh", rotate: -50 }, { y: 0, rotate: -6, duration: T(1), ease: "bounce.out" }, ">-.1")
       .call(() => { Sound.play("powerup"); Sound.play("gasp"); say(himSay, "a crown? for me??"); const c = Fx.center(crown); Fx.chant("CROWN GET!", c.x, c.r.top - 20, "score-pop"); }, null, ">-.35");
      const ws = setWords([{ t: "you're the best." }, { t: "EVER.", cls: "stamp" }]);
      popWords(t, ws.slice(0, 3), ">.2");
      t.from(ws[3], RM ? { opacity: 0, duration: .3 } : { scale: 4.5, opacity: 0, rotate: -24, duration: .42, ease: "power4.in" }, ">.15")
       .call(() => { Sound.play("stamp"); Fx.shake(); Fx.hitstop(); }, null, ">");
      t.to(herAct, { rotate: 9, x: "3vw", duration: .4, ease: "back.out(3)" }, "<")
       .call(() => { say(herSay, "yes YOU 👉"); Sound.play("giggle"); }, null, "<");
      return t;
    },
  });

  Game.scene("always", {
    name: "always have been",
    play() {
      const t = gsap.timeline();
      t.to(herAct, { rotate: 0, x: 0, duration: .35, ease: "power2.out" });
      popWords(t, setWords([{ t: "and always" }, { t: "have been.", cls: "sm" }]), ">");
      chips.innerHTML = CONFIG.chips.map(([c, e]) => `<span class="chip">${esc(c)} <i>${e}</i></span>`).join("");
      $$(".chip", chips).forEach((c, k) => {
        t.to(herAct, { y: -18, duration: .12, yoyo: true, repeat: 1, ease: "power1.out" }, k === 0 ? ">.2" : ">.3")
         .call(() => Sound.play("hop"), null, "<")
         .from(c, { opacity: 0, y: 24, scale: .5, duration: .38, ease: "back.out(3)" }, "<")
         .call(() => { Sound.play("ding"); Fx.burst(c, 18, 55); }, null, "<.1");
      });
      t.call(() => { say(herSay, "no debate. facts. 📌"); Fx.bigConfetti(); Fx.floaters(her, null, ["🤍", "🍰", "🎀", "🫶", "🍓", "💚", "✨"], 16); Sound.play("giggle"); }, null, ">");
      if (!RM) t.to($$(".chip", chips), { y: -8, rotate: () => gsap.utils.random(-4, 4), duration: .22, yoyo: true, repeat: 1, stagger: .06, ease: "power2.out" }, "<");
      return t;
    },
  });

  // an RPG character sheet
  Game.scene("stats", {
    name: "23 years of you",
    html: `<div class="card pxbox" id="stats" aria-live="polite"></div>`,
    reset() { Screen.resetCard($("#stats")); },
    play(ctx) {
      const t = gsap.timeline(), stats = $("#stats"), age = CONFIG.age, days = Math.round(age * 365.25);
      // rounded on purpose: the exact figures depend on his birth date
      const floorTo = (n, step) => Math.floor(n / step) * step;
      const rows = [[age, "", "years"], [age * 12, "", "months"], [floorTo(days, 100), "+", "days"],
        [floorTo(days * 24 / 1000, 1), "K+", "hours"], [floorTo(days * 24 * 60 / 1e6, 1), "M+", "minutes"]];
      stats.innerHTML = `<p class="sheet-title">PLAYER STATS · LV ${age}</p>` +
        rows.map(([n, suf, l]) => `<div class="tile"><b data-n="${n}" data-suf="${suf}">0</b><span>${l}</span></div>`).join("") +
        `<div class="tile big"><b>∞</b><span>reasons i'm glad you were born</span></div>` +
        [["countless", "inside jokes 😂"], ["endless", "late-night talks 🌙"], ["infinite", "hugs owed 🤗"]]
          .map(([w, l]) => `<div class="tile win"><b>${w}</b><span>${l}</span></div>`).join("");
      ctx.onLeave(() => Screen.hideCard(stats));
      popWords(t, setWords([{ t: `${age} years of you`, cls: "sm" }]), ">");
      t.set(stats, { visibility: "visible" })
       .from(stats, RM ? { opacity: 0, duration: .3 } : { y: 60, opacity: 0, scale: .9, duration: .6, ease: "back.out(1.7)" }, "<.1");
      $$(".tile", stats).forEach((tile, k) => {
        const b = $("b", tile), n = +b.dataset.n || 0, o = { v: 0 };
        t.from(tile, { opacity: 0, y: 16, duration: .3, ease: "back.out(2)" }, k === 0 ? ">" : ">-.12");
        if (n) t.to(o, { v: n, duration: T(.7), ease: "power2.out", onUpdate: () => { b.textContent = Math.round(o.v).toLocaleString("en-US") + b.dataset.suf; Sound.play("tick"); } }, "<")
                .call(() => Sound.play("ding"), null, ">-.1");
        if (k === 2) t.call(() => say(herSay, "every single one counted 🤍", 2200), null, "<");
      });
      t.call(() => { Sound.play("chime"); say(himSay, "∞?? 🥹", 1800); Fx.floaters(stats, null, ["🤍", "✨"], 8); }, null, ">");
      return t;
    },
  });

  Game.scene("special", {
    name: "you are so special",
    mood: "feels",
    play() {
      const t = gsap.timeline();
      const ws = setWords([{ t: "you are so", cls: "sm" }, { t: "special", wcls: "wave" }]);
      popWords(t, ws.slice(0, 3), ">");
      t.from(ws[3], RM ? { opacity: 0, duration: .4 } : { opacity: 0, scale: .2, rotate: -12, duration: .9, ease: "elastic.out(1,.45)" }, ">.1")
       .call(() => { Sound.play("aww"); Sound.play("chime"); }, null, "<");
      t.to(herAct, { x: "6vw", duration: .6, ease: "power2.inOut" }, "<")
       .call(() => { Fx.floaters(her, him, ["♥", "♡", "💗"], 14); say(herSay, "🥹💗"); }, null, "<.2")
       .to(herAct, { rotate: -5, duration: .3, yoyo: true, repeat: 3, ease: "sine.inOut" }, "<");
      t.call(() => say(himSay, "stoppp 😳"), null, "<.8")
       .to(himAct, { y: D(-16), duration: .2, yoyo: true, repeat: 1 }, "<");
      return t;
    },
  });

  /* ---------- best sister forever: a badge, and a cookie ---------- */
  const BITES = [[62, 12], [40, 4], [16, 16], [8, 42], [46, 30], [30, 56]];   // working from the edge nearest his mouth
  const bitesEl = () => $("#cookieBites .bites");
  function resetCookie() {
    gsap.killTweensOf([cookie, himArm]);
    gsap.set(cookie, { opacity: 0, x: 0, y: 0, scale: 1, rotate: 0 });
    bitesEl().innerHTML = "";
  }
  function eatCookie() {
    const t = gsap.timeline();
    BITES.forEach(([x, y], k) => {
      t.to(cookie, { x: D(6), y: D(-8), duration: .16, ease: "power2.out" }, k ? ">.32" : ">")
       .to(himAct, { y: D(5), rotate: D(3), duration: .16, ease: "power2.out" }, "<")
       .call(() => {
         bitesEl().insertAdjacentHTML("beforeend", `<circle cx="${x}" cy="${y}" r="15"/><circle cx="${x + 9}" cy="${y + 7}" r="9"/><circle cx="${x - 9}" cy="${y + 6}" r="9"/>`);
         Sound.play("crunch"); Fx.crumbs(cookie);
         say(himSay, ["crumble crumble 🍪", "crumble crumble 😋", "mmm crumble 🤤", "crumble crumble crumble", "*crumble* 🍪", "last bite… crumble 🥹"][k], 900);
       })
       .to(cookie, { x: 0, y: 0, duration: .16, ease: "power2.in" })
       .to(himAct, { y: 0, rotate: 0, duration: .16, ease: "power2.in" }, "<");
    });
    t.to(cookie, { scale: 0, opacity: 0, duration: .25, ease: "back.in(2)" }, ">.1")
     .call(() => { say(himSay, "a badge AND a cookie 🥹", 2200); Sound.play("oneup"); const c = Fx.center(him); Fx.chant("+1UP", c.x, c.r.top + 40, "score-pop"); })
     // and the receipt, so he can never claim otherwise
     .to(sub, { opacity: 0, y: -10, duration: .2 }, "<")
     .call(() => setSub("Don't you dare say you didn't get ur cookie now", "dare"))
     .fromTo(sub, { opacity: 0, y: 0, scale: RM ? 1 : 2.4, rotate: D(-8) }, { opacity: 1, scale: 1, rotate: D(-2), duration: T(.45), ease: "power4.in" })
     .call(() => { Sound.play("stamp"); Fx.shake(6); Fx.crumbs(sub); })
     .to(himArm, { rotate: 0, duration: T(.5), ease: "power2.inOut" }, ">.2");
    return t;
  }
  // something flies from her hands to its spot on him, in an arc
  function toss(el, from, { spin, scale, lift, dur }) {
    const a = Fx.center(from), b = Fx.center(el), dx = a.x - b.x, dy = a.y - b.y;
    return gsap.timeline()
      .set(el, { opacity: 1, x: dx, y: dy, scale, rotate: spin })
      .to(el, { x: 0, duration: T(dur), ease: "power1.inOut" })
      .to(el, { keyframes: [{ y: dy - lift, duration: dur / 2, ease: "power2.out" }, { y: 0, duration: dur / 2, ease: "power2.in" }] }, "<")
      .to(el, { rotate: 0, scale: 1, duration: T(dur), ease: "power2.out" }, "<");
  }

  Game.scene("employee", {
    name: "favourite sister",
    mood: "cute",
    reset() { gsap.set(pin, { opacity: 0, x: 0, y: 0, scale: 1, rotate: 0 }); resetCookie(); },
    settle() { gsap.set(pin, { opacity: 1 }); },
    play(ctx) {
      const t = gsap.timeline();
      let cookieTl = null;
      ctx.onLeave(() => { if (cookieTl) cookieTl.kill(); resetCookie(); gsap.set(himArm, { rotate: 0 }); gsap.set(himAct, { y: 0, rotate: 0 }); });
      const ws = setWords([{ t: "and my", cls: "sm" }, { t: "favourite sister", wcls: ["wave", "hl"] }]);
      popWords(t, ws.slice(0, 2), ">");
      t.from(ws[2], RM ? { opacity: 0, duration: .4 } : { opacity: 0, scale: .2, rotate: -12, duration: .9, ease: "elastic.out(1,.45)" }, ">.1")
       .call(() => Sound.play("chime"), null, "<");
      popWords(t, ws.slice(3), "<.35");
      t.from(sub, { opacity: 0, y: 12, duration: .4, onStart: () => setSub("sister of the year? nah. sister of the FOREVER 🏅") }, ">.2");
      t.call(() => {
        Sound.play("whoosh");
        toss(pin, herAct, { spin: -200, scale: 1.6, lift: 140, dur: .85 })
          .call(() => { Sound.play("stamp"); Sound.play("levelup"); Fx.shake(8); Fx.hitstop(); Fx.burst(him, 60, 100); say(himSay, "BEST SISTER 🏆"); })
          .to(himAct, { y: D(-40), duration: .2, ease: "power2.out", yoyo: true, repeat: 1 });
      }, null, ">.1");
      t.to(herAct, { rotate: 14, duration: .2, yoyo: true, repeat: 1, ease: "power2.out" }, "<")
       .call(() => say(herSay, "pinned it 😌"), null, "<");
      // and a cookie, because every badge deserves a snack
      t.call(() => {
        say(herSay, "and a cookie, because you deserve it 🍪");
        Sound.play("whoosh"); resetCookie();
        cookieTl = toss(cookie, herAct, { spin: -360, scale: .6, lift: 160, dur: .8 })
          .call(() => { Sound.play("pop"); Fx.burst(cookie, 30, 70); say(himSay, "a cookie too?? 🥹🍪"); })
          // he catches it at his chin, raises it like a trophy, then holds it proudly at his chest
          .to(himArm, { rotate: D(-38), duration: .35, ease: "back.out(2)" })
          .to(himArm, { rotate: D(-28), duration: .14, yoyo: true, repeat: 3, ease: "sine.inOut" })
          .to(himAct, { rotate: D(-6), duration: .15, yoyo: true, repeat: 3, ease: "sine.inOut" }, "<")
          .to(himArm, { rotate: 15, duration: T(.5), ease: "power2.inOut" })
          .add(eatCookie(), ">.2");
      }, null, ">1.2");
      t.to({}, { duration: 7 });
      return t;
    },
  });
})();
