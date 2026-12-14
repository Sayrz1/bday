/* Level 10: paparazzi. Clones of her with cameras, screenshots that develop, and the cat's verdict. */
(() => {
  const { her, him, herSay, himSay, say } = Cast;
  const stage = $("#stage");
  const CAM = `<svg class="cam" viewBox="0 0 60 44" aria-hidden="true"><rect x="2" y="9" width="56" height="33" rx="7" fill="#2E1F1B"/><rect x="16" y="3" width="18" height="9" rx="3" fill="#2E1F1B"/><circle cx="30" cy="25" r="11" fill="#8FD3E8" stroke="#F6EFE6" stroke-width="4"/><circle cx="26" cy="21" r="3" fill="#fff"/><rect x="46" y="13" width="7" height="5" rx="1.5" fill="#E8B746"/></svg>`;
  const BURST = `<svg class="burst" viewBox="0 0 60 60" aria-hidden="true"><path d="M30 0 L35 22 L60 30 L35 38 L30 60 L25 38 L0 30 L25 22Z" fill="#FFF6C7"/><circle cx="30" cy="30" r="9" fill="#fff"/></svg>`;

  Game.scene("paparazzi", {
    name: "paparazzi & the cat",
    mood: "cute",
    html: `<div id="catpop" data-own-tap>
      <div class="say">cutie patootie 🎀</div>
      <div class="pic"><img src="assets/cat.webp" alt="The cat says cutie patootie"></div>
    </div>`,
    reset() { gsap.killTweensOf("#catpop"); gsap.set("#catpop", { visibility: "hidden", y: 0, clearProps: "width,bottom" }); },
    play(ctx) {
      const t = gsap.timeline(), W = innerWidth, H = innerHeight, catpop = $("#catpop"), sm = W < 600;
      // clones around the edges, all facing him: [x, height up, facing]
      const spots = sm ? [[.02, 0, 1], [.24, -.24, 1], [.56, -.24, -1], [.8, 0, -1]]
                       : [[.01, 0, 1], [.15, -.3, 1], [.3, 0, 1], [.62, 0, -1], [.76, -.3, -1], [.88, 0, -1]];
      const temp = [];
      const clones = spots.map(([fx, up, face]) => {
        const c = document.createElement("div");
        c.className = "clone";
        c.innerHTML = `<img src="assets/her.webp" alt="">${CAM}${BURST}`;
        stage.appendChild(c); temp.push(c);
        gsap.set(c, { left: fx * W, y: up * H * .55, scaleX: face * (up ? .8 : 1), scaleY: up ? .8 : 1, opacity: 0 });
        return c;
      });
      ctx.onLeave(() => {
        gsap.to(catpop, { y: innerHeight, duration: .4, ease: "power2.in", onComplete: () => this.reset() });
        gsap.killTweensOf([him, ...temp]);
        gsap.to(temp, { opacity: 0, duration: .3, onComplete: () => temp.forEach(c => c.remove()) });
        gsap.to(him, { x: 0, y: 0, rotate: 0, scale: 1, duration: .5, ease: "power2.inOut" });
        gsap.to(her, { opacity: 1, duration: .4 });
      });
      // him: centre stage (finish any slide-back from the previous scene before measuring)
      gsap.killTweensOf(him);
      gsap.set(him, { x: 0, y: 0, rotate: 0, scale: 1 });
      const hr = him.getBoundingClientRect(), toCx = W / 2 - (hr.left + hr.width / 2);
      gsap.set(him, { transformOrigin: "50% 100%" });

      Screen.popWords(t, Screen.setWords([{ t: "📸 paparazzi alert", cls: "sm" }, { t: "the birthday girl has arrived", cls: "tiny" }]), ">");
      t.to(her, { opacity: 0, duration: .3 }, "<")
       .to(him, { x: toCx, scale: 1.08, duration: T(.7), ease: "power2.inOut" }, "<")
       .to(clones, { opacity: 1, duration: .3, stagger: .08 }, "<.2")
       .from(clones, { y: "+=40", duration: .45, stagger: .08, ease: "back.out(2)" }, "<")
       .call(() => { say(himSay, "no pics pls 😎", 1300); Sound.play("hmm"); }, null, ">");

      // the shoot: never more than ~2.5 flashes a second; he changes pose as they go
      const poses = [{ rotate: -7 }, { rotate: 6 }, { rotate: 0, y: -26 }, { rotate: -4, y: 0 }, { rotate: 5, y: -12 }, { rotate: 0, y: 0 }];
      for (let k = 0; k < 10; k++) {
        const c = clones[(k * 3 + 1) % clones.length];
        t.call(() => {
          Sound.play("shutter"); Fx.flash();
          gsap.fromTo($(".burst", c), { opacity: 1, scale: .4, rotate: 0 }, { opacity: 0, scale: 1.6, rotate: 45, duration: .35, ease: "steps(4)" });
        }, null, k === 0 ? ">.3" : ">.4");
        t.to(c, { y: "-=8", duration: .08, yoyo: true, repeat: 1 }, "<");
        if (k % 2 === 1) t.to(him, { ...poses[(k >> 1) % poses.length], duration: T(.22), ease: "back.out(2)" }, "<");
        if (k === 4) t.call(() => say(himSay, "ok… one more 🤭", 1300), null, "<");
        if (k === 8) t.call(() => say(himSay, "get my good side 😌", 1300), null, "<");
      }
      t.to(him, { rotate: 0, y: 0, duration: .3 }, ">");

      // the screenshots develop, kept clear of the centre column where he stands
      const caps = ["CEO energy 👑", "birthday girl 🎂", "23 & thriving ✨"];
      const pos = sm ? [[.02, .22, -8], [.66, .2, 6], [.04, .48, 5]] : [[.13, .24, -8], [.67, .21, 6], [.27, .45, 4]];
      const pols = caps.map((cap, k) => {
        const pol = document.createElement("div");
        pol.className = "polaroid";
        pol.innerHTML = `<div class="ph"><img src="assets/him.webp" alt=""></div><p>${cap}</p>`;
        stage.appendChild(pol); temp.push(pol);
        gsap.set(pol, { left: pos[k][0] * W, top: pos[k][1] * H, rotate: pos[k][2], opacity: 0 });
        t.fromTo(pol, { opacity: 0, scale: .4, y: 80, rotate: 0 }, { opacity: 1, scale: 1, y: 0, rotate: pos[k][2], duration: T(.5), ease: "back.out(1.8)" }, k === 0 ? ">.2" : ">-.25")
         .call(() => Sound.play("select"), null, "<");
        return pol;
      });
      t.call(() => { say(himSay, "frame these 🖼️", 2000); Sound.play("chime"); }, null, ">.1");

      // the paparazzi pack up, the photos get pinned in a row up top, and the cat drops in to judge them
      const pw = pols[0].offsetWidth, ps = sm ? .85 : .8, rowTop = H * (sm ? .1 : .11);
      t.to(clones, { opacity: 0, y: "+=60", duration: .4, stagger: .05, ease: "power2.in" }, ">1.4")
       .to($$(".w", Screen.words), { opacity: 0, y: -16, duration: .3 }, "<")
       .to(him, { x: 0, y: 0, rotate: 0, scale: 1, duration: T(.6), ease: "power2.inOut" }, "<.1")
       .to(her, { opacity: 1, duration: .4 }, "<");
      pols.forEach((p, k) => t.to(p, { left: W / 2 + (k - 1) * pw * ps * .95 - pw / 2, top: rowTop, rotate: [-6, 2, 7][k], scale: ps, transformOrigin: "50% 0%", duration: T(.6), ease: "power3.inOut" }, k ? "<.06" : "<"));
      const pnote = document.createElement("p");
      pnote.className = "photo-note";
      pnote.textContent = "I wanted to put real photos, but I know you don't like it when I share your pics with other people, so cartoon you it is 🫣";
      stage.appendChild(pnote); temp.push(pnote);
      gsap.set(pnote, { top: rowTop + pols[0].offsetHeight * ps + (sm ? 14 : 18), opacity: 0 });
      t.to(pnote, { opacity: 1, duration: .5, ease: "power2.out" }, ">.1");
      t.set(catpop, { visibility: "visible", width: sm ? "50vw" : "230px", bottom: sm ? "34svh" : "5svh" })
       .set($(".say", catpop), { scale: 0, x: 0, xPercent: -50 })
       .fromTo(catpop, { y: -H, rotate: -12 }, { y: 0, rotate: 0, duration: T(.9), ease: "bounce.out" }, ">")
       .call(() => Sound.play("whoosh"), null, "<")
       .call(() => { Sound.play("stamp"); Fx.shake(6); }, null, RM ? ">" : "<.4")
       .to($(".say", catpop), { scale: 1, duration: .5, ease: "back.out(3)", transformOrigin: "50% 100%" }, ">.5")
       .call(() => { Sound.play("meow"); Fx.burst(catpop, 50, 120); }, null, "<");
      if (!RM) t.to($(".pic", catpop), { scaleY: .9, scaleX: 1.08, duration: .16, yoyo: true, repeat: 5, transformOrigin: "50% 100%", ease: "steps(2)" }, "<.2");
      t.call(() => { say(herSay, "she's right tho 🤭", 2200); Sound.play("giggle"); }, null, ">")
       .call(() => say(himSay, "🫣", 2000), null, ">.6");
      return t;
    },
  });
})();
