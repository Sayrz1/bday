/* Levels 14-15: the blessing, then the letter. The letter is the secret ending, so the graphics upgrade to HD for it. */
(() => {
  const { her, him, herAct, himAct, herSay, himSay, say, hopNow } = Cast;
  const glow = $("#glow");

  Game.scene("blessing", {
    name: "the blessing",
    mood: "feels",
    settle() { Hud.setHearts(3, false); },
    play(ctx) {
      const t = gsap.timeline(), words = Screen.words;
      let sparkle;
      ctx.onLeave(() => { clearInterval(sparkle); gsap.to(glow, { opacity: 0, duration: .5 }); });
      words.innerHTML = CONFIG.blessing.map((l, k) => {
        const ar = isArabic(l);
        return `<div class="line bl ${k === 0 ? "first" : ""} ${ar ? "ar" : ""}" ${ar ? 'dir="rtl"' : ""}>${l.split(" ").map(w => `<span class="w">${esc(w)}</span>`).join(" ")}</div>`;
      }).join("");
      const lines = $$(".line", words);
      t.to(glow, { opacity: 1, duration: 1.2 });
      t.call(() => {
        Sound.play("oneup"); Hud.setHearts(3);
        if (RM) return;
        sparkle = setInterval(() => Fx.floaters(Math.random() < .5 ? her : him, null, ["✨", "⭐", "🤍"], 1), 260);
        setTimeout(() => clearInterval(sparkle), 9000);
      }, null, "<");
      lines.forEach((ln, k) => {
        Screen.popWords(t, $$(".w", ln), k === 0 ? ">.1" : ">.25", .09);
        if (k === 0) t.call(() => { Sound.play("chime"); Fx.burst(words, 50, 120); hopNow(herAct, -26); }, null, "<");
        if (k === 2) t.call(() => { say(himSay, "🥹🤍", 1800); hopNow(himAct, -18); }, null, "<");
        if (k === 3) t.call(() => Fx.floaters(him, null, ["🤲", "✨"], 6), null, "<");
        if (k === lines.length - 1) t.call(() => { Sound.play("chime"); Fx.burst(ln, 60, 140); }, null, "<");
      });
      t.call(() => { say(herSay, "amen 🤍", 2600); hopNow(herAct, -24); }, null, ">.3")
       .call(() => { say(himSay, "amen!! 🤲", 2600); hopNow(himAct, -30); }, null, ">.5");
      return t;
    },
  });

  /* ---------- the letter ---------- */
  const line = l => (typeof l === "string" ? { t: l } : l);
  const segmenter = typeof Intl !== "undefined" && Intl.Segmenter ? new Intl.Segmenter("en", { granularity: "grapheme" }) : null;
  const graphemes = s => (segmenter ? [...segmenter.segment(s)].map(g => g.segment) : [...s]);
  // wraps every visible character in its own span (emoji kept whole) so it can be typed out
  function splitChars(p) {
    const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(n => {
      const frag = document.createDocumentFragment();
      graphemes(n.textContent).forEach(g => { const s = document.createElement("span"); s.className = "ch"; s.textContent = g; frag.appendChild(s); });
      n.replaceWith(frag);
    });
    return $$(".ch", p);
  }

  let page = 0, ctxRef = null;
  const reacted = new Set();
  const note = () => $("#note");

  function letterPage(n) {
    const pages = $$("#note .page"), last = CONFIG.letter.length - 1, sign = $("#note .sign"), body = $("#note .lines");
    page = n;
    pages.forEach((p, k) => p.classList.toggle("on", k === n));
    body.scrollTop = 0;
    $("#notePg").textContent = `${n + 1} / ${last + 1}`;
    $("#notePrev").disabled = n === 0;
    $("#noteNext").textContent = n === last ? "continue ▶" : "next page ▶";
    if (n !== last) gsap.set(sign, { opacity: 0 });
    $("#note .more").style.visibility = "hidden";
    const t = gsap.timeline(), ps = $$("p", pages[n]), cfg = CONFIG.letter[n], first = !reacted.has(n);
    reacted.add(n);
    ps.forEach((p, k) => {
      const chars = $$(".ch", p);
      gsap.set(chars, { opacity: 0 });
      // on a small screen a long page scrolls by itself so the line being typed is always in view
      t.call(() => {
        const over = p.offsetTop + p.offsetHeight - body.clientHeight;
        if (over > body.scrollTop) body.scrollTo({ top: Math.min(over + 8, p.offsetTop), behavior: RM ? "auto" : "smooth" });
      }, null, k ? ">.2" : ">.1");
      if (RM) t.set(chars, { opacity: 1 }, k * .3);
      else t.to(chars, { opacity: 1, duration: .01, stagger: { each: .016, onStart() { if (Math.random() < .34) Sound.play("blip"); } } }, ">.05");
      // reactions play once, the first time each page is read
      if (first && line(cfg.lines[k]).wave) t.call(Cast.waveBack, null, ">.2");
    });
    if (first) {
      if (cfg.him) t.call(() => say(himSay, cfg.him, 2200), null, ">+.6");
      if (n === last) {
        t.fromTo(sign, { opacity: 0, x: 12 }, { opacity: 1, x: 0, duration: .7, ease: "power2.out" }, ">.3")
         .call(() => { Sound.play("chime"); Fx.floaters(note(), null, ["🤍", "✨", "🤍"], 10); say(himSay, "stoppp 🥹😭", 3000); hopNow(himAct, -14); }, null, "<")
         .call(() => say(herSay, "i mean every word 🤍", 3000), null, ">1.6");
      }
    } else if (n === last) t.set(sign, { opacity: 1 }, 0);
    t.call(() => {
      if (n < last) { $("#note .more").style.visibility = "visible"; ctxRef.waitFor(() => turn(1), "NEXT PAGE"); }
    });
    return t;
  }
  function turn(dir) {
    const n = page + dir;
    if (n < 0) return;
    Sound.play("pageflip");
    if (!RM) gsap.fromTo(note(), { rotateY: 0 }, { rotateY: dir * 8, duration: .16, yoyo: true, repeat: 1, ease: "sine.inOut", transformPerspective: 900 });
    return letterPage(n);
  }

  Game.scene("letter", {
    name: "a little letter",
    mood: "letter",
    bonus: 0,
    html: `<div class="card pxbox" id="note" aria-live="polite">
      <div class="who">
        <span class="portrait"><img src="assets/her.webp" alt=""></span>
        <p><b>PRINCESS SAMA</b><span>okay, no jokes for a second 🤍</span></p>
      </div>
      <div class="lines" tabindex="0">${CONFIG.letter.map((pg, n) => `<div class="page">${pg.lines.map(line).map((l, k) =>
        `<p class="${l.shout ? "shout" : l.big ? "big" : ""}">${esc(l.t).replace(/\*(.+?)\*/g, "<em>$1</em>")}</p>`).join("")}</div>`).join("")}</div>
      <p class="more" aria-hidden="true">▼</p>
      <div class="sign-row"><p class="sign">${esc(CONFIG.signature)}</p></div>
      <div class="nav">
        <button class="btn" type="button" id="notePrev">◀ back</button>
        <span class="pg" id="notePg"></span>
        <button class="btn primary" type="button" id="noteNext">next page ▶</button>
      </div>
    </div>`,
    mount() {
      $$("#note .lines p").forEach(splitChars);
      // "next" behaves exactly like tapping the screen: finish typing, turn the page, or move on after the last one
      $("#noteNext").addEventListener("click", () => Game.next());
      $("#notePrev").addEventListener("click", () => { const t = turn(-1); if (t) Hud.hint(null); });
    },
    reset() { Screen.resetCard(note()); gsap.set("#dim", { opacity: 0 }); reacted.clear(); },
    settle() { Pixels.hd(); },
    play(ctx) {
      ctxRef = ctx; reacted.clear();
      const t = gsap.timeline(), card = note();
      gsap.set("#note .sign", { opacity: 0 });
      ctx.onLeave(() => {
        Cast.compact(false); Screen.hideCard(card);
        gsap.to("#dim", { opacity: 0, duration: .5 }); gsap.to(glow, { opacity: 0, duration: .5 });
        gsap.to([herAct, himAct], { rotate: 0, duration: .5 });
      });
      // the secret ending: the console re-renders the whole world in HD first
      t.call(() => { Fx.chant("SECRET ENDING UNLOCKED", innerWidth / 2, innerHeight * .36, "score-pop"); Sound.play("powerup"); })
       .add(Pixels.upgrade(), ">.4")
       .call(() => { Fx.flash(.5); Fx.chant("GRAPHICS: ULTRA HD ✨", innerWidth / 2, innerHeight * .46, "score-pop"); Sound.play("chime"); }, null, ">");
      // everything else steps back: the room dims, they shrink out of the letter's way and lean in towards it
      t.call(() => Cast.compact(true), null, ">.4")
       .to(herAct, { x: 0, rotate: D(6), duration: .7, ease: "power2.inOut" }, "<")
       .to(himAct, { rotate: D(-6), duration: .7, ease: "power2.inOut" }, "<")
       .to("#dim", { opacity: 1, duration: .9, ease: "power1.inOut" }, "<")
       .to(glow, { opacity: 1, duration: 1.2 }, "<")
       .set(card, { visibility: "visible" })
       .from(card, RM ? { opacity: 0, duration: .3 } : { y: 60, opacity: 0, rotate: 2, duration: .7, ease: "power3.out" }, ">-.2")
       .call(() => { Sound.play("pageflip"); say(herSay, "read this one slowly 🤍", 2600); }, null, "<")
       .add(letterPage(0), ">");
      return t;
    },
  });
})();
