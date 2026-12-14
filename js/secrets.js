/* Cheat codes. Konami code (↑↑↓↓←→←→BA) = infinite matcha. */
(() => {
  const CODE = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  let at = 0, used = false;
  document.addEventListener("keydown", e => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    at = k === CODE[at] ? at + 1 : k === CODE[0] ? 1 : 0;
    if (at < CODE.length) return;
    at = 0;
    activate();
  }, true);
  function activate() {
    Sound.init(); Sound.play("oneup"); Sound.play("levelup");
    const t = $("#toast");
    t.innerHTML = `CHEAT ACTIVATED<small>INFINITE MATCHA 🍵</small>`;
    gsap.killTweensOf(t);
    gsap.fromTo(t, { left: Math.max(16, innerWidth / 2 - 140), top: innerHeight * .3, opacity: 0, scale: .5, y: 0 }, { opacity: 1, scale: 1, duration: .3, ease: "back.out(3)" });
    gsap.to(t, { opacity: 0, y: -20, duration: .4, delay: 2.2 });
    if (!used) { used = true; Hud.setScore(9999999); }
    if (RM) return;
    for (let k = 0; k < 40; k++) {
      const m = document.createElement("span");
      m.className = "cheat"; m.textContent = "🍵";
      document.body.appendChild(m);
      gsap.fromTo(m, { left: Math.random() * innerWidth, top: -40, rotate: 0 },
        { top: innerHeight + 40, rotate: gsap.utils.random(-180, 180), duration: gsap.utils.random(1.6, 3), delay: Math.random() * 1.4, ease: "power1.in", onComplete: () => m.remove() });
    }
  }
})();
