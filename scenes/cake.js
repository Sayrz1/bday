/* Levels 11-13 share one cake: darts build it, the wish blows it out, then she "cuts him a piece". */
(() => {
  const { her, herAct, himAct, herSay, himSay, say, hop, hopNow } = Cast;
  const BALLOON = (fill, text, ink) => `<svg class="balloon px-s" viewBox="0 0 60 100" aria-hidden="true"><path d="M30 70 q-6 10 2 16 q8 6 -2 14" stroke="#2E1F1B" stroke-width="2" fill="none"/><path d="M30 4 C48 4 56 20 56 34 C56 52 42 66 30 68 C18 66 4 52 4 34 C4 20 12 4 30 4Z" fill="${fill}" stroke="#2E1F1B" stroke-width="3"/><path d="M26 68 L34 68 L32 74 L28 74Z" fill="${fill}" stroke="#2E1F1B" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="19" cy="22" rx="5" ry="9" fill="#fff" opacity=".55" transform="rotate(20 19 22)"/><text x="30" y="42" text-anchor="middle" font-family="Tajawal, sans-serif" font-weight="800" font-size="13" fill="${ink}">${text}</text></svg>`;
  const CANDLE = (x, n, cls) => `<g class="candle" data-own-tap><rect x="${x - 21}" y="10" width="42" height="80" fill="transparent"/><text class="num ${cls}" x="${x}" y="88" text-anchor="middle">${n}</text><path class="flame" d="M${x} 18 C${x + 9} 28 ${x + 8} 40 ${x} 43 C${x - 8} 40 ${x - 9} 28 ${x} 18Z" fill="#F6C945" stroke="#2E1F1B" stroke-width="2.5"/><ellipse class="smoke" cx="${x}" cy="30" rx="8" ry="10" fill="#cfc6bd" opacity="0"/></g>`;

  const el = id => document.getElementById(id);
  const cap = text => { const c = el("wishCap"); c.textContent = text; return c; };
  const lit = () => $$("#cake .candle").filter(c => !$(".flame", c).classList.contains("out"));

  function resetCake() {
    gsap.killTweensOf(["#cake .layer", "#wish .balloon", "#herCake", "#wish"]);
    gsap.set("#cake .layer", { opacity: 0, y: -160 });
    gsap.set($$("#wish .balloon"), { opacity: 1, scale: 1, x: 0, y: 0 });
    gsap.set("#wish .balloons", { clearProps: "height,marginBottom" });
    $$("#cake .flame").forEach(f => f.classList.remove("out"));
    gsap.set("#cake .smoke", { opacity: 0 });
    el("cakeCut").innerHTML = ""; $("#cake .full").style.display = "";
    gsap.set("#herCake", { opacity: 0, scale: 0 });
    gsap.set("#dart", { visibility: "hidden" });
    el("mic").hidden = true; cap("");
    Screen.resetCard(el("wish"));
  }
  function showCake() { gsap.set(el("wish"), { visibility: "visible", opacity: 1, y: 0 }); }

  /* ---------- level 11: darts. Each tap throws one ---------- */
  function throwDart(balloon, layer, k) {
    const dart = el("dart"), t = gsap.timeline();
    let a, b, ang;
    t.call(() => {
      const h = Fx.center(himAct), bb = Fx.center(balloon);
      a = { x: h.r.left + h.r.width * .2, y: h.r.top + h.r.height * .55 };
      b = { x: bb.x, y: bb.y };
      ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
      const dw = parseFloat(getComputedStyle(dart).width);
      gsap.set(dart, { visibility: "visible", opacity: 1, left: a.x - dw * .85, top: a.y - dw * .146, x: 0, y: 0, rotate: ang + 20 });
    });
    // wind up + release
    t.to(himAct, { rotate: 10, duration: .3, ease: "power2.out" })
     .to(himAct, { rotate: -10, duration: .12, ease: "power3.in" })
     .call(() => {
       Sound.play("whoosh");
       gsap.to(dart, { duration: T(.55), ease: "none", keyframes: { x: [0, (b.x - a.x) * .5, b.x - a.x], y: [0, (b.y - a.y) * .5 - 60, b.y - a.y], rotate: [ang - 14, ang, ang + 12] } });
     }, null, "<")
     .to(himAct, { rotate: 0, duration: .3 }, ">")
     .to({}, { duration: .3 })
     .call(() => {
       Sound.play("bang"); gsap.set(dart, { opacity: 0 }); Fx.hitstop(70);
       Fx.burst(balloon, 40, 360);
       say(herSay, ["GAMEEEEED 🎯", "again!! 🎯", "3 for 3?!"][k], 1400);
       const c = Fx.center(balloon); Fx.chant(["NICE!", "GREAT!", "PERFECT!"][k], c.x, c.y - 30, "score-pop");
     })
     .to(balloon, { scale: 1.35, duration: .06, transformOrigin: "50% 50%" }, "<")
     .to(balloon, { scale: 0, opacity: 0, duration: .12 }, ">")
     .to(layer, { opacity: 1, y: 0, duration: T(.7), ease: "bounce.out" }, ">.05")
     .call(() => Sound.play("stamp"), null, ">-.45");
    return t;
  }

  Game.scene("darts", {
    name: "the dart game",
    mood: "build",
    html: `<div id="wish">
      <div class="balloons">${BALLOON("#F07FA0", "1", "#fff")}${BALLOON("#E8B746", "2", "#2E1F1B")}${BALLOON("#8FD3E8", "23", "#2E1F1B")}</div>
      <svg id="cake" class="px-s" viewBox="0 0 200 200" aria-label="A two-tier birthday cake with 23 candles">
        <defs><clipPath id="clipRest"><rect x="0" y="0" width="158" height="184"/></clipPath><clipPath id="clipSlice"><rect x="158" y="0" width="60" height="184"/></clipPath></defs>
        <ellipse cx="100" cy="186" rx="94" ry="11" fill="#EFE3D0" stroke="#2E1F1B" stroke-width="3.5"/>
        <g class="full">
          <g class="layer t1">
            <rect x="22" y="126" width="156" height="56" rx="14" fill="#F4A9A3" stroke="#2E1F1B" stroke-width="4"/>
            <path d="M24 146 q12.5 12 25 0 t25 0 t25 0 t25 0 t25 0 t25 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
            <circle cx="40" cy="166" r="3" fill="#E8B746"/><circle cx="80" cy="170" r="3" fill="#8FD3E8"/><circle cx="120" cy="164" r="3" fill="#fff"/><circle cx="160" cy="168" r="3" fill="#E8B746"/><circle cx="168" cy="160" r="2.5" fill="#fff"/>
          </g>
          <g class="layer t2">
            <rect x="46" y="86" width="108" height="44" rx="12" fill="#FFF6DE" stroke="#2E1F1B" stroke-width="4"/>
            <path d="M48 94 q9 14 18 0 q9 18 18 0 q9 12 18 0 q9 18 18 0 q9 14 18 0 q7 10 12 0" fill="#9BBF5E" stroke="#6F8F3A" stroke-width="3" stroke-linejoin="round"/>
            <circle cx="62" cy="116" r="3" fill="#F07FA0"/><circle cx="100" cy="120" r="3" fill="#8FD3E8"/><circle cx="138" cy="114" r="3" fill="#F07FA0"/>
          </g>
          <g class="layer t3">${CANDLE(79, 2, "")}${CANDLE(121, 3, "n3")}</g>
        </g>
        <g id="cakeCut"></g>
        <g id="knife">
          <rect x="152" y="22" width="12" height="36" rx="4" fill="#6B4A3A" stroke="#2E1F1B" stroke-width="2.5"/>
          <rect x="149" y="56" width="18" height="6" rx="2" fill="#C9C9C9" stroke="#2E1F1B" stroke-width="2"/>
          <path d="M153 62 L163 62 L163 112 Q158 124 153 112 Z" fill="#EEF3F6" stroke="#2E1F1B" stroke-width="2.5" stroke-linejoin="round"/>
        </g>
      </svg>
      <p id="wishCap"></p>
      <button class="btn" type="button" id="mic" hidden>🎤 or blow into your mic</button>
    </div>
    <svg id="dart" viewBox="0 0 96 28" aria-hidden="true">
      <path d="M2 4 L22 14 L2 24 L8 14Z" fill="#F07FA0" stroke="#2E1F1B" stroke-width="2" stroke-linejoin="round"/>
      <path d="M10 6 L26 14 L10 22 L15 14Z" fill="#B5403E" stroke="#2E1F1B" stroke-width="2" stroke-linejoin="round"/>
      <rect x="20" y="12" width="26" height="4" fill="#2E1F1B"/>
      <rect x="44" y="9" width="28" height="10" rx="4" fill="#E8B746" stroke="#2E1F1B" stroke-width="2"/>
      <path d="M50 9 v10 M56 9 v10 M62 9 v10" stroke="#2E1F1B" stroke-width="1.5"/>
      <path d="M72 11 L94 14 L72 17Z" fill="#C9D3D8" stroke="#2E1F1B" stroke-width="2" stroke-linejoin="round"/>
    </svg>`,
    mount() {
      $$("#cake .candle").forEach(c => c.addEventListener("click", () => Game.respond("candle", c)));
      el("mic").addEventListener("click", listenForBlowing);
    },
    reset: resetCake,
    settle() { showCake(); gsap.set("#cake .layer", { opacity: 1, y: 0 }); gsap.set($$("#wish .balloon"), { opacity: 0 }); },
    play(ctx) {
      const t = gsap.timeline(), balloons = $$("#wish .balloon"), layers = [".t1", ".t2", ".t3"].map(q => $(`#cake ${q}`));
      Screen.popWords(t, Screen.setWords([{ t: "but first… 🎯", cls: "sm" }]), ">");
      resetCake();
      t.set(el("wish"), { visibility: "visible" })
       .from(el("wish"), { opacity: 0, duration: .4 }, ">-.1")
       .from(balloons, RM ? { opacity: 0, duration: .3 } : { y: 260, opacity: 0, duration: 1, stagger: .15, ease: "back.out(1.4)" }, "<")
       .call(() => { say(himSay, "watch this 🎯", 1800); Sound.play("hmm"); }, null, "<.6")
       .from(cap("3 balloons. 3 darts. 1 cake."), { opacity: 0, y: 12, duration: .4 }, ">");
      let thrown = 0;
      const throwNext = () => {
        const k = thrown++, d = throwDart(balloons[k], layers[k], k);
        if (thrown < 3) d.call(() => ctx.waitFor(throwNext, `TAP TO THROW · ${3 - thrown} LEFT`));
        else d.call(() => { say(herSay, "a 23 cake!! 🎂", 2200); Sound.play("chime"); }, null, ">.1");
        return d;
      };
      t.call(() => ctx.waitFor(throwNext, "TAP TO THROW · 3 LEFT"));
      return t;
    },
  });

  /* ---------- level 12: make a wish. Tap the candles, or blow into the mic ---------- */
  let mic = null;
  function stopMic() { if (!mic) return; mic.stop(); mic = null; el("mic").hidden = true; }
  async function listenForBlowing() {
    const btn = el("mic");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ac = new (window.AudioContext || window.webkitAudioContext)(), an = ac.createAnalyser();
      an.fftSize = 512; ac.createMediaStreamSource(stream).connect(an);
      const buf = new Float32Array(an.fftSize);
      let loud = 0, raf, cool = 0;
      const tick = () => {
        an.getFloatTimeDomainData(buf);
        const rms = Math.sqrt(buf.reduce((s, v) => s + v * v, 0) / buf.length);
        loud = rms > .14 ? loud + 1 : 0;
        // a blow is a sustained rush of noise, not a click: about a tenth of a second of it
        if (loud > 6 && performance.now() > cool) { cool = performance.now() + 700; loud = 0; Game.respond("candle"); }
        raf = requestAnimationFrame(tick);
      };
      mic = { stop() { cancelAnimationFrame(raf); stream.getTracks().forEach(tr => tr.stop()); ac.close(); } };
      btn.textContent = "🎤 listening… blow!";
      tick();
    } catch (e) {
      btn.textContent = "mic said no 🙈 tap the candles";
      btn.disabled = true;
    }
  }
  /* ---------- karaoke: she "sings" Happy Birthday in her bubble, one syllable per music-box note ---------- */
  // [first note step, syllables]; the steps match the HB melody in sound.js (bpm 100, 12 steps a bar)
  const SONG = [
    [8,  ["hap", "py ", "birth", "day ", "to ", "you 🎶"]],
    [32, ["hap", "py ", "birth", "day ", "to ", "you 🎶"]],
    [56, ["hap", "py ", "birth", "day ", "ya ", "a", "nas 🥹"]],
    [80, ["hap", "py ", "birth", "day ", "to ", "you 🎂"]],
  ];
  const NOTE_STEPS = [8, 11, 12, 16, 20, 24, 32, 35, 36, 40, 44, 48, 56, 59, 60, 64, 68, 72, 76, 80, 83, 84, 88, 92, 96];
  const SYL = new Map();   // step → [line, syllable]
  { let k = 0; SONG.forEach(([, syl], line) => syl.forEach((_, i) => SYL.set(NOTE_STEPS[k++], [line, i]))); }
  let karaoke = null;
  function startKaraoke() {
    stopKaraoke();
    let shown = -1, heard = false, hideT = 0, fake = 0, pos = 0;
    const showLine = line => {
      const first = shown === -1;
      herSay.innerHTML = `<small class="sing-tag">🎤 listen &amp; imagine i'm singing this</small><span class="lyr">${SONG[line][1].map(s => `<span>${esc(s)}</span>`).join("")}</span>`;
      shown = line;
      gsap.killTweensOf(herSay);
      gsap.set(herSay, { scale: 1, xPercent: -50, x: 0 });
      // keep a wide line on screen (she stands near the left edge on phones)
      const r = herSay.getBoundingClientRect(), m = 8;
      const dx = r.left < m ? m - r.left : r.right > innerWidth - m ? innerWidth - m - r.right : 0;
      gsap.fromTo(herSay, { scale: first ? 0 : 1, xPercent: -50, x: dx }, { scale: 1, xPercent: -50, x: dx, duration: T(.3), ease: "back.out(3)", transformOrigin: "50% 100%" });
    };
    const onNote = step => {
      const hit = SYL.get(step);
      if (!hit) return;
      const [line, i] = hit;
      clearTimeout(hideT);
      if (shown !== line || !$(".lyr", herSay)) showLine(line);
      else if (gsap.getProperty(herSay, "scale") < 1) gsap.set(herSay, { scale: 1 });
      $$(".lyr span", herSay).forEach((s, n) => s.classList.toggle("on", n <= i));
      if (!RM) gsap.fromTo(herAct, { y: 0 }, { y: D(-8), duration: .12, yoyo: true, repeat: 1, ease: "power2.out" });
      if (step === 96) hideT = setTimeout(() => { gsap.to(herSay, { scale: 0, duration: .25, ease: "power2.in" }); shown = -1; }, 1800);
    };
    // the real music box always wins: its first note cancels the backup clock
    Sound.onSong(step => { if (!heard) { heard = true; clearInterval(fake); } onNote(step); });
    // no audio running (browser blocked it)? sing along to a clock at the same tempo instead.
    // the music box only starts on the next bar line of the old song, and its first note is 1.2s in, so wait long enough
    const guard = setTimeout(() => {
      if (heard) return;
      fake = setInterval(() => { if (!heard) { onNote(pos); pos = (pos + 1) % 120; } }, 150);
    }, 5000);
    karaoke = () => { Sound.onSong(null); clearTimeout(guard); clearInterval(fake); clearTimeout(hideT); };
  }
  function stopKaraoke() {
    if (!karaoke) return;
    karaoke(); karaoke = null;
    if ($(".lyr", herSay)) gsap.to(herSay, { scale: 0, duration: .2, ease: "power2.in" });
  }

  function blowCandle(ctx, which) {
    const candles = lit();
    if (!candles.length) return;
    const c = which && candles.includes(which) ? which : candles[0];
    Sound.play("blow"); stopKaraoke();   // the singing ends with the first candle
    $(".flame", c).classList.add("out");
    gsap.fromTo($(".smoke", c), { opacity: .9, y: 0, scale: .6 }, { opacity: 0, y: -40, scale: 1.6, duration: 1.2, ease: "power1.out" });
    hopNow(herAct, -16);
    if (candles.length > 1) { say(herSay, "one more! 🌬️", 1200); ctx.waitFor(w => blowCandle(ctx, w), "TAP THE OTHER CANDLE", "candle"); return; }
    // all out
    stopMic(); stopKaraoke();
    Sound.duck(false); Sound.setMood("party");
    const t = gsap.timeline();
    t.to({}, { duration: .4 })
     .call(() => {
       Sound.play("levelup"); Fx.bigConfetti();
       say(himSay, "wished for something big 🤲", 2600); say(herSay, "it's coming, God willing ✨", 2600);
       cap("wish received ✨ processing… God willing");
     })
     .from(el("wishCap"), { opacity: 0, y: 10, duration: .4 });
    hop(t, himAct, -36, "<"); hop(t, herAct, -30, "<.1");
    return t;
  }

  Game.scene("wish", {
    name: "make a wish",
    mood: "musicbox",
    settle() { $$("#cake .flame").forEach(f => f.classList.add("out")); gsap.set("#wish .balloons", { height: 0, marginBottom: 0 }); },
    play(ctx) {
      const t = gsap.timeline();
      ctx.onLeave(() => { stopMic(); stopKaraoke(); });
      startKaraoke();
      Screen.popWords(t, Screen.setWords([{ t: "make a wish", cls: "sm" }]), ">");
      // the popped balloons leave an empty row: close it so the cake (and the mic button) sit higher, clear of the tap hint
      t.to("#wish .balloons", { height: 0, marginBottom: 0, duration: T(.5), ease: "power2.inOut" }, "<");
      t.call(() => { Sound.play("chime"); say(himSay, "🤫 wishing…", 2600); Sound.duck(true); }, null, ">")
       .from(cap("now tap the candles to blow them out 🕯️"), { opacity: 0, y: 12, duration: .4 }, ">.3")
       .call(() => {
         if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) { const b = el("mic"); b.hidden = false; b.disabled = false; b.textContent = "🎤 or blow into your mic"; gsap.from(b, { opacity: 0, y: 8, duration: .3 }); }
         ctx.waitFor(w => blowCandle(ctx, w), "TAP THE CANDLES", "candle");
       });
      return t;
    },
  });

  /* ---------- level 13: she cuts him a piece… ---------- */
  function splitCake() {
    const full = $("#cake .full"), inner = full.innerHTML;
    el("cakeCut").innerHTML = `
      <g id="cakeRest" clip-path="url(#clipRest)"><g>${inner}</g></g>
      <g id="cakeSlice" clip-path="url(#clipSlice)"><g>${inner}</g></g>
      <line id="cutLine" x1="158" y1="122" x2="158" y2="122" stroke="#3A1F1A" stroke-width="2.5" stroke-linecap="round"/>`;
    full.style.display = "none";
    $$("#cakeCut .candle").forEach(c => { c.classList.remove("candle"); c.removeAttribute("data-own-tap"); });
    gsap.set("#cakeRest, #cakeSlice", { x: 0, y: 0, rotate: 0, opacity: 1, transformOrigin: "50% 100%" });
  }

  Game.scene("cut", {
    name: "the cake",
    mood: "cute",
    settle() { Hud.setHearts(2, false); gsap.set(el("wish"), { visibility: "hidden" }); },
    play(ctx) {
      const t = gsap.timeline(), knife = el("knife");
      const ban = document.createElement("div"), card = document.createElement("div");
      ban.className = "ban-sign"; ban.innerHTML = `<b>⚠️ no weight jokes allowed</b><span>during cake consumption</span>`;
      card.className = "ycard"; card.innerHTML = "<b>YELLOW CARD</b><span>weight joke</span>";
      $("#stage").appendChild(ban); herAct.appendChild(card);
      gsap.set(ban, { xPercent: -50, opacity: 0 }); gsap.set(card, { opacity: 0 });
      ctx.onLeave(() => {
        gsap.to([ban, card], { opacity: 0, y: -20, duration: .3, onComplete: () => { ban.remove(); card.remove(); } });
        gsap.to("#herCake", { opacity: 0, scale: 0, duration: .3 });
        gsap.to(herAct, { x: 0, rotate: 0, duration: .4 });
        Screen.hideCard(el("wish"));
      });
      Screen.popWords(t, Screen.setWords([{ t: "let me cut you a piece 🔪", cls: "sm" }]), ">");
      splitCake();
      t.to(herAct, { x: innerWidth < 600 ? "8vw" : "18vw", duration: .7, ease: "power2.inOut" }, ">")
       .set(knife, { visibility: "visible" })
       .fromTo(knife, { x: -60, y: -40, rotate: -30, opacity: 0 }, { x: 0, y: 0, rotate: 0, opacity: 1, duration: .5, ease: "back.out(2)" }, "<.3");
      // a tiny cut
      t.to(knife, { y: 60, duration: .8, ease: "power1.inOut" }, ">.2")
       .call(() => Sound.play("write"), null, "<").call(() => Sound.play("write"), null, "<.4")
       .to("#cutLine", { attr: { y2: 182 }, duration: .8, ease: "power1.inOut" }, "<")
       .to(knife, { y: 0, duration: .35 }, ">")
       .to("#cakeSlice", { x: 14, duration: .35, ease: "power2.out" }, "<");
      // hesitation…
      t.call(() => { say(herSay, "hmm… 🤔", 1600); Sound.play("hmm"); }, null, ">.2")
       .to(knife, { x: "-=40", duration: .5, ease: "sine.inOut" }, ">")
       .to(knife, { x: "+=16", duration: .25, yoyo: true, repeat: 3, ease: "sine.inOut" }, ">")
       .to(herAct, { rotate: -6, duration: .25, yoyo: true, repeat: 3, ease: "sine.inOut" }, "<");
      // …takes the rest
      t.to(knife, { opacity: 0, x: "-=60", duration: .3 }, ">.2")
       .call(() => { say(herSay, "actually… this one's mine 😋", 2400); Sound.play("giggle"); }, null, "<")
       .to("#cakeRest", { x: -420, y: 40, rotate: -12, opacity: 0, duration: .8, ease: "power2.in" }, ">.2")
       .to(herAct, { x: 0, duration: .8, ease: "power2.inOut" }, "<")
       .fromTo("#herCake", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: .45, ease: "back.out(2.5)", transformOrigin: "50% 100%" }, ">-.15");
      hop(t, herAct, -26, ">");
      t.call(() => { say(himSay, "…that's it?? 🥲", 2400); Sound.play("aww"); }, null, ">.2")
       .to("#cakeSlice", { x: 0, duration: .5, ease: "power2.inOut" }, "<")
       .from(cap("your lil piece 🍰"), { opacity: 0, y: 12, duration: .4 }, ">.3");
      // he goes for a weight joke. the cake rules say no, the referee books him, and it costs a heart
      t.call(() => say(himSay, "careful, you'll get f—", 1400), null, ">1.4")
       .to($$(".w", Screen.words), { opacity: 0, y: -16, duration: .25 }, ">1.1")
       .fromTo(ban, { opacity: 0, scale: RM ? 1 : 3, rotate: D(-18) - 3 }, { opacity: 1, scale: 1, rotate: -3, duration: T(.4), ease: "power4.in" }, "<")
       .call(() => {
         Sound.play("bleep"); Sound.play("stamp"); Fx.shake(10); Fx.hitstop(120); say(himSay, "*BLEEEP* 🤐", 2400);
         Sound.play("hurt"); Hud.setHearts(2);
         const c = Fx.center(Cast.him); Fx.chant("-1 ♥", c.x, c.r.top + 30, "score-pop");
       }, null, ">");
      if (!RM) t.to(himAct, { x: 10, duration: .06, yoyo: true, repeat: 5, ease: "none" }, "<").set(himAct, { x: 0 });
      t.call(() => { Sound.play("whistle"); say(herSay, "rules are rules 💅", 2400); Sound.play("giggle"); }, null, ">.7")
       .fromTo(card, { opacity: 0, y: 30, rotate: -30 }, { opacity: 1, y: 0, rotate: 8, duration: T(.35), ease: "back.out(2.5)" }, "<")
       .to(herAct, { rotate: -8, duration: .2, yoyo: true, repeat: 1, ease: "power2.out" }, "<");
      // …and a fine on top: -100 good boy points pops up with the bang sound (he only had 1)
      const bang = document.createElement("div");
      bang.className = "bang-hit"; bang.setAttribute("aria-live", "polite");
      bang.textContent = "−100 good girl points";
      $("#stage").appendChild(bang);
      gsap.set(bang, { xPercent: -50, yPercent: -50, opacity: 0 });
      ctx.onLeave(() => gsap.to(bang, { opacity: 0, scale: .6, duration: .25, onComplete: () => bang.remove() }));
      t.call(() => { Sound.play("bang"); say(himSay, "I ONLY HAD 1 😭", 2800); }, null, ">1")
       .fromTo(bang, { opacity: 0, scale: RM ? 1 : .3, rotate: -10 }, { opacity: 1, scale: 1, rotate: -4, duration: T(.35), ease: "back.out(3)" }, "<");
      if (!RM) t.to(himAct, { x: 14, rotate: 5, duration: .06, yoyo: true, repeat: 7, ease: "none" }, "<").set(himAct, { x: 0, rotate: 0 });
      t.to(bang, { opacity: 0, scale: .8, duration: .4, ease: "power2.in" }, ">2");
      return t;
    },
  });
})();
