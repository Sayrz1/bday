/* The arcade HUD: level, hearts, score, sound and rewind, plus the level banner and the "press A" hint. */
const Hud = (() => {
  const hud = $("#hud"), lvNum = $("#lvNum"), lvMap = $("#lvMap"), heartsEl = $("#hearts"), scoreEl = $("#score");
  const hintEl = $("#hint");
  const HEART = `<svg viewBox="0 0 7 6" shape-rendering="crispEdges" aria-hidden="true"><path d="M1 0h2v1h1V0h2v1h1v2H6v1H5v1H4v1H3V5H2V4H1V3H0V1h1z"/><path class="shine" d="M1 1h1v1H1z"/></svg>`;
  let hearts = 3, score = { v: 0 };

  const pad = n => String(Math.round(n)).padStart(7, "0");

  function show(on) { hud.hidden = !on; }
  function setLevel(i, total) {
    lvNum.textContent = `LV ${String(i + 1).padStart(2, "0")}`;
    if (lvMap.children.length !== total) lvMap.innerHTML = "<i></i>".repeat(total);
    [...lvMap.children].forEach((d, k) => { d.className = k < i ? "done" : k === i ? "now" : ""; });
    $("#rewind").disabled = i <= 0;
  }
  function setScore(target, animate = true) {
    gsap.killTweensOf(score);
    if (!animate || RM) { score.v = target; scoreEl.textContent = pad(target); return; }
    gsap.to(score, { v: target, duration: .9, ease: "power2.out", onUpdate: () => { scoreEl.textContent = pad(score.v); } });
  }
  function setHearts(n, animate = true) {
    const was = hearts; hearts = n;
    heartsEl.innerHTML = [0, 1, 2].map(k => `<span class="${k < n ? "" : "empty"}">${HEART}</span>`).join("");
    heartsEl.setAttribute("aria-label", `${n} hearts left`);
    if (!animate || RM) return;
    const spans = $$("span", heartsEl);
    if (n < was) gsap.fromTo(spans[n], { scale: 1.8, rotate: -20 }, { scale: 1, rotate: 0, duration: .5, ease: "elastic.out(1,.4)" });
    else if (n > was) gsap.fromTo(spans.slice(was, n), { scale: 0 }, { scale: 1, duration: .4, stagger: .12, ease: "back.out(3)" });
  }

  // a new level is announced up in the HUD only, so nothing ever sits over the story's words
  function levelCard(n, name) {
    const box = $(".lv", hud);
    box.title = name;
    Sound.play("levelstart");
    if (RM) return;
    gsap.killTweensOf(box);
    gsap.fromTo(box, { scale: 1.25 }, { scale: 1, duration: .45, ease: "back.out(3)", transformOrigin: "0% 50%" });
    gsap.fromTo(lvNum, { color: "#FFC93C" }, { color: "", duration: .8, ease: "steps(4)", clearProps: "color" });
  }

  function hint(text) {
    if (!text) { hintEl.classList.remove("on"); return; }
    // a real prompt (shoot, throw, the gift) gets a little "your turn" ding; the everyday continue stays quiet
    if (text !== "TAP TO CONTINUE" && (!hintEl.classList.contains("on") || $("span", hintEl).textContent !== text)) Sound.play("attention");
    $("span", hintEl).textContent = text;
    hintEl.classList.add("on");
  }

  // the sound switch works from the boot screen onwards, so it lives outside the HUD bar
  $("#mute").addEventListener("click", e => {
    const on = Sound.toggle();
    if (on) Sound.play("select");
    e.currentTarget.setAttribute("aria-pressed", String(!on));
    $("span", e.currentTarget).textContent = on ? "ON" : "OFF";
  });

  setHearts(3, false);
  return { show, setLevel, setScore, setHearts, levelCard, hint, get hearts() { return hearts; } };
})();
