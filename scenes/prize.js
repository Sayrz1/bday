/* Level 16: the surprise. A gift, the reward menu (the None button will not be clicked), the voucher, and the credits. */
(() => {
  const { her, herAct, himAct, herSay, himSay, herBob, say, hopNow } = Cast;
  const gift = $("#gift"), food = $("#herFood"), toast = $("#toast");
  const panels = () => [$("#quiz"), $("#results")];
  const mapUrl = q => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);

  Game.scene("surprise", {
    name: "the surprise",
    mood: "build",
    html: `<section class="panel" id="quiz" aria-labelledby="quizTitle">
       <div class="quiz-box pxbox">
        <p class="menu-title">CHOOSE YOUR REWARD</p>
        <h2 id="quizTitle">so… what do u want? 🎁</h2>
        <p class="lede">pick one. choose wisely.</p>
        <div class="opts">
          <button class="opt" type="button" data-pick="pudding"><span class="key">A</span>A proper pudding <em>🍮</em></button>
          <button class="opt" type="button" data-pick="tea"><span class="key">B</span>Afternoon tea <em>🫖</em></button>
          <button class="opt" type="button" data-pick="sweet"><span class="key">C</span>Sweet treats <em>🍓</em></button>
          <button class="opt" type="button" id="noneBtn"><span class="key">D</span>None <em>🙅‍♂️</em></button>
        </div>
       </div>
        <div class="quiz-box pxbox vault" aria-label="Future rewards, locked">
          <p class="menu-title">🔒 FUTURE REWARDS · UNLOCKS WHEN THE QUEEN RECLAIMS HER THRONE 👑</p>
          <div class="opts">
            <button class="opt locked" type="button" data-lock><span class="key">🔒</span>PS5 <em>🎮</em></button>
            <button class="opt locked" type="button" data-lock><span class="key">🔒</span>RTX 5090 <em>🖥️</em></button>
            <button class="opt locked" type="button" data-lock><span class="key">🔒</span>Sony headphones <em>🎧</em></button>
            <button class="opt locked" type="button" data-lock><span class="key">🔒</span>gold necklace <em>📿</em></button>
          </div>
        </div>
      </section>
      <section class="panel pxbox" id="results" aria-live="polite"></section>
      <section id="credits" aria-label="End credits">
        <button class="btn close" type="button" id="closeCredits">close ✕</button>
        <div class="roll"></div>
      </section>`,
    mount() {
      document.body.appendChild($("#credits"));   // above the HUD, which sits over the stage
      gift.addEventListener("click", () => Game.respond("gift"));
      gift.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); Game.respond("gift"); } });
      $$(".opt[data-pick]", $("#quiz")).forEach(b => b.addEventListener("click", () => pick(b.dataset.pick)));
      $$(".opt[data-lock]", $("#quiz")).forEach(b => b.addEventListener("click", () => locked(b)));
      $("#closeCredits").addEventListener("click", closeCredits);
      None.mount();
      // A, B, C on the keyboard pick from the menu, like an arcade cabinet
      document.addEventListener("keydown", e => {
        if ($("#quiz").style.visibility !== "visible" || e.target.closest("input")) return;
        const k = { a: "pudding", b: "tea", c: "sweet" }[e.key.toLowerCase()];
        if (k) pick(k); else if (e.key.toLowerCase() === "d") None.escape();
      });
    },
    reset() {
      gsap.killTweensOf([gift, "#gift .lid"]);
      gsap.set(gift, { opacity: 0, scale: 0, rotate: 0 }); gsap.set("#gift .lid", { y: 0, rotate: 0, opacity: 1 });
      gift.setAttribute("tabindex", "-1");
      stopDance(true); gsap.set(food, { opacity: 0 });
      panels().forEach(p => gsap.set(p, { visibility: "hidden" }));
      None.reset(); Game.setPanelMode(false);
      gsap.set("#credits", { visibility: "hidden" });
    },
    play(ctx) {
      const t = gsap.timeline();
      t.to(herAct, { x: innerWidth < 600 ? "6vw" : "16vw", rotate: 0, duration: .8, ease: "power2.inOut" });
      Screen.popWords(t, Screen.setWords([{ t: "i have a", cls: "sm" }, { t: "surprise", cls: "xl" }, { t: "for you…", cls: "sm" }]), ">-.2");
      t.fromTo(gift, { opacity: 0, scale: 0, rotate: -30 }, { opacity: 1, scale: 1, rotate: 0, duration: .6, ease: "back.out(3)", transformOrigin: "50% 100%" }, ">-.2")
       .call(() => { Sound.play("chime"); say(herSay, "tap it 👀", 2600); }, null, "<");
      if (!RM) t.to(gift, { rotate: 8, duration: .09, yoyo: true, repeat: 7, ease: "sine.inOut" }, ">.2").set(gift, { rotate: 0 });
      t.call(() => { gift.setAttribute("tabindex", "0"); ctx.waitFor(openGift, "TAP THE GIFT", "gift"); });
      return t;
    },
  });

  function openGift() {
    gsap.killTweensOf(gift);
    gift.setAttribute("tabindex", "-1");
    return gsap.timeline()
      .call(() => Sound.play("gift"))
      .to("#gift .lid", { y: -60, rotate: -35, opacity: 0, duration: .6, ease: "power2.out", transformOrigin: "50% 100%" })
      .call(() => { Fx.burst(gift, 120, 120); Fx.hitstop(); say(herSay, "SURPRISE 🎉"); }, null, "<.1")
      .to(gift, { scale: 0, opacity: 0, duration: .4, delay: .4 })
      .call(showQuiz);
  }

  function showPanel(el) {
    panels().forEach(p => { if (p !== el) gsap.set(p, { visibility: "hidden" }); });
    gsap.set(el, { visibility: "visible" });
    el.scrollTop = 0;
    gsap.from(el, { y: D(40), opacity: 0, scale: RM ? 1 : .96, duration: .5, ease: "back.out(1.6)" });
    if (!RM) gsap.from(el.querySelectorAll(".opt, .spot, .ticket, .actions"), { y: 18, opacity: 0, duration: .4, stagger: .06, delay: .15, ease: "steps(4)" });
  }
  function showQuiz() {
    Sound.setMood("party");
    Game.setPanelMode(true);
    gsap.to(Screen.words, { opacity: 0, duration: .3, onComplete: () => { Screen.words.innerHTML = ""; gsap.set(Screen.words, { opacity: 1 }); } });
    gsap.to(herAct, { x: 0, rotate: 0, duration: .5 });
    None.reset();
    showPanel($("#quiz"));
    setTimeout(() => { say(herSay, "choose wisely 👀", 2400); say(himSay, "hmm…", 2000); Sound.play("hmm"); }, 500);
  }
  function backToQuiz() { stopDance(); Sound.play("pageflip"); None.reset(); showPanel($("#quiz")); }

  // the future rewards are a joke: they rattle, say "not yet", and stay locked until the throne is back
  const lockLines = ["not yet 😌", "throne first 👑", "patience, peasant 😂", "the queen must rise first", "save this for later 📌"];
  let lockN = 0;
  function locked(b) {
    Sound.play("clunk");
    // the padlock rattles, not the tile, so it never fights the menu's slide-in on the same button
    if (!RM) gsap.fromTo($(".key", b), { rotate: -25, x: -4 }, { rotate: 0, x: 0, duration: .5, ease: "elastic.out(1,.3)" });
    const r = b.getBoundingClientRect();
    toast.innerHTML = `LOCKED 🔒<small>unlocks when the queen reclaims her throne 👑</small>`;
    gsap.killTweensOf(toast);
    gsap.fromTo(toast, { left: Math.min(Math.max(16, r.left + r.width / 2 - 140), innerWidth - 300), top: Math.max(70, r.top - 80), opacity: 0, scale: .5, rotate: -6, y: 0 },
      { opacity: 1, scale: 1, rotate: -3, duration: .3, ease: "back.out(3)" });
    gsap.to(toast, { opacity: 0, y: -20, duration: .4, delay: 1.6 });
    say(herSay, lockLines[lockN++ % lockLines.length], 1600);
  }

  function pick(kind) {
    Sound.play("select");
    None.hide();
    if (kind === "sweet") showSweets(); else showSpots(kind);
  }

  /* ---------- the None button that will NOT be clicked ---------- */
  const None = (() => {
    const btn = () => $("#noneBtn");
    const taunts = [["EXCUSE ME???", "not an option 😤"], ["EXCUSE ME???", "you WILL be eating dessert"], ["NICE TRY", "nice try 🙂"], ["NOPE", "the queen said no 👑"], ["NOPE", "pick a real one"]];
    let escapes = 0, last = 0, home = null;
    function reset() {
      escapes = 0;
      const b = btn();
      // clearProps rather than visibility:visible, which would show it even while the menu around it is hidden
      gsap.killTweensOf(b);
      if (b.classList.contains("loose")) { b.classList.remove("loose"); home.appendChild(b); }
      gsap.set(b, { clearProps: "all" });
    }
    function hide() { if (btn().classList.contains("loose")) gsap.set(btn(), { visibility: "hidden" }); }
    function escape(e) {
      if (e) { e.preventDefault(); e.stopPropagation(); }
      const b = btn(), t = performance.now();
      if (t - last < 260) return;
      last = t;
      const r = b.getBoundingClientRect();
      if (!b.classList.contains("loose")) {
        home = b.parentElement;
        b.classList.add("loose");
        document.body.appendChild(b);
        gsap.set(b, { left: r.left, top: r.top, width: "auto", x: 0, y: 0 });
      }
      const pad = 16, w = Math.min(r.width, 200), h = r.height;
      let nx, ny, tries = 0;
      do {
        nx = pad + Math.random() * (innerWidth - w - pad * 2);
        ny = pad + 60 + Math.random() * (innerHeight - h - pad * 2 - 60);
        tries++;
      } while (Math.hypot(nx - r.left, ny - r.top) < Math.min(innerWidth, innerHeight) * .35 && tries < 30);
      gsap.to(b, { left: nx, top: ny, rotate: gsap.utils.random(-20, 20), duration: T(.35), ease: "back.out(2)" });
      Sound.play("hurt");
      escapes++;
      const [a, c] = taunts[(escapes - 1) % taunts.length];
      toast.innerHTML = `${esc(a)}<small>${esc(c)}</small>`;
      const tx = Math.min(Math.max(16, r.left + r.width / 2 - 120), innerWidth - 260), ty = Math.max(70, r.top - 70);
      gsap.killTweensOf(toast);
      gsap.fromTo(toast, { left: tx, top: ty, opacity: 0, scale: .5, rotate: -6, y: 0 }, { opacity: 1, scale: 1, rotate: -3, duration: .3, ease: "back.out(3)" });
      gsap.to(toast, { opacity: 0, y: -20, duration: .4, delay: 1.3 });
      say(herSay, ["nope 🙅‍♀️", "excuse me?? 😤", "not an option", "keep trying 😂"][escapes % 4], 1500);
    }
    function mount() {
      const b = btn();
      b.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") escape(e); });
      b.addEventListener("pointerdown", escape);
      b.addEventListener("click", escape);
      b.addEventListener("focus", () => { if (escapes) b.blur(); });
      document.addEventListener("pointermove", e => {
        if (e.pointerType !== "mouse" || $("#quiz").style.visibility !== "visible") return;
        const r = btn().getBoundingClientRect();
        const dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right), dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom);
        if (Math.hypot(dx, dy) < 34) escape();
      });
      // keep it on screen if the window resizes
      addEventListener("resize", () => {
        const el = btn();
        if (!el.classList.contains("loose")) return;
        const r = el.getBoundingClientRect();
        gsap.set(el, { left: Math.min(r.left, innerWidth - r.width - 16), top: Math.min(r.top, innerHeight - r.height - 16) });
      });
    }
    return { mount, reset, hide, escape };
  })();

  /* ---------- she dances with whatever the birthday girl picked ---------- */
  let danceTl = null;
  function startDance(kind) {
    stopDance(true);
    food.dataset.food = kind;
    her.classList.add("dancing");
    gsap.fromTo(food, { opacity: 0, scale: 0, rotate: -40 }, { opacity: 1, scale: 1, rotate: 0, duration: .45, ease: "back.out(2.5)" });
    Sound.play("pop");
    if (RM) return;
    const bob = herBob;
    danceTl = gsap.timeline({ repeat: -1, defaults: { transformOrigin: "50% 100%" } })
      // sway left and right in place, the food swinging with her
      .to(bob, { x: -14, rotate: -7, duration: .26, ease: "steps(3)" }).to(food, { rotate: -14, duration: .26, ease: "steps(3)" }, "<")
      .to(bob, { x: 14, rotate: 7, duration: .26, ease: "steps(3)" }).to(food, { rotate: 14, duration: .26, ease: "steps(3)" }, "<")
      .to(bob, { x: -14, rotate: -7, duration: .26, ease: "steps(3)" }).to(food, { rotate: -14, duration: .26, ease: "steps(3)" }, "<")
      .to(bob, { x: 0, rotate: 0, duration: .2, ease: "steps(2)" }).to(food, { rotate: 0, duration: .2 }, "<")
      // little hop, then a full spin with the food held up high
      .to(bob, { y: -26, duration: .18, ease: "power2.out" })
      .to(food, { y: -24, rotate: 360, duration: .6, ease: "power2.inOut" }, "<")
      .to(bob, { scaleX: -1, duration: .2, ease: "steps(2)" }, "<.08")
      .to(bob, { scaleX: 1, duration: .2, ease: "steps(2)" })
      .to(bob, { y: 0, duration: .2, ease: "bounce.out" })
      .to(food, { y: 0, rotate: 360, duration: .2 }, "<")
      .set(food, { rotate: 0 });
  }
  function stopDance(quick) {
    if (danceTl) { danceTl.kill(); danceTl = null; }
    gsap.to(herBob, { x: 0, y: 0, rotate: 0, scaleX: 1, duration: quick ? 0 : .3, onComplete: () => { gsap.set(herBob, { clearProps: "transform" }); her.classList.remove("dancing"); } });
    if (!quick) gsap.to(food, { opacity: 0, scale: 0, duration: .25 });
  }

  function showSpots(kind) {
    startDance(kind);
    const isP = kind === "pudding", list = CONFIG[kind], results = $("#results");
    results.innerHTML = `
      <p class="menu-title">${isP ? "OPTION A · PUDDING" : "OPTION B · AFTERNOON TEA"}</p>
      <h2>${isP ? "4 proper British puddings 🍮" : "afternoon tea, done properly 🫖"}</h2>
      <p class="lede">pick a favourite, or have one of each (it's ur birthday) 📍 all on the queen, obviously 👑</p>
      <div class="spots">${list.map((s, k) => `
        <div class="spot ${isP ? "" : "masoub"}">
          <span class="n">${k + 1}</span>
          <h3>${esc(s.name)}</h3>
          <p>${esc(s.note)}<br><b>${esc(s.area)}</b> · <a href="${mapUrl(s.q)}" target="_blank" rel="noopener">find one near you ↗</a></p>
        </div>`).join("")}</div>
      <div class="actions">
        <button class="btn primary" type="button" id="claimBtn">claim my voucher 🎟️</button>
        <button class="btn" type="button" id="backBtn">◀ back</button>
      </div>
      <p class="fine">The links open Google Maps for spots near you. Check opening hours before you go.</p>`;
    showPanel(results);
    say(herSay, isP ? "good choice 🍮" : "very posh 🫖", 2000);
    $("#claimBtn").addEventListener("click", () => showVoucher(isP ? "Pudding 🍮" : "Afternoon tea 🫖"));
    $("#backBtn").addEventListener("click", backToQuiz);
  }
  function showSweets() {
    startDance("sweet");
    const results = $("#results");
    results.innerHTML = `
      <p class="menu-title">OPTION C · SWEET TREATS</p>
      <h2>Sweet treats 🍓</h2>
      <p class="lede">pick one, or something else you're craving 📍</p>
      <div class="sereeh-grid">${CONFIG.sweets.map((s, k) => `<button class="opt ${k < 2 ? "top" : ""}" type="button" data-s="${k}">${esc(s)}</button>`).join("")}<button class="opt" type="button" data-s="any">something else 🍰</button></div>
      <div class="actions" style="margin-top:24px"><button class="btn" type="button" id="backBtn">◀ back</button></div>`;
    showPanel(results);
    say(herSay, "ooh 👀", 1800);
    $$("[data-s]", results).forEach(b => b.addEventListener("click", () => showVoucher("Sweet treats 🍓", b.dataset.s === "any" ? "" : CONFIG.sweets[+b.dataset.s])));
    $("#backBtn").addEventListener("click", backToQuiz);
  }

  // the voucher is good at any place she chooses; a pick from the list just gets noted on it
  function showVoucher(what, pick = "") {
    Sound.play("gift"); Sound.play("levelup"); Fx.bigConfetti();
    const results = $("#results");
    results.innerHTML = `
      <p class="menu-title">REWARD CLAIMED</p>
      <h2>your birthday voucher 🎟️</h2>
      <div class="ticket">
        <p class="where">this entitles my favourite sister to</p>
        <p class="what">${esc(what)}</p>
        <p class="where">at any place you choose 📍</p>
        ${pick ? `<p class="where">first pick: ${esc(pick)}</p>` : ""}
        <p class="terms">valid forever · non-transferable · +1 good girl point attached</p>
        <p class="sig">— the queen 👑</p>
      </div>
      <p class="redeem">📸 screenshot this & send it to <b>the queen 👑 (me)</b> for redemption</p>
      <div class="actions">
        <button class="btn" type="button" id="againBtn">pick again</button>
        <button class="btn primary" type="button" id="creditsBtn">roll the credits 🎬</button>
        <button class="btn" type="button" id="replayBtn">replay from the start ↺</button>
      </div>`;
    showPanel(results);
    say(herSay, "happy birthday!! 🎂", 3000);
    setTimeout(() => say(himSay, "best queen ever 🥹", 3000), 700);
    Sound.play("giggle");
    if (!RM) {
      gsap.to(himAct, { y: -40, duration: .22, yoyo: true, repeat: 3, ease: "power2.out" });
      gsap.to(herAct, { y: -30, duration: .22, yoyo: true, repeat: 3, ease: "power2.out", delay: .1 });
    }
    $("#againBtn").addEventListener("click", backToQuiz);
    $("#replayBtn").addEventListener("click", () => location.reload());
    $("#creditsBtn").addEventListener("click", rollCredits);
  }

  /* she rolls round every edge of the screen screaming AAAAA (first voucher only) */
  let rolled = false;
  function rollScream() {
    if (rolled) return;
    rolled = true;
    const bubble = document.createElement("div");
    bubble.className = "scream";
    bubble.textContent = "AAAAAAAA";
    if (RM) {   // no rolling for reduced motion, just the scream
      document.body.appendChild(bubble);
      gsap.set(bubble, { left: innerWidth / 2, top: innerHeight * .2, xPercent: -50 });
      Sound.play("scream", 1.6);
      setTimeout(() => bubble.remove(), 2200);
      return;
    }
    const W = innerWidth, H = innerHeight, s = Math.min(140, W * .28), m = 4;
    const ball = document.createElement("div");
    ball.className = "roller";
    ball.innerHTML = `<img src="assets/her.webp" alt="">`;
    gsap.set(ball, { width: s, height: s });
    document.body.append(ball, bubble);
    // clockwise from the bottom-left corner: along the bottom, up the right, across the top, down the left
    const L = m, R = W - s - m, Tp = m, Bt = H - s - m;
    const pts = [[L, Bt], [R, Bt], [R, Tp], [L, Tp], [L, Bt]];
    const speed = Math.max(900, (2 * (W + H)) / 5);   // the whole lap in about 5s or less
    const total = pts.slice(1).reduce((d, p, k) => d + Math.hypot(p[0] - pts[k][0], p[1] - pts[k][1]), 0);
    const dur = total / speed, st = { d: 0 };
    const posAt = d => {
      for (let k = 1; k < pts.length; k++) {
        const [x0, y0] = pts[k - 1], [x1, y1] = pts[k], seg = Math.hypot(x1 - x0, y1 - y0);
        if (d <= seg || k === pts.length - 1) { const f = Math.min(d / seg, 1); return [x0 + (x1 - x0) * f, y0 + (y1 - y0) * f]; }
        d -= seg;
      }
    };
    gsap.to(her, { opacity: 0, duration: .2 });
    Sound.play("scream", dur + .3);
    gsap.timeline({ onComplete: () => {
        gsap.to([ball, bubble], { opacity: 0, scale: .5, duration: .25, onComplete: () => { ball.remove(); bubble.remove(); } });
        gsap.to(her, { opacity: 1, duration: .25 });
        hopNow(herAct, -30);
        say(herSay, "ok i'm calm now 😌", 2400);
        setTimeout(() => say(himSay, "…what was that 😳", 2400), 800);
      } })
      .fromTo(ball, { scale: 0 }, { scale: 1, duration: .25, ease: "back.out(2)" })
      .to(st, { d: total, duration: dur, ease: "none", onUpdate() {
        const [x, y] = posAt(st.d);
        gsap.set(ball, { x, y, rotate: st.d / (Math.PI * s) * 360 });
        // the scream gets longer the further she rolls, and the bubble rides along inside the screen
        bubble.textContent = "A".repeat(8 + Math.floor(st.d / total * 22));
        const bw = bubble.offsetWidth, bh = bubble.offsetHeight;
        gsap.set(bubble, { x: Math.min(Math.max(x + s / 2 - bw / 2, 8), W - bw - 8), y: y > H / 2 ? y - bh - 10 : y + s + 10 });
      } });
  }

  /* ---------- end credits, opening on the high-score table ---------- */
  const ordinal = n => { const a = n % 100, b = n % 10; return n + (a >= 11 && a <= 13 ? "th" : b === 1 ? "st" : b === 2 ? "nd" : b === 3 ? "rd" : "th"); };
  function rollCredits() {
    const box = $("#credits"), roll = $(".roll", box), final = $("#score").textContent;
    document.body.classList.add("modal-open");
    roll.innerHTML = `
      <div class="hiscore">
        <p class="role">HIGH SCORES</p>
        <ol>
          <li class="new"><span>1ST</span><b>CEO</b><i>${final}</i></li>
          <li><span>2ND</span><b>QUEEN</b><i>${final.replace(/\d$/, d => Math.max(0, d - 1))}</i></li>
          <li><span>3RD</span><b>CAT</b><i>0000023</i></li>
        </ol>
        <p class="newrec">NEW RECORD!! (she let you win)</p>
      </div>
      <p class="role">a birthday production</p>
      <h3>Happy ${ordinal(CONFIG.age)}</h3>
      <div><p class="role">starring</p><p class="who">the birthday girl<small>as herself (CEO in training)</small></p></div>
      <div><p class="role">written & directed by</p><p class="who">the queen 👑<small>also executive producer, also the boss</small></p></div>
      <div><p class="role">special guest</p><p class="who">the cutie patootie cat 🎀</p></div>
      <div class="club"><img src="assets/ahli.webp" alt="Al-Ahli crest"><p class="role">official club partner</p><p class="who">Al-Ahli 💚<small>Ahli above all · champions of Asia</small></p></div>
      <div><p class="role">cameo</p><p class="who">Toney · Mendy · Demiral · Al-Buraikan<small>cartoon edition 💚</small></p></div>
      <div><p class="role">cake</p><p class="who">23, two tiers, pink icing<small>no cakes were harmed (except the one she took)</small></p></div>
      <div><p class="role">catering</p><p class="who">pudding, afternoon tea or sweet treats<small>pending your voucher 🎟️</small></p></div>
      <div><p class="role">in memory of</p><p class="who">every biscuit you stole from me<small>all forgiven (mostly) 🍪</small></p></div>
      <div><p class="role">the real reason this exists</p><p class="who">you<small>for every day you made lighter just by being in it</small></p></div>
      <p class="end">I'm so proud of you and I love you, sis &lt;3</p>
      <p class="role">GAME OVER? never. INSERT COIN TO CONTINUE</p>
      <button class="btn gold again" type="button" id="creditsReplay">watch it again ↺</button>`;
    $("#creditsReplay").addEventListener("click", () => location.reload());
    gsap.set(box, { visibility: "visible", opacity: 0 });
    gsap.to(box, { opacity: 1, duration: .5 });
    Sound.setMood("credits");
    const h = roll.getBoundingClientRect().height;
    gsap.fromTo(roll, { y: 0 }, { y: -(h + innerHeight * .55), duration: RM ? .01 : Math.max(16, h / 45), ease: "none", delay: .4 });
  }
  function closeCredits() {
    document.body.classList.remove("modal-open");
    gsap.to("#credits", { opacity: 0, duration: .4, onComplete: () => { gsap.killTweensOf("#credits .roll"); gsap.set("#credits", { visibility: "hidden" }); } });
    Sound.setMood("party");
  }
})();
