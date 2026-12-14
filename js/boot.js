/* Power on: paint the night sky, type out the BIOS, show the title screen, wait for a coin. */
(() => {
  const boot = $("#boot"), bios = $("#bios"), title = $("#title"), resume = $("#resume");

  /* ---------- the sky: pixel stars and a blocky Madinah skyline ---------- */
  function paintSky() {
    const shadows = (n, colours) => Array.from({ length: n }, () =>
      `${Math.round(Math.random() * innerWidth)}px ${Math.round(Math.random() * innerHeight * .78)}px 0 ${colours[Math.floor(Math.random() * colours.length)]}`).join(",");
    $("#sky .stars").style.boxShadow = shadows(70, ["#F7F1FF", "#FFC93C", "#7FE3FF"]);
    $("#sky .stars.far").style.boxShadow = shadows(110, ["#C9BCEB", "#8E7FC0"]);
    // domes, minarets and low houses with lit windows, drawn on a 4px grid so it reads as pixel art
    // fixed 3px per unit, so the windows stay small pixels on every screen width
    const H = 64, W = Math.ceil(innerWidth / 3), cx = Math.round(W / 2), parts = [], win = [];
    const rect = (x, y, w, h, c) => parts.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`);
    const minaret = (x, h) => { rect(x, H - h, 6, h, "#1B1240"); rect(x - 2, H - h + 10, 10, 3, "#261A55"); rect(x + 2, H - h - 6, 2, 6, "#1B1240"); rect(x + 2, H - h - 9, 2, 3, "#FFC93C"); };
    const dome = (c, r, base) => { for (let k = 0; k < r; k += 3) { const w = Math.round(Math.sqrt(r * r - k * k)) * 2; rect(c - w / 2, base - k - 3, w, 3, "#21164A"); } rect(c - 1, base - r - 6, 2, 5, "#FFC93C"); };
    for (let x = 0; x < W; x += 18) { const h = 8 + ((x * 7) % 14); rect(x, H - h, 18, h, "#160E35"); if ((x / 18) % 3 === 1) win.push([x + 7, H - h + 4]); }
    rect(cx - 40, H - 22, 80, 22, "#1B1240");
    dome(cx, 16, H - 22); dome(cx - 26, 8, H - 22); dome(cx + 26, 8, H - 22);
    minaret(cx - 52, 46); minaret(cx + 46, 46);
    [-.36, -.22, .24, .38].forEach((f, k) => minaret(Math.round(cx + f * W), 24 + k % 2 * 8));
    for (let x = cx - 32; x < cx + 34; x += 9) win.push([x, H - 13]);
    win.forEach(([x, y]) => parts.push(`<rect class="win" x="${x}" y="${y}" width="2" height="2" fill="#FFC93C"/>`));
    $("#sky .skyline").innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax meet" shape-rendering="crispEdges">${parts.join("")}</svg>`;
  }
  paintSky();
  addEventListener("resize", () => { clearTimeout(paintSky.t); paintSky.t = setTimeout(paintSky, 200); });

  /* ---------- BIOS ---------- */
  const LINES = [
    ["BIRTHDAY GIRL OS v23.0", ""],
    ["(c) the queen 👑, all rights reserved", ""],
    ["", ""],
    ["checking cuteness ........ ", "OK", "ok"],
    ["loading sister.dll ....... ", "OK", "ok"],
    ["mounting AL-AHLI drive ... ", "💚 OK", "ok"],
    ["scanning for haters ...... ", "0 FOUND", "ok"],
    ["good girl points ......... ", "PENDING", "ok"],
    ["", ""],
    ["WARNING: birthday detected", "", "warn"],
  ];
  const wait = ms => new Promise(r => setTimeout(r, RM ? 0 : ms));
  let skipped = false;
  async function typeBios() {
    for (const [txt, res, cls] of LINES) {
      if (skipped) break;
      const row = document.createElement("div");
      if (cls === "warn") row.className = "warn";
      bios.appendChild(row);
      for (const ch of txt) { if (skipped) break; row.textContent += ch; if (!RM) await wait(14); }
      if (res) { await wait(220); const s = document.createElement("span"); s.className = cls; s.textContent = res; row.appendChild(s); }
      await wait(120);
    }
    await wait(skipped ? 0 : 600);
    showTitle();
  }
  // a tap during the BIOS skips straight to the title
  boot.addEventListener("pointerdown", () => { if (title.hidden && resume.hidden) skipped = true; });

  /* ---------- title screen ---------- */
  let titled = false;
  function showTitle() {
    if (titled) return;
    titled = true;
    gsap.to(bios, { opacity: 0, duration: .25, onComplete: () => bios.remove() });
    boot.classList.add("title-on");
    title.hidden = false;
    const t = gsap.timeline();
    if (RM) return;
    t.from(".logo span", { yPercent: -160, opacity: 0, duration: .7, stagger: .15, ease: "bounce.out" })
     .from(".hello, .hb, .greet", { opacity: 0, y: 12, duration: .35, stagger: .1, ease: "steps(4)" }, "<.3")
     .from("#cat", { scale: 0, rotate: -30, duration: .5, ease: "back.out(3)" }, "<.1")
     .from("#coin, #credit, .legal", { opacity: 0, duration: .3, stagger: .08 }, "<.2");
    gsap.to(".logo span:first-child", { y: -6, duration: .6, ease: "steps(2)", yoyo: true, repeat: -1 });
  }

  $("#cat").addEventListener("click", e => {
    Sound.init(); Sound.play("meow");
    Fx.burst(e.currentTarget, 24, 90, ["#FF77A8", "#FFC93C", "#F7F1FF"]);
    if (!RM) gsap.fromTo("#cat", { scaleY: .85, scaleX: 1.12 }, { scaleY: 1, scaleX: 1, duration: .4, ease: "elastic.out(1,.35)" });
  });

  /* ---------- insert coin ---------- */
  let started = false;
  $("#coin").addEventListener("click", () => {
    if (started) return;
    started = true;
    Sound.init(); Sound.play("coin");
    $("#credit").textContent = "CREDIT 01";
    const r = $("#coin").getBoundingClientRect(), c = document.createElement("i");
    c.className = "coin-fly"; document.body.appendChild(c);
    gsap.timeline({ onComplete: () => { c.remove(); afterCoin(); } })
      .set(c, { left: r.left + r.width / 2 - 14, top: r.top - 40 })
      .to(c, RM ? { opacity: 0, duration: .01 } : { y: -90, rotateY: 720, duration: .45, ease: "power2.out" })
      .to(c, RM ? { duration: .01 } : { y: 40, opacity: 0, duration: .25, ease: "power2.in" });
  });

  function afterCoin() {
    const at = Game.saved();
    if (at > 0) return offerResume(at);
    go(0);
  }
  function go(from) {
    Sound.startMusic("party");
    Sound.play("select");
    // the title fully clears before the game begins, so the two never overlap
    gsap.to(boot, { opacity: 0, duration: T(.6), onComplete: () => { boot.hidden = true; Game.start(from); } });
  }

  /* ---------- continue? 9… 8… 7… (purely for drama: it never actually runs out) ---------- */
  function offerResume(at) {
    title.hidden = true; resume.hidden = false;
    $("#resumeWhere").textContent = `you stopped at LV ${String(at + 1).padStart(2, "0")}: ${Game.sceneName(at)}`;
    Sound.startMusic("title");
    const count = $("#resumeCount");
    let n = 9;
    const tick = setInterval(() => {
      n--;
      if (n > 0) { count.textContent = n; Sound.play("tick"); if (!RM) gsap.fromTo(count, { scale: 1.5 }, { scale: 1, duration: .3, ease: "back.out(3)" }); }
      else { count.textContent = "…please? 🥺"; count.style.fontSize = "2rem"; clearInterval(tick); }
    }, 1000);
    $("#resumeGo").onclick = () => { clearInterval(tick); go(at); };
    $("#resumeOver").onclick = () => { clearInterval(tick); Game.forget(); go(0); };
    $("#resumeGo").focus();
  }

  /* ---------- tap sparks everywhere, with a tiny buzz on phones ---------- */
  document.addEventListener("pointerdown", e => {
    if (!RM) Fx.sparks(e.clientX, e.clientY);
    if (navigator.vibrate) try { navigator.vibrate(8); } catch (err) { /* not allowed before a user gesture on some browsers */ }
  });

  // start on the first user gesture so audio is allowed; the BIOS itself is silent
  typeBios();
})();
