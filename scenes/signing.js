/* Level 9: the big signing, told like transfer news.
   1. Al-Ahli have a mystery signing (the shirt shows a "?").  2. Tap: the shirt turns round to BIRTHDAY BOY 23, "HERE WE GO!".
   3. The contract terms appear and he taps to sign it himself, with the queen as witness. */
(() => {
  const { herSay, himSay, himAct, herAct, say, hopNow } = Cast;
  const SHIRT = "M60 20 L40 28 L8 58 L28 86 L48 74 L48 186 Q100 195 152 186 L152 74 L172 86 L192 58 L160 28 L140 20 Q120 36 100 36 Q80 36 60 20Z";
  const SIG = "M4 26 C14 4 20 4 18 22 C17 32 28 10 34 14 C40 18 36 28 44 22 C52 16 54 8 60 18 C64 26 70 12 76 16 C84 22 90 18 98 12 C104 8 110 14 116 10";
  const lede = text => { const p = $("#signing .sg-lede"); p.textContent = text; if (!RM) gsap.fromTo(p, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: .3 }); };

  Game.scene("signing", {
    name: "the big signing",
    mood: "stadium",
    html: `<div class="card" id="signing" aria-live="polite">
      <div class="holo" aria-hidden="true"></div>
      <div class="sg-head">
        <img src="assets/ahli.webp" alt="Al-Ahli crest">
        <p class="sg-club">AL-AHLI SAUDI FC<small>transfer news · Jeddah</small></p>
        <span class="sg-official">BREAKING</span>
      </div>
      <div class="sg-body">
        <p class="sg-lede"></p>
        <div id="shirt" role="button" tabindex="0" aria-label="Turn the shirt round to see who signed" data-own-tap>
          <svg viewBox="0 0 200 200" aria-hidden="true">
            <defs><clipPath id="shirtClip"><path d="${SHIRT}"/></clipPath></defs>
            <g clip-path="url(#shirtClip)">
              <rect width="200" height="200" fill="#008357"/>
              <g fill="#007A51"><rect x="62" y="0" width="7" height="200"/><rect x="82" y="0" width="7" height="200"/><rect x="111" y="0" width="7" height="200"/><rect x="131" y="0" width="7" height="200"/></g>
              <path d="M48 74 L48 186 L58 186 L58 70Z M152 74 L152 186 L142 186 L142 70Z" fill="#FFFFFF" opacity=".9"/>
              <path d="M8 58 L28 86 L34 82 L14 54Z M192 58 L172 86 L166 82 L186 54Z" fill="#FFFFFF"/>
            </g>
            <g class="front">
              <path d="M74 21 Q100 58 126 21" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linejoin="round"/>
              <image href="assets/ahli.webp" x="116" y="54" width="22" height="25"/>
              <text x="100" y="150" text-anchor="middle" font-family="Pixelify Sans, sans-serif" font-weight="700" font-size="74" fill="#FFFFFF" stroke="#00573A" stroke-width="3" paint-order="stroke">?</text>
            </g>
            <g class="back">
              <path d="M74 22 Q100 34 126 22" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round"/>
              <text x="100" y="66" text-anchor="middle" font-family="Tajawal, sans-serif" font-weight="800" font-size="14" letter-spacing="1.2" fill="#FFFFFF">BIRTHDAY GIRL</text>
              <text x="100" y="152" text-anchor="middle" font-family="Tajawal, sans-serif" font-weight="800" font-size="78" fill="#FFFFFF" stroke="#00573A" stroke-width="3" paint-order="stroke">23</text>
            </g>
            <path d="${SHIRT}" fill="none" stroke="#2E1F1B" stroke-width="5" stroke-linejoin="round"/>
          </svg>
        </div>
        <p class="sg-stamp" aria-hidden="true">HERE WE GO! 🚨</p>
        <div class="sg-terms">
          <div><span>contract</span><b>lifetime ♾️</b></div>
          <div><span>position</span><b>CEO 👑</b></div>
          <div><span>shirt</span><b>No. 23</b></div>
        </div>
        <div class="sg-fine">
          <span>special conditions · added by the queen 👑</span>
          <p class="bike">never ride a bike again 🚲🚫</p>
        </div>
        <div class="sg-signs">
          <div class="sg-sign him"><svg viewBox="0 0 120 34" aria-hidden="true"><path d="${SIG}"/></svg><em>the birthday girl</em><span>player</span></div>
          <div class="sg-sign her"><svg viewBox="0 0 120 34" aria-hidden="true"><path d="M4 22 C12 6 22 6 24 18 C26 28 34 8 42 16 C48 22 52 26 60 14 C66 6 74 10 80 18 C86 24 96 14 104 16 C110 18 114 12 116 12"/></svg><em>the queen 👑</em><span>witness</span></div>
        </div>
      </div>
    </div>`,
    mount() {
      const card = $("#signing"), shirt = $("#shirt");
      shirt.addEventListener("click", () => Game.respond("shirt"));
      shirt.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); Game.respond("shirt"); } });
      // the card leans towards the pointer and the foil catches the light
      if (!RM) card.addEventListener("pointermove", e => {
        const r = card.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
        gsap.to(card, { rotateY: px * 14, rotateX: -py * 12, transformPerspective: 900, duration: .4, ease: "power2.out", overwrite: "auto" });
        card.style.setProperty("--hx", (px + .5) * 100 + "%"); card.style.setProperty("--hy", (py + .5) * 100 + "%");
      });
      card.addEventListener("pointerleave", () => gsap.to(card, { rotateY: 0, rotateX: 0, duration: .6, ease: "power2.out" }));
    },
    reset() {
      Screen.resetCard($("#signing"));
      $("#shirt").classList.remove("flipped");
      gsap.set("#shirt", { scaleX: 1, y: 0, rotate: 0, clearProps: "width" });
      $("#signing .sg-official").textContent = "BREAKING";
      $("#signing .sg-lede").textContent = "Al-Ahli have a new signing… but who? 👀";
      gsap.set("#signing .sg-stamp", { opacity: 0 });
      gsap.set("#signing .sg-terms div, #signing .sg-signs, #signing .sg-fine, #signing .sg-fine p", { opacity: 0 });
      $$("#signing .sg-sign path").forEach(p => { const len = p.getTotalLength(); gsap.set(p, { strokeDasharray: len, strokeDashoffset: len }); });
    },
    play(ctx) {
      this.reset();
      const t = gsap.timeline(), card = $("#signing");
      Cast.compact(true);   // they shrink so the whole announcement shows
      ctx.onLeave(() => { Cast.compact(false); Screen.hideCard(card); });
      t.set(card, { visibility: "visible" })
       .call(() => Sound.play("whoosh"))
       .from(card, RM ? { opacity: 0, duration: .3 } : { y: 70, opacity: 0, rotate: -3, duration: .6, ease: "back.out(1.7)" })
       .call(() => { say(herSay, "who did they sign?? 👀", 2200); Sound.play("whistle"); })
       .call(() => say(himSay, "turn the shirt round!", 2000), null, ">1")
       .call(() => ctx.waitFor(() => reveal(ctx), "TAP THE SHIRT TO REVEAL", "shirt"));
      if (!RM) t.to("#shirt", { rotate: 5, duration: .1, yoyo: true, repeat: 5, ease: "sine.inOut" }, "<.3");
      return t;
    },
  });

  // beat 2: the shirt turns round and it's him
  function reveal(ctx) {
    const t = gsap.timeline();
    t.call(() => { Sound.play("whoosh"); Sound.play("gasp"); })
     .to("#shirt", { y: -16, scaleX: 0, rotate: 0, duration: T(.22), ease: "power2.in" })
     .call(() => $("#shirt").classList.add("flipped"))
     .to("#shirt", { scaleX: 1, duration: T(.32), ease: "back.out(2)" })
     .to("#shirt", { y: 0, duration: T(.4), ease: "bounce.out" }, "<")
     .call(() => { say(himSay, "WAIT. ME?? 😳", 1800); Sound.play("hmm"); })
     .fromTo("#signing .sg-stamp", { xPercent: -50, yPercent: -50, scale: RM ? 1 : 2.4, opacity: 0, rotate: -20 }, { scale: 1, opacity: 1, rotate: -8, duration: T(.35), ease: "power4.in" }, ">.5")
     .call(() => {
       Sound.play("stamp"); Sound.play("cheer"); Fx.shake(8); Fx.hitstop();
       $("#signing .sg-official").textContent = "OFFICIAL";
       lede("OFFICIAL: Al-Ahli sign the birthday girl as their new CEO 💚");
       Fx.clubBurst(.35);
     });
    // beat 3: the contract. The terms land one by one, then he signs it himself
    t.to("#signing .sg-stamp", { opacity: 0, scale: .8, duration: .3 }, ">1.2")
     .call(() => { lede("now sign the contract ✍️"); Sound.play("pageflip"); })
     // on a phone the shirt has done its job, so it shrinks to make room for the paperwork
     .to("#shirt", { width: innerWidth < 600 ? "24vw" : "", duration: innerWidth < 600 ? T(.4) : 0, ease: "power2.inOut" }, "<")
     .to("#signing .sg-terms div", { opacity: 1, y: 0, startAt: { y: 10 }, stagger: .25, duration: .35 }, ">")
     .call(() => Sound.play("stamp"), null, "<").call(() => Sound.play("stamp"), null, "<.25").call(() => Sound.play("stamp"), null, "<.25")
     // the fine print: her one non-negotiable
     .to("#signing .sg-fine", { opacity: 1, duration: .25 }, ">.3")
     .to("#signing .sg-fine p", { opacity: 1, x: 0, startAt: { x: -12 }, duration: .3, ease: "back.out(2)" }, ">")
     .call(() => Sound.play("write"), null, "<")
     .call(() => { say(himSay, "the BIKE?? 😭", 1900); Sound.play("gasp"); if (!RM) gsap.fromTo("#signing .sg-fine .bike", { scale: 1.12 }, { scale: 1, duration: .4, ease: "back.out(3)" }); }, null, ">.5")
     .call(() => { say(herSay, "non-negotiable 💅", 2000); Sound.play("giggle"); }, null, ">1.4")
     .to("#signing .sg-signs", { opacity: 1, duration: .3 }, ">.2")
     .call(() => { Sound.play("write"); }, null, "<")
     .to("#signing .sg-sign.her path", { strokeDashoffset: 0, duration: T(.7), ease: "power1.inOut" }, "<")
     .call(() => say(herSay, "witnessed ✅ your turn", 2200), null, ">1.6")
     .call(() => ctx.waitFor(sign, "TAP TO SIGN ✍️"));
    return t;
  }
  function sign() {
    const t = gsap.timeline();
    t.call(() => { Sound.play("write"); })
     .to("#signing .sg-sign.him path", { strokeDashoffset: 0, duration: T(.9), ease: "power1.inOut" })
     .call(() => Sound.play("write"), null, "<.45")
     .call(() => {
       Sound.play("levelup"); Fx.burst($("#signing .sg-sign.him"), 60, 120);
       lede("signed, sealed, delivered 💚 welcome to the club, CEO");
       say(himSay, "I'M IN 😤💚", 2400); hopNow(himAct, -24);
     })
     .call(() => { say(herSay, "congrats 💚", 2200); hopNow(herAct, -20); }, null, ">.7");
    return t;
  }
})();
