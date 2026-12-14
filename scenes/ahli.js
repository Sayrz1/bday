/* Level 8: Al-Ahli's future CEO. A little match on a tilted pitch, the player takes the shot, then the squad crowns him. */
(() => {
  const { her, him, herAct, herSay, himSay, say } = Cast;
  const stage = $("#stage");
  // the pitch is a real plane tilted away from us; JS both styles it and projects onto it with these numbers
  const PITCH = { persp: 600, tilt: 28 };

  const THRONE = `<svg id="throne" class="px-m" viewBox="0 0 200 270" aria-label="A golden throne with the Al-Ahli crest">
    <path d="M36 176 L36 60 Q36 22 70 14 L100 2 L130 14 Q164 22 164 60 L164 176 Z" fill="#E8B746" stroke="#2E1F1B" stroke-width="5" stroke-linejoin="round"/>
    <path d="M52 168 L52 64 Q52 36 78 30 L100 22 L122 30 Q148 36 148 64 L148 168 Z" fill="#008357" stroke="#2E1F1B" stroke-width="4"/>
    <path d="M60 160 L60 70 M140 160 L140 70" stroke="#00A36C" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round"/>
    <image href="assets/ahli.webp" x="75" y="22" width="50" height="57"/>
    <circle cx="36" cy="58" r="10" fill="#E8B746" stroke="#2E1F1B" stroke-width="4"/>
    <circle cx="164" cy="58" r="10" fill="#E8B746" stroke="#2E1F1B" stroke-width="4"/>
    <path d="M92 6 L100 -6 L108 6Z" fill="#E8B746" stroke="#2E1F1B" stroke-width="3" stroke-linejoin="round"/>
    <rect x="14" y="132" width="34" height="20" rx="10" fill="#E8B746" stroke="#2E1F1B" stroke-width="4"/>
    <rect x="152" y="132" width="34" height="20" rx="10" fill="#E8B746" stroke="#2E1F1B" stroke-width="4"/>
    <rect x="20" y="148" width="20" height="62" rx="6" fill="#D9A535" stroke="#2E1F1B" stroke-width="4"/>
    <rect x="160" y="148" width="20" height="62" rx="6" fill="#D9A535" stroke="#2E1F1B" stroke-width="4"/>
    <rect x="30" y="166" width="140" height="30" rx="12" fill="#0FA36B" stroke="#2E1F1B" stroke-width="4"/>
    <rect x="36" y="194" width="128" height="22" rx="6" fill="#E8B746" stroke="#2E1F1B" stroke-width="4"/>
    <path d="M48 216 L44 240 M152 216 L156 240" stroke="#2E1F1B" stroke-width="10" stroke-linecap="round"/>
    <rect x="2" y="236" width="196" height="30" rx="8" fill="#002A49" stroke="#2E1F1B" stroke-width="4"/>
    <text x="100" y="258" text-anchor="middle" font-family="Press Start 2P, monospace" font-size="16" letter-spacing="2" fill="#E8B746">CEO</text>
  </svg>`;
  const GOAL_SVG = `<svg viewBox="0 0 200 110" aria-hidden="true">
    <defs><pattern id="net" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M0 0 L10 10 M10 0 L0 10" stroke="rgba(255,255,255,.55)" stroke-width="1.2"/></pattern></defs>
    <path d="M16 106 L30 18 L170 18 L184 106 Z" fill="url(#net)"/>
    <path d="M8 108 L8 10 L192 10 L192 108" fill="none" stroke="#fff" stroke-width="8" stroke-linejoin="round"/>
    <path d="M8 108 L8 10 L192 10 L192 108" fill="none" stroke="#2E1F1B" stroke-width="2" stroke-linejoin="round" opacity=".35"/></svg>`;
  const BALL_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#fff" stroke="#2E1F1B" stroke-width="1.8"/><path d="M12 7 L16 10 L14.5 15 L9.5 15 L8 10Z" fill="#2E1F1B"/><path d="M12 7 V2 M16 10 L21 8.5 M14.5 15 L17.5 19.5 M9.5 15 L6.5 19.5 M8 10 L3 8.5" stroke="#2E1F1B" stroke-width="1.4"/></svg>`;

  function playerSVG({ num, name, skin, hair = "#1A1210", style = "short", beard = "full", gk = false, captain = false }) {
    const ink = "#2E1F1B", kit = gk ? "#E8B746" : "#008357", kitText = gk ? "#2E1F1B" : "#fff", hand = gk ? "#F4F4F4" : skin;
    const hairPaths = {
      short: `<path d="M26 38 Q28 12 50 13 Q73 12 74 38 Q67 25 50 26 Q33 25 26 38Z" fill="${hair}" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>`,
      buzz:  `<path d="M27 36 Q29 15 50 15 Q71 15 73 36 Q67 24 50 24 Q33 24 27 36Z" fill="${hair}" opacity=".88"/>`,
      bald:  `<ellipse cx="41" cy="24" rx="8" ry="4.5" fill="#fff" opacity=".35" transform="rotate(-24 41 24)"/>`,
      slick: `<path d="M24 40 Q20 5 52 6 Q82 8 76 40 Q73 21 56 19 Q39 17 24 40Z" fill="${hair}" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/><path d="M36 14 Q50 9 66 15 M38 19 Q52 14 68 21" stroke="#4A3A34" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    };
    const beardPath = beard === "none" ? "" :
      `<path d="M28 44 Q30 69 50 69 Q70 69 72 44 Q68 58 50 59 Q32 58 28 44Z" fill="${hair}" opacity="${beard === "light" ? .45 : .95}"/>` +
      (beard === "full" ? `<path d="M41 52 Q50 47 59 52" stroke="${hair}" stroke-width="4.5" fill="none" stroke-linecap="round"/>` : "");
    const arms = (y1, y2, yh, band) => `
      <path d="M27 70 L16 ${y1}" stroke="${skin}" stroke-width="12" stroke-linecap="round"/><path d="M73 70 L84 ${y1}" stroke="${skin}" stroke-width="12" stroke-linecap="round"/>
      <path d="M27 70 L22 ${y2}" stroke="${kit}" stroke-width="15" stroke-linecap="round"/><path d="M73 70 L78 ${y2}" stroke="${kit}" stroke-width="15" stroke-linecap="round"/>
      ${captain ? `<path d="M18 ${band} L27 ${band + 3}" stroke="#B5403E" stroke-width="7"/>` : ""}
      <circle cx="16" cy="${yh}" r="${gk ? 9.5 : 7.5}" fill="${hand}" stroke="${ink}" stroke-width="3"/><circle cx="84" cy="${yh}" r="${gk ? 9.5 : 7.5}" fill="${hand}" stroke="${ink}" stroke-width="3"/>`;
    const leg = (side, x) => `<g class="leg ${side}"><rect x="${x}" y="124" width="13" height="34" rx="6" fill="${skin}" stroke="${ink}" stroke-width="3"/><rect x="${x}" y="140" width="13" height="16" rx="4" fill="${kit}" stroke="${ink}" stroke-width="3"/><ellipse cx="${x + 6}" cy="161" rx="11" ry="6" fill="${ink}"/></g>`;
    return `<svg viewBox="0 0 100 170" aria-label="${name} #${num}">
      <g class="arms-up">${arms(20, 50, 17, 55)}</g><g class="arms-down">${arms(104, 86, 107, 80)}</g>
      ${leg("l", 33)}${leg("r", 54)}
      <rect x="28" y="108" width="44" height="22" rx="7" fill="${gk ? "#2E1F1B" : "#fff"}" stroke="${ink}" stroke-width="3.5"/>
      <rect x="24" y="62" width="52" height="52" rx="13" fill="${kit}" stroke="${ink}" stroke-width="3.5"/>
      <path d="M41 62 L50 73 L59 62" fill="none" stroke="${kitText}" stroke-width="4" stroke-linejoin="round"/>
      <text x="50" y="84" text-anchor="middle" font-family="Tajawal, sans-serif" font-weight="800" font-size="${name.length > 7 ? 6.2 : 8.5}" letter-spacing=".3" fill="${kitText}">${name}</text>
      <text x="50" y="106" text-anchor="middle" font-family="Tajawal, sans-serif" font-weight="800" font-size="20" fill="${kitText}">${num}</text>
      <circle cx="50" cy="40" r="24" fill="${skin}" stroke="${ink}" stroke-width="3.5"/>
      ${beardPath}${hairPaths[style] || hairPaths.short}
      <path d="M30 34 Q36 30 42 33 M58 33 Q64 30 70 34" stroke="${hair}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="42" cy="42" r="3.2" fill="${ink}"/><circle cx="58" cy="42" r="3.2" fill="${ink}"/>
      <path d="M43 54 Q50 61 57 54" fill="#8E2F36" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
  }

  // maps a spot on the pitch to the screen. u: 0 left → 1 right, v: 0 far goal line → 1 near edge. k is the depth scale
  function pitchProjector() {
    const el = $("#ahli .pitch"), w = el.offsetWidth, h = el.offsetHeight, rad = PITCH.tilt * Math.PI / 180;
    const sin = Math.sin(rad), cos = Math.cos(rad), cx = innerWidth / 2, bottom = innerHeight;
    return (u, v) => { const d = (1 - v) * h, k = PITCH.persp / (PITCH.persp + d * sin); return { x: cx + (u - .5) * w * k, y: bottom - d * cos * k, k }; };
  }
  // goal line, six-yard box, penalty box, spot and D, sized from the goal width g (in pitch units) at real-world ratios
  function drawPitchLines(g) {
    const el = $("#ahli .pitch"), w = el.offsetWidth, h = el.offsetHeight;
    const mu = g / 7.32, mv = g * w / (7.32 * h);
    const X = u => (u * 1000).toFixed(1), Y = v => (v * 1000).toFixed(1);
    const box = (half, depth) => `M${X(.5 - half)} 0 V${Y(depth)} H${X(.5 + half)} V0`;
    const dx = Math.sqrt(9.15 ** 2 - 5.5 ** 2);
    el.innerHTML = `<svg viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="rgba(255,255,255,.78)" stroke-width="3" vector-effect="non-scaling-stroke">
      <path d="M-200 2 H1200" vector-effect="non-scaling-stroke"/>
      <path d="${box(9.16 * mu, 5.5 * mv)}" vector-effect="non-scaling-stroke"/>
      <path d="${box(20.16 * mu, 16.5 * mv)}" vector-effect="non-scaling-stroke"/>
      <path d="M${X(.5 - dx * mu)} ${Y(16.5 * mv)} A${(9.15 * mu * 1000).toFixed(1)} ${(9.15 * mv * 1000).toFixed(1)} 0 0 0 ${X(.5 + dx * mu)} ${Y(16.5 * mv)}" vector-effect="non-scaling-stroke"/>
      </g><ellipse cx="500" cy="${Y(11 * mv)}" rx="${(.25 * mu * 1000).toFixed(1)}" ry="${(.25 * mv * 1000).toFixed(1)}" fill="rgba(255,255,255,.85)"/></svg>`;
  }
  // phones going off all over the stands
  function camFlashes(box, n = 18) {
    if (RM) return;
    const crowd = $(".crowd", box);
    for (let k = 0; k < n; k++) {
      const f = document.createElement("span");
      f.className = "camflash";
      f.style.left = gsap.utils.random(3, 97) + "%";
      f.style.top = crowd.offsetTop + gsap.utils.random(.05, .95) * crowd.offsetHeight + "px";
      box.appendChild(f);
      gsap.to(f, { opacity: 1, duration: .05, yoyo: true, repeat: 1, delay: gsap.utils.random(0, 1.4), onComplete: () => f.remove() });
    }
  }

  Game.scene("ahli", {
    name: "Al-Ahli CEO",
    mood: "stadium",
    bonus: 50000,
    html: `<div id="ahli">
      <div class="light l"></div><div class="light r"></div>
      <div class="crowd"></div><div class="stand"></div>
      <div class="pitch"></div>
      <div class="boards" aria-hidden="true"><span>AL-AHLI 💚 HAPPY 23RD 🎂 AHLI ABOVE ALL 💚 CEO IN TRAINING 👑 AL-AHLI 💚 HAPPY 23RD 🎂</span></div>
      <img class="crest-corner" src="assets/ahli.webp" alt="Al-Ahli crest">
      <div class="flagpole l"><i></i><img class="px-s" src="assets/flag-sa.webp" alt="A green flag"></div>
      <div class="flagpole r"><i></i><img class="px-s" src="assets/flag-sa.webp" alt="A green flag"></div>
      ${THRONE}
    </div>`,
    mount() { $("#ahli .pitch").style.transform = `perspective(${PITCH.persp}px) rotateX(${PITCH.tilt}deg)`; },
    reset() { gsap.set("#ahli", { visibility: "hidden", opacity: 1, clearProps: "filter" }); stage.classList.remove("ahli-mode"); },
    play(ctx) {
      const t = gsap.timeline(), ahli = $("#ahli"), throne = $("#throne");
      const players = CONFIG.squad.map(pl => { const d = document.createElement("div"); d.className = "player"; d.innerHTML = playerSVG(pl); stage.appendChild(d); return d; });
      const [toney, mendy, demiral, buraikan] = players;   // order matters: shooter, keeper, two passers
      gsap.set(him, { transformOrigin: "50% 50%" });
      // geometry, measured now so the whole scene is one seekable timeline
      const hr = him.getBoundingClientRect(), pw = players[0].getBoundingClientRect().width || 80;
      const hcx = hr.left + hr.width / 2, hcy = hr.top + hr.height / 2;
      const liftCx = innerWidth * (innerWidth < 600 ? .55 : .6);
      const liftCy = innerHeight - pw * 1.7 * .92 - hr.width * .42;
      const spread = Math.min(hr.height * .85, innerWidth * .62);
      const slots = [-.42, -.14, .14, .42].map(k => liftCx + k * spread - pw / 2);
      gsap.set(throne, { xPercent: -50, x: 0 });
      gsap.set(ahli, { visibility: "visible", opacity: 1 });
      const tr = throne.getBoundingClientRect();
      const s = Math.min(1, (tr.height * .54) / hr.height);
      const seatCx = tr.left + tr.width / 2, seatCy = tr.top + tr.height * .8 - (hr.height * s) / 2;
      gsap.set(ahli, { visibility: "hidden" });

      const W = innerWidth, H = innerHeight, P = pitchProjector(), pitchW = $("#ahli .pitch").offsetWidth;
      // goal width in pitch units (cartoon scale, so it stays readable next to the big players)
      const g = gsap.utils.clamp(.1, .3, pw * 2.1 / pitchW);
      drawPitchLines(g);
      const g0 = P(.5, 0), goalW = g * pitchW * g0.k * 200 / 184;
      const goal = document.createElement("div"); goal.className = "goal"; goal.innerHTML = GOAL_SVG; stage.appendChild(goal);
      gsap.set(goal, { xPercent: -50, x: 0, width: goalW, bottom: H - g0.y - goalW * .55 * 2 / 110 });
      const boards = $("#ahli .boards"), bh = Math.max(14, 24 * g0.k);
      Object.assign(boards.style, { top: g0.y - bh - 3 + "px", height: bh + "px", fontSize: bh * .52 + "px" });
      const ball = document.createElement("div"); ball.className = "ball"; ball.innerHTML = BALL_SVG; stage.appendChild(ball);
      const ballShadow = document.createElement("div"); ballShadow.className = "ball-shadow"; stage.appendChild(ballShadow);
      const reticle = document.createElement("div"); reticle.className = "reticle"; stage.appendChild(reticle);
      const place = (u, v) => { const p = P(u, v); return { left: p.x - pw / 2, bottom: H - p.y, scale: p.k, zIndex: 15 + Math.round(v * 10) }; };
      const putBall = (u, v, ht) => {
        const p = P(u, v);
        gsap.set(ball, { left: p.x - 11, top: p.y - 11 - (11 + ht) * p.k, scale: p.k, zIndex: 16 + Math.round(v * 10) });
        gsap.set(ballShadow, { left: p.x, top: p.y, scale: p.k * (1 - Math.min(ht, 220) / 380), opacity: 1 - Math.min(ht, 220) / 300 });
      };
      const extras = [goal, ball, ballShadow, reticle];

      ctx.onLeave(() => {
        stage.classList.remove("ahli-mode");
        gsap.delayedCall(.45, () => gsap.set("#words", { clearProps: "transform" }));
        gsap.killTweensOf([him, ...players, ...extras]);
        gsap.to(ahli, { opacity: 0, duration: .4, onComplete: () => { gsap.set(ahli, { visibility: "hidden", opacity: 1, clearProps: "filter" }); gsap.set($$(".light", ahli), { opacity: 1 }); } });
        gsap.to(players, { opacity: 0, y: 40, duration: .35, onComplete: () => players.forEach(pl => pl.remove()) });
        extras.forEach(el => el.remove());
        gsap.to(him, { x: 0, y: 0, rotate: 0, scale: 1, duration: .6, ease: "power2.inOut" });
        gsap.to(her, { scale: 1, duration: .6, ease: "power2.inOut" });
        gsap.set(throne, { opacity: 1 });
        gsap.set([him, throne], { clearProps: "filter" });
      });

      // lights out… then the floodlights clunk on one side at a time, and the crowd goes up
      const lights = $$(".light", ahli);
      t.set(ahli, { visibility: "visible", filter: "brightness(.12)" })
       .set(lights, { opacity: 0 })
       .fromTo(ahli, { opacity: 0 }, { opacity: 1, duration: T(.35) })
       .call(() => stage.classList.add("ahli-mode"), null, "<");
      lights.forEach((l, k) => {
        t.call(() => Sound.play("clunk"), null, k ? ">.35" : ">.5")
         .to(l, RM ? { opacity: 1, duration: .01 } : { keyframes: [{ opacity: 1, duration: .05 }, { opacity: .15, duration: .07 }, { opacity: 1, duration: .05 }], ease: "none" }, "<")
         .to(ahli, { filter: `brightness(${k ? 1 : .55})`, duration: .12 }, "<");
      });
      t.call(() => Sound.play("whistle"), null, ">.15").set(ahli, { clearProps: "filter" });
      Screen.popWords(t, Screen.setWords([{ t: "future CEO of", cls: "sm" }, { t: "AL-AHLI 💚", cls: "ahli-name" }]), ">-.2");
      t.from("#ahli .flagpole", { opacity: 0, y: 30, duration: .5, stagger: .1 }, "<.2")
       .call(() => { Sound.play("cheer"); say(herSay, "that's my Ahlawi 💚", 2000); }, null, "<");
      gsap.set(throne, { opacity: 0 });   // the throne waits until after the goal

      // formation, as (across, depth): keeper on his line, Toney lurking in the box, Al-Buraikan wide, Demiral deep
      const POS = [[.38, .6], [.5, .06], [.37, .92], [.74, .68]];
      gsap.set(players, { transformOrigin: "50% 100%" });
      gsap.set([ball, ballShadow, reticle], { opacity: 0 });
      // the two of them step back to the touchlines to watch, like proper fans
      const S = .62;
      gsap.set(her, { transformOrigin: "0% 100%" });
      t.to(her, { scale: S, duration: T(.6), ease: "power2.inOut" }, ">.1")
       .to(him, { scale: S, x: hr.width * (1 - S) / 2 + 6, y: hr.height * (1 - S) / 2, duration: T(.6), ease: "power2.inOut" }, "<")
       .from(goal, { y: -20, opacity: 0, duration: .5, ease: "power2.out" }, "<.2");
      players.forEach((pl, k) => {
        const [u, v] = POS[k];
        t.call(() => pl.classList.add("run"), null, k === 0 ? "<.1" : "<.12")
         .fromTo(pl, place(k % 2 ? 1.15 : -.15, v), { ...place(u, v), duration: T(1.1), ease: "power2.out", onComplete: () => pl.classList.remove("run") }, "<");
      });
      let at = { u: POS[2][0] + .04, v: POS[2][1] - .02, h: 0 };   // the ball starts at Demiral's feet
      t.call(() => putBall(at.u, at.v, 0), null, ">")
       .to([ball, ballShadow], { opacity: 1, duration: .2 }, "<")
       .call(() => { say(herSay, "kickoff!! ⚽", 1400); Sound.play("whistle"); }, null, "<");
      const kick = (tl, pl, to, peak, dur, pos = ">.15") => {
        const from = { ...at }, o = { p: 0 };
        tl.to(pl, { rotate: -14, duration: .1, yoyo: true, repeat: 1 }, pos)
          .call(() => Sound.play("kick"), null, "<.1")
          .fromTo(o, { p: 0 }, { p: 1, duration: T(dur), ease: "none", onUpdate: () => {
            const p = o.p; putBall(from.u + (to.u - from.u) * p, from.v + (to.v - from.v) * p, from.h + ((to.h || 0) - from.h) * p + 4 * peak * p * (1 - p));
          } }, "<.1")
          .to(ball, { rotate: "+=" + Math.round(dur * 900), duration: T(dur), ease: "power1.out" }, "<");
        at = { u: to.u, v: to.v, h: to.h || 0 };
      };
      const runTo = (pl, u, v, dur, pos) => t.call(() => pl.classList.add("run"), null, pos)
        .to(pl, { ...place(u, v), duration: T(dur), ease: "power1.inOut", onComplete: () => pl.classList.remove("run") }, "<");
      // Demiral sprays a long switch out to Al-Buraikan, who comes to meet it…
      kick(t, demiral, { u: .67, v: .6 }, 190, 1.05, ">.25");
      runTo(buraikan, .66, .62, .9, "<.1");
      // …and whips in a cross while Toney peels off his marker into space
      runTo(toney, .43, .4, .9, "<.2");
      kick(t, buraikan, { u: .45, v: .39 }, 110, .8, ">.05");
      t.call(() => say(himSay, "ooh 👀", 900), null, "<");
      kick(t, toney, { u: .455, v: .33 }, 6, .25, ">.02");

      // the player aims: a crosshair sweeps between the posts until they tap
      const aim = { u: .5 }, postL = .5 - g * .4, postR = .5 + g * .4, barH = g * pitchW * .55 * .62;
      const putReticle = () => { const p = P(aim.u, -.004); gsap.set(reticle, { left: p.x, top: p.y - barH * p.k }); };
      t.call(() => {
        aim.u = RM ? .5 - g * .3 : postL; putReticle();
        gsap.to(reticle, { opacity: 1, duration: .2 });
        if (!RM) gsap.fromTo(aim, { u: postL }, { u: postR, duration: .85, ease: "sine.inOut", yoyo: true, repeat: -1, onUpdate: putReticle });
        say(herSay, "SHOOT!! 🎯", 1800);
        ctx.waitFor(shoot, "TAP TO SHOOT", "shot");
      }, null, ">.1");

      function shoot() {
        gsap.killTweensOf(aim);
        const b = gsap.timeline(), dir = aim.u < .5 ? 1 : -1;   // the keeper was told it's your birthday: always the wrong way
        const corner = { u: aim.u, v: -.004, h: barH };
        b.to(reticle, { scale: 1.6, opacity: 0, duration: .25 });
        kick(b, toney, corner, 24, .42, "<");
        b.to(mendy, { left: "+=" + pw * .5 * g0.k * dir, rotate: 74 * dir, y: -12 * g0.k, duration: T(.38), ease: "power2.out" }, "<.04")
         .to(goal, { scaleY: .95, skewX: -3, duration: .08, yoyo: true, repeat: 3, transformOrigin: "50% 100%" }, ">-.02")
         .call(() => {
           Sound.play("cheer"); Sound.play("whistle"); Fx.hitstop(140); Fx.flash(.35);
           Fx.chant("GOAL!", W * .5, H * .42);
           camFlashes(ahli);
           say(herSay, "GOOOAL ⚽🔥", 1600); say(himSay, "TONEY!! 🙌", 1600);
         }, null, "<");
        kick(b, toney, { u: corner.u + .01 * dir, v: -.02, h: 0 }, 0, .3, "<");   // the net catches it and it drops
        if (!RM) b.to(toney, { y: -36 * P(.5, .25).k, duration: .18, yoyo: true, repeat: 3, ease: "power2.out" }, "<")
                  .to([demiral, buraikan], { y: -20, duration: .18, yoyo: true, repeat: 3, ease: "power2.out" }, "<.05");
        b.to(mendy, { rotate: 0, y: 0, duration: .3 }, ">-.2")
         .to([ball, ballShadow], { opacity: 0, duration: .3 }, "<")
         .to(goal, { opacity: 0, duration: .4 }, ">.2")
         .fromTo(throne, { y: 60, opacity: 0, scale: .85 }, { y: 0, opacity: 1, scale: 1, duration: T(.7), ease: RM ? "none" : "back.out(1.6)", immediateRender: false }, "<.2");

        // ---- then they all run over to the birthday boy ----
        b.call(() => say(himSay, "wait— what's happening 😳", 1000), null, "<")
         .call(() => players.forEach(pl => pl.classList.add("carry")), null, "<.4");
        players.forEach((pl, k) => {
          b.to(pl, { left: slots[k], bottom: 0, scale: 1, zIndex: 15, duration: T(.6), ease: "power2.inOut" }, "<");
          if (!RM) b.to(pl, { y: -8, duration: .1, yoyo: true, repeat: 5, ease: "sine.inOut" }, "<");
        });
        // hoist him up, lying across their hands
        b.to(him, { x: liftCx - hcx, y: liftCy - hcy, rotate: -82, scale: 1, duration: T(.7), ease: "back.out(1.4)" }, ">.15")
         .call(() => Sound.play("whoosh"), null, "<")
         .to(himSay, { scale: 0, duration: .15 }, "<");
        for (let k = 0; k < 3; k++) {
          b.to(him, { y: liftCy - hcy - 60, duration: .2, ease: "power2.out" })
           .to(players, { y: -14, duration: .2, ease: "power2.out" }, "<")
           .call(() => { Fx.chant("CEO!", liftCx + (k - 1) * 90, liftCy - 160); Sound.play("hop"); }, null, "<")
           .to(him, { y: liftCy - hcy, duration: .2, ease: "power2.in" })
           .to(players, { y: 0, duration: .2, ease: "power2.in" }, "<");
        }
        // the big throw… and the landing on the throne
        b.to(players, { y: -24, duration: .16, ease: "power3.out" })
         .to(him, { y: -innerHeight - hr.height, rotate: -82 - 540, duration: T(.75), ease: "power2.in" }, "<")
         .call(() => { Sound.play("whoosh"); Sound.play("cheer"); }, null, "<")
         .to(players, { y: 0, duration: .3 }, ">-.4")
         .set(him, { x: seatCx - hcx, scale: s, rotate: -20 }, ">")
         .to(him, { y: seatCy - hcy, rotate: 0, duration: T(.8), ease: "bounce.out" }, ">.15")
         .call(() => {
           Sound.play("stamp"); Sound.play("clink"); Sound.play("levelup"); Fx.shake(10); Fx.hitstop(120);
           Fx.clubBurst(.45);
           say(himSay, "YAAAAAAY 🤩", 2600);
           Cast.starEyes("him", 2600);
         }, null, ">-.55");
        players.forEach((pl, k) => { if (!RM) b.to(pl, { y: -30, duration: .2, yoyo: true, repeat: 3, ease: "power2.out" }, k === 0 ? ">" : "<.05"); });
        // step aside so the CEO plate is on show
        b.set(players, { zIndex: 13 }, ">");
        const side = Math.max(tr.width * .62, pw * 1.6);
        players.forEach((pl, k) => {
          const x = k < 2 ? seatCx - side - pw * (k === 0 ? 1.05 : 0) : seatCx + side - pw + pw * (k === 3 ? 1.05 : 0);
          b.to(pl, { left: Math.min(Math.max(x, 4), innerWidth - pw - 4), duration: T(.6), ease: "power2.inOut" }, k === 0 ? ">" : "<");
        });
        b.call(() => { say(herSay, "congrats, boss 👑", 2600); Cast.hopNow(herAct, -30); }, null, "<")
         .call(() => { Fx.chant("AHLI ABOVE ALL 💚", innerWidth / 2, innerHeight * .2); Sound.play("cheer"); }, null, ">.5")
         // and the new CEO's first result: a full-time jumbotron, Al-Ahli 10 Sundowns 0, counted goal by goal
         .to($$(".w", Screen.words), { opacity: 0, y: -24, duration: .3, stagger: .03 }, ">.9");
        const jb = document.createElement("div");
        jb.className = "jumbo";
        jb.innerHTML = `<p class="ft">FULL TIME</p>
          <div class="jb-row">
            <div class="team"><img src="assets/ahli.webp" alt=""><span>AL-AHLI</span></div>
            <div class="jb-score" aria-label="Al-Ahli 10, Sundowns 0"><b class="home">0</b><i>-</i><b>0</b></div>
            <div class="team"><span class="sun" aria-hidden="true">☀️</span><span>SUNDOWNS</span></div>
          </div>
          <p class="jb-cap">now they'll win every match from now on :3<br>especially against Sundowns</p>`;
        stage.appendChild(jb); extras.push(jb);
        gsap.set(jb, { opacity: 0 });
        const home = $(".home", jb), back = [ahli, throne, him, ...players];
        b.to(back, { filter: "brightness(.4)", duration: .5 }, "<.1")
         .fromTo(jb, { opacity: 0, y: D(-160), scale: RM ? 1 : .6 }, { opacity: 1, y: 0, scale: 1, duration: T(.6), ease: "back.out(1.8)" }, "<")
         .call(() => { Sound.play("whistle"); Sound.play("stamp"); }, null, ">-.2");
        for (let g = 1; g <= 10; g++) {
          b.call(() => {
            home.textContent = g;
            Sound.play(g === 10 ? "levelup" : "coin");
            if (g < 10) Fx.chant("GOAL!", innerWidth * gsap.utils.random(.2, .8), innerHeight * gsap.utils.random(.55, .8), "score-pop");
          }, null, g === 1 ? ">.4" : `>${Math.max(.12, .42 - g * .035)}`);
          if (!RM) b.fromTo(home, { scale: 1.7 }, { scale: 1, duration: .25, ease: "back.out(3)" }, "<");
        }
        b.call(() => { Sound.play("cheer"); Fx.shake(12); Fx.hitstop(140); Fx.clubBurst(.3); Fx.flash(.4); }, null, ">.05")
         .from($(".jb-cap", jb), { opacity: 0, y: 14, duration: .5, ease: "back.out(2)" }, ">.3")
         // then the board lifts up out of the way so he can be seen celebrating on the throne
         .to(jb, { scale: innerWidth < 600 ? .62 : .5, y: D(-6), transformOrigin: "50% 0%", duration: T(.6), ease: "power3.inOut" }, ">1.6")
         .to(back, { filter: "brightness(1)", duration: .5 }, "<")
         .call(() => say(himSay, "10-0?? 😭🔥", 2400), null, ">-.1")
         .call(() => say(herSay, "sundowns who? 💅", 2400), null, ">1");
        return b;
      }
      return t;
    },
  });
})();
