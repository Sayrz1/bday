/* Level 10: fresh off the signing, Jude Bellingham himself turns up begging Anas for an autograph.
   1. He runs in and begs harder and harder (down on his knees, tears, bargaining).
   2. Anas isn't sure: his hand is still injured. The player chooses: SIGN or IGNORE.
   3a. SIGN: Anas signs through the pain and Bellingham does his celebration, arms out wide, chin up.
   3b. IGNORE: Anas turns his back; Bellingham collapses in tears and trudges off. No celebration. */
(() => {
  const { herSay, himSay, himArm, himAct, himBob, herAct, say, hopNow } = Cast;
  const ink = "#2E1F1B", skin = "#6E4230", hair = "#120C0A", kit = "#FAFAF7", trim = "#1D2A5C", gold = "#D9A93C";
  const SIG = "M34 92 C38 80 42 80 41 90 C40 97 47 84 50 87 C53 90 51 96 56 92 C60 88 61 83 64 89 C66 93 69 86 72 88";

  // one arm from the shoulder (sx,sy) to the hand (hx,hy), sleeve over the top third
  const arm = (sx, sy, hx, hy) => {
    const mx = sx + (hx - sx) * .38, my = sy + (hy - sy) * .38;
    return `<path d="M${sx} ${sy} L${hx} ${hy}" stroke="${ink}" stroke-width="15" stroke-linecap="round"/>
      <path d="M${sx} ${sy} L${hx} ${hy}" stroke="${skin}" stroke-width="10" stroke-linecap="round"/>
      <path d="M${sx} ${sy} L${mx} ${my}" stroke="${ink}" stroke-width="19" stroke-linecap="round"/>
      <path d="M${sx} ${sy} L${mx} ${my}" stroke="${kit}" stroke-width="14" stroke-linecap="round"/>
      <circle cx="${hx}" cy="${hy}" r="7.5" fill="${skin}" stroke="${ink}" stroke-width="3"/>`;
  };
  const leg = x => `<rect x="${x}" y="124" width="13" height="34" rx="6" fill="${skin}" stroke="${ink}" stroke-width="3"/>
    <rect x="${x}" y="138" width="13" height="18" rx="4" fill="${kit}" stroke="${ink}" stroke-width="3"/><ellipse cx="${x + 6}" cy="161" rx="11" ry="6" fill="${ink}"/>`;

  // chibi proportions like the rest of the cast: big head, small body
  const JUDE = `<svg viewBox="-42 -14 184 184" aria-hidden="true">
    ${leg(33)}${leg(54)}
    <g class="pose down">${arm(28, 70, 18, 106)}${arm(72, 70, 82, 106)}</g>
    <g class="pose wide">${arm(28, 70, -24, 60)}${arm(72, 70, 124, 60)}</g>
    <g class="pose droop">${arm(28, 70, -6, 86)}${arm(72, 70, 106, 86)}</g>
    <rect x="28" y="108" width="44" height="22" rx="7" fill="${kit}" stroke="${ink}" stroke-width="3.5"/>
    <rect x="24" y="62" width="52" height="52" rx="13" fill="${kit}" stroke="${ink}" stroke-width="3.5"/>
    <path d="M26 104 L74 104" stroke="${trim}" stroke-width="2.5"/>
    <path d="M40 62 L50 72 L60 62" fill="none" stroke="${trim}" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="63" cy="77" r="4" fill="${kit}" stroke="${gold}" stroke-width="1.8"/>
    <text x="50" y="100" text-anchor="middle" font-family="Tajawal, sans-serif" font-weight="800" font-size="20" fill="${trim}" stroke="${gold}" stroke-width=".9" paint-order="stroke">5</text>
    <path class="sig" d="${SIG}" fill="none" stroke="#0B0618" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- begging hands go in front of the shirt, pressed together under his chin -->
    <g class="pose pray">${arm(28, 70, 45, 86)}${arm(72, 70, 55, 86)}<path d="M44 70 Q50 62 56 70 L56 88 Q50 93 44 88Z" fill="${skin}" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/><path d="M50 66 L50 90" stroke="${ink}" stroke-width="2"/></g>
    <g class="head">
      <circle cx="21" cy="38" r="6" fill="${skin}" stroke="${ink}" stroke-width="3"/><circle cx="79" cy="38" r="6" fill="${skin}" stroke="${ink}" stroke-width="3"/>
      <ellipse cx="50" cy="35" rx="29" ry="30" fill="${skin}" stroke="${ink}" stroke-width="3.5"/>
      <!-- short black hair with a sharp line-up at the forehead and temples -->
      <path d="M22 30 Q21 4 50 3 Q79 4 78 30 L74 31 L73 21 Q62 17 50 17 Q38 17 27 21 L26 31Z" fill="${hair}" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M30 9 Q50 1 70 9" stroke="#3A2C28" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>
      <!-- thin moustache and short beard along the jaw -->
      <path d="M24 40 Q25 64 50 65 Q75 64 76 40 Q72 58 50 59 Q28 58 24 40Z" fill="${hair}" opacity=".8"/>
      <path d="M42 50 Q50 47 58 50" stroke="${hair}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <g class="face beg">
        <path d="M31 27 Q37 22 44 26 M56 26 Q63 22 69 27" stroke="${hair}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <circle cx="40" cy="37" r="6.5" fill="${ink}"/><circle cx="60" cy="37" r="6.5" fill="${ink}"/>
        <circle cx="42" cy="34.6" r="2.4" fill="#fff"/><circle cx="62" cy="34.6" r="2.4" fill="#fff"/><circle cx="38.3" cy="39.8" r="1.2" fill="#fff"/><circle cx="58.3" cy="39.8" r="1.2" fill="#fff"/>
        <path d="M44 55 Q47 52 50 54.5 Q53 52 56 55" fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round"/>
        <path class="tear" d="M34 44 Q31.5 50 34 52.5 Q36.5 50 34 44Z" fill="#8FD3E8" stroke="${ink}" stroke-width=".8"/>
        <path class="tear r" d="M66 44 Q63.5 50 66 52.5 Q68.5 50 66 44Z" fill="#8FD3E8" stroke="${ink}" stroke-width=".8"/>
      </g>
      <g class="face sob">
        <path d="M31 29 Q37 25 44 28 M56 28 Q63 25 69 29" stroke="${hair}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M34 37 L45 40 M66 37 L55 40" stroke="${ink}" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M41 58 Q50 49 59 58Z" fill="#8E2F36" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>
        <path class="stream" d="M37 41 L36 60 M63 41 L64 60" stroke="#8FD3E8" stroke-width="4" stroke-linecap="round"/>
      </g>
      <g class="face proud">
        <path d="M31 29 Q37 26 44 29 M56 29 Q63 26 69 29" stroke="${hair}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M34 39 Q40 34 46 39 M54 39 Q60 34 66 39" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M40 51 Q50 62 60 51" fill="#8E2F36" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M43 52.5 L57 52.5" stroke="#fff" stroke-width="2.5"/>
      </g>
    </g>
  </svg>`;

  Game.scene("autograph", {
    name: "an autograph, please",
    mood: "stadium",
    html: `<div id="belly" data-own-tap>
      <div class="act"><div class="say" id="bellySay"></div><div class="bob">${JUDE}</div></div>
    </div>
    <div id="choice" data-own-tap>
      <button type="button" class="btn primary" data-pick="sign">✍️ SIGN IT</button>
      <button type="button" class="btn" data-pick="ignore">🙅 IGNORE HIM</button>
    </div>`,
    mount() {
      $$("#choice .btn").forEach(btn => btn.addEventListener("click", () => Game.respond("choice", btn.dataset.pick)));
    },
    reset() {
      const b = $("#belly");
      gsap.killTweensOf([b, $(".act", b), "#belly .head", "#belly .sig", "#choice"]);
      gsap.set(b, { visibility: "hidden", x: 0, y: 0, opacity: 1 });
      gsap.set($(".act", b), { x: 0, y: 0, rotate: 0, scale: 1 });
      gsap.set("#belly .head", { rotate: 0, svgOrigin: "50 64" });
      gsap.set("#choice", { visibility: "hidden" });
      turnAway(false);
      gsap.set(["#belly svg", "#bellySay"], { clearProps: "transform,bottom" });
      pose("down"); face("beg");
      const sig = $("#belly .sig"), len = sig.getTotalLength();
      gsap.set(sig, { strokeDasharray: len, strokeDashoffset: len });
      $("#stage").classList.remove("spot", "rain");
    },
    play(ctx) {
      this.reset();
      const b = $("#belly"), act = $(".act", b), bSay = $("#bellySay"), t = gsap.timeline(), W = innerWidth;
      Cast.compact(true);
      ctx.onLeave(() => {
        Cast.compact(false);
        $("#stage").classList.remove("spot", "rain");
        gsap.set("#choice", { visibility: "hidden" });
        turnAway(false);
        gsap.killTweensOf(b);
        b.classList.add("run");
        gsap.to(b, { x: -W, duration: .6, ease: "power2.in", onComplete: () => { b.classList.remove("run"); this.reset(); } });
      });

      Screen.popWords(t, Screen.setWords([{ t: "🚨 a superstar has arrived", cls: "sm" }]), ">");
      // he sprints in from the left, past her, and skids to a stop in the middle facing Anas
      t.set(b, { visibility: "visible", x: -W * .7 })
       .call(() => { b.classList.add("run"); Sound.play("whistle"); }, null, "<")
       .to(b, { x: 0, duration: T(1.1), ease: "power2.out" }, "<.1")
       .call(() => { b.classList.remove("run"); Sound.play("thud"); }, null, ">-.25")
       .to(act, { rotate: -8, duration: .12, yoyo: true, repeat: 1, ease: "power2.out" }, "<")
       .call(() => { say(herSay, "BELLINGHAM?? 😳", 2000); Sound.play("gasp"); }, null, ">.2")
       .to($$(".w", Screen.words), { opacity: 0, y: -16, duration: .3 }, ">1.2")
       .add(() => Screen.popWords(gsap.timeline(), Screen.setWords([{ t: "BELLINGHAM", cls: "ar-name" }, { t: "(the market-stall version)", cls: "sm" }]), 0), ">.1")
       .call(() => { Sound.play("stamp"); Fx.shake(6); }, null, ">.5")

      // the begging, getting worse every line
       .call(() => { say(bSay, "please sis 🥺", 1900); Sound.play("hmm"); }, null, ">.8")
       .call(() => say(bSay, "one autograph 🙏", 1700), null, ">2")
       .call(() => { pose("pray"); Sound.play("thud"); Fx.floaters(b, Cast.him, ["🥺", "🙏"], 8); }, null, ">1.8")
       .to(act, { y: "15%", duration: T(.25), ease: "power3.in" }, "<")
       .call(() => say(bSay, "I've been waiting since last week 😭", 2200), null, ">.4")
       .to(act, { x: D(14), duration: T(.5), ease: "power1.inOut" }, ">2.2")
       .call(() => say(bSay, "I'll pass you every ball 😭⚽", 2200), null, "<")
       .to(act, { x: D(26), duration: T(.5), ease: "power1.inOut" }, ">2.2")
       .call(() => { say(bSay, "my mum loves you more than me 😭", 2400); Fx.floaters(b, Cast.him, ["😭", "🙏", "💔"], 10); }, null, "<");
      if (!RM) t.to(act, { rotate: 3, duration: .08, yoyo: true, repeat: 9, ease: "sine.inOut" }, "<");

      // Anas isn't sure
      t.call(() => { say(himSay, "not sure… my hand is still injured 🤕", 2600); Sound.play("hmm"); Fx.floaters(Cast.him, Cast.him, ["🩹"], 4); }, null, ">2.2")
       .to(himArm, { rotate: D(-12), duration: .1, yoyo: true, repeat: 3, ease: "sine.inOut" }, "<.2")
       .call(() => { say(bSay, "NOOO 😭😭", 1900); face("sob"); Sound.play("gasp"); }, null, ">2.4")
       .call(() => { say(herSay, "sis… 👀", 1900); }, null, ">1.4")
       .call(() => {
         Screen.setWords([{ t: "what do you do?", cls: "sm" }]);
         Screen.popWords(gsap.timeline(), $$(".w", Screen.words), 0);
         gsap.set("#choice", { visibility: "visible" });
         gsap.from("#choice .btn", RM ? { opacity: 0, duration: .2 } : { y: 30, opacity: 0, scale: .6, duration: .4, stagger: .1, ease: "back.out(2.4)" });
         ask(ctx);
       }, null, ">1");
      return t;
    },
  });

  // the stage-wide tap answers waits too, so a stray tap anywhere just asks again
  function ask(ctx) {
    ctx.waitFor(pick => {
      if (pick !== "sign" && pick !== "ignore") return ask(ctx);
      gsap.to("#choice .btn", { opacity: 0, scale: .8, duration: .2, onComplete: () => gsap.set("#choice", { visibility: "hidden" }) });
      gsap.set("#choice .btn", { clearProps: "opacity,scale", delay: .25 });
      return pick === "sign" ? signIt() : ignoreHim();
    }, null, "choice");   // no hint bar: the two buttons are the prompt, and the bar would cover him
  }

  // Anas turns his back. The idle bob is a CSS animation that would fight the flip, so it pauses while he's turned
  function turnAway(on) {
    if (on) { himBob.style.animation = "none"; gsap.fromTo(himBob, { scaleX: 1 }, { scaleX: -1, duration: T(.25), ease: "back.out(2)", transformOrigin: "50% 100%" }); }
    else { gsap.killTweensOf(himBob, "scaleX"); gsap.set(himBob, { clearProps: "transform" }); himBob.style.animation = ""; }
  }
  function pose(p) { $$("#belly .pose").forEach(g => g.style.display = g.classList.contains(p) ? "" : "none"); }
  function face(f) { $$("#belly .face").forEach(g => g.style.display = g.classList.contains(f) ? "" : "none"); }

  // SIGN: through the pain, right across the shirt, then the celebration
  function signIt() {
    const b = $("#belly"), act = $(".act", b), bSay = $("#bellySay"), t = gsap.timeline();
    t.to($$(".w", Screen.words), { opacity: 0, y: -16, duration: .3 })
     .call(() => { say(himSay, "fine… ow ow ow 🤕", 1800); Sound.play("hmm"); face("beg"); })
     .to(himArm, { rotate: D(-35), duration: .3, ease: "back.out(2)" }, ">.4")
     .call(() => Sound.play("write"))
     .to("#belly .sig", { strokeDashoffset: 0, duration: T(1.1), ease: "power1.inOut" }, "<")
     .to(himArm, { rotate: D(-22), duration: .15, yoyo: true, repeat: 7, ease: "sine.inOut" }, "<")
     .to(himArm, { rotate: 0, duration: .35, ease: "power2.inOut" })
     .call(() => { Sound.play("levelup"); Fx.burst(b, 50, 100); say(bSay, "NO WAY 😭😭 THANK YOU", 1800); face("proud"); })
     .to(act, { x: 0, y: 0, duration: T(.3), ease: "back.out(2)" }, ">.1")
     .call(() => pose("down"), null, "<")
     .to(act, { y: D(-34), duration: .16, yoyo: true, repeat: 3, ease: "power2.out" }, ">")
     .call(() => say(bSay, "never washing this shirt 🥹", 2200), null, ">.3")

    // the celebration: he goes completely still, arms out wide, chin up, and soaks it in
     .add(() => Screen.popWords(gsap.timeline(), Screen.setWords([{ t: "the celebration 🙌", cls: "sm" }]), 0), ">1.6")
     .call(() => { $("#stage").classList.add("spot"); Sound.play("powerup"); }, null, ">.4")
     .call(() => { pose("wide"); Sound.play("cheer"); Sound.play("stamp"); Fx.hitstop(140); Fx.shake(8); Fx.clubBurst(.45); }, null, ">.7")
     .to("#belly .head", { rotate: -9, svgOrigin: "50 64", duration: T(.4), ease: "back.out(2)" }, "<")
     .from(act, { scale: .9, transformOrigin: "50% 100%", duration: T(.5), ease: "elastic.out(1,.4)" }, "<")
     .call(() => { const r = b.getBoundingClientRect(); Fx.chant("HEY JUDE 🎶", r.left + r.width / 2, r.top); }, null, ">.3")
     .call(() => { say(herSay, "aww 🥹", 2000); Sound.play("aww"); }, null, ">1.4")
     .call(() => { say(bSay, "you're the GOAT 🐐", 2400); }, null, ">1.6")
     .call(() => { say(himSay, "I know 😌", 1800); hopNow(himAct, -24); }, null, ">2.2")
     .call(() => hopNow(herAct, -20), null, ">.4");
    return t;
  }

  // IGNORE: Anas turns his back. Bellingham falls apart, then celebrates alone, very quietly
  function ignoreHim() {
    const b = $("#belly"), act = $(".act", b), bSay = $("#bellySay"), t = gsap.timeline();
    t.to($$(".w", Screen.words), { opacity: 0, y: -16, duration: .3 })
     .call(() => { say(himSay, "not today 🙅", 1700); Sound.play("whoosh"); })
     .call(() => turnAway(true), null, "<")
     .call(() => { face("sob"); say(bSay, "😭😭😭", 1600); Sound.play("hurt"); Fx.shake(6); }, null, ">.8")
     // he collapses flat on the floor (only the drawing tips over; his speech bubble drops down beside him)
     .to("#belly svg", { rotate: D(-72), transformOrigin: "50% 96%", duration: T(.45), ease: "bounce.out" }, "<")
     .to(act, { y: 0, x: 0, duration: T(.3) }, "<")
     .set(bSay, { bottom: "42%" }, "<")
     .call(() => { $("#stage").classList.add("rain"); Sound.play("thud"); }, null, "<.3")
     .call(() => say(herSay, "sis that was COLD 🥶", 2200), null, ">1.2")
     .call(() => say(bSay, "I came all the way from Madrid 💔", 2400), null, ">2.2")
     // no celebration for him: he peels himself off the floor, head down, and trudges away still crying
     .to("#belly svg", { rotate: 0, duration: T(.5), ease: "power2.out" }, ">2")
     .set(bSay, { clearProps: "bottom" }, "<")
     .call(() => { pose("down"); Sound.play("blip"); }, null, "<")
     .to("#belly .head", { rotate: 10, svgOrigin: "50 64", duration: T(.5), ease: "power2.out" }, "<")
     .call(() => say(bSay, "I'll come back next year 💔", 2400), null, ">.4")
     .call(() => { $("#belly").classList.add("run"); Sound.play("step"); }, null, ">2.4")
     .to("#belly", { x: -innerWidth * .75, duration: T(3), ease: "none" }, "<")
     .call(() => { $("#belly").classList.remove("run"); $("#stage").classList.remove("rain"); })
     .call(() => say(herSay, "I'm gonna cry 😭", 2000), null, "<-1.6")
     .call(() => { turnAway(false); say(himSay, "my hand tho 🤕", 2000); }, null, ">.6");
    return t;
  }
})();
