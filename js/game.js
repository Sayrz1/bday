/* The level runner.
   A scene is { name, mood, bonus, html, mount(), reset(), settle(), play(ctx) }:
     html     its own markup, added to the stage once
     reset()  put everything it owns back to how the page loads
     settle() jump straight to the state it leaves behind (used when skipping past it)
     play()   animate from the previous scene's end state to its own, returning a timeline
   ctx.waitFor(handler, hint, tag) holds the story until the player taps; ctx.onLeave(fn) runs when the scene is left.
   Elements that handle their own taps carry data-own-tap, so the stage doesn't also advance on them. */
const Game = (() => {
  const defs = new Map();
  const stage = $("#stage");
  const SAVE_KEY = "bday-arcade-save";
  let order = [], i = -1, tl = null, busy = false, wait = null, leaving = [], navigating = false, panelMode = false;

  function scene(id, def) { defs.set(id, { id, bonus: 23000, mood: "party", ...def }); }
  function setOrder(ids) {
    order = ids.map(id => { const d = defs.get(id); if (!d) throw new Error(`story.js names a scene that doesn't exist: ${id}`); return d; });
    order.forEach(d => { if (d.html) stage.insertAdjacentHTML("beforeend", d.html); });
    order.forEach(d => d.mount && d.mount());
  }

  const ctx = {
    waitFor(fn, hint, tag = null) { wait = { fn, hint, tag }; if (!busy) showHint(); },
    onLeave(fn) { leaving.push(fn); },
    get index() { return i; },
  };

  function showHint() {
    if (panelMode) return Hud.hint(null);
    if (wait) return Hud.hint(wait.hint);
    Hud.hint(i < order.length - 1 ? "TAP TO CONTINUE" : null);
  }
  // a timeline started by a tap: the story stays busy until it ends
  function run(t) {
    if (!t || typeof t.eventCallback !== "function") return showHint();
    tl = t; busy = true; Hud.hint(null);
    t.eventCallback("onComplete", () => { busy = false; showHint(); });
  }
  // a tap on an element that answers a specific wait (a candle, the shirt, the gift)
  function respond(tag, ...args) {
    if (!wait || busy || (wait.tag && wait.tag !== tag)) return;
    const w = wait; wait = null; Hud.hint(null);
    run(w.fn(...args));
  }
  function next() {
    Sound.play("tap");
    if (busy) { if (tl) tl.progress(1); return; }
    if (wait) return respond(wait.tag);
    if (i < order.length - 1) goTo(i + 1);
  }

  const scoreAt = n => order.slice(0, n).reduce((s, d) => s + d.bonus, 0);

  async function goTo(n) {
    if (n < 0 || n >= order.length || navigating) return;
    navigating = true;
    const jump = n !== i + 1;
    if (tl) { tl.eventCallback("onComplete", null); jump ? tl.kill() : tl.progress(1); }
    Hud.hint(null); busy = true; wait = null; Sound.duck(false);
    leaving.splice(0).forEach(f => f());
    if (jump) resetWorld(n);
    await Screen.clear();
    i = n;
    save();
    Hud.setLevel(i, order.length);
    Hud.setScore(scoreAt(i), !jump);
    Hud.levelCard(i + 1, order[i].name);
    Sound.setMood(order[i].mood);
    tl = order[i].play(ctx) || gsap.timeline();
    navigating = false;
    tl.eventCallback("onComplete", () => { busy = false; showHint(); });
  }
  // the world at scene n = a fresh page with every earlier scene's end state applied
  function resetWorld(n) {
    Cast.reset();
    Hud.setHearts(3, false);
    Pixels.lowRes();
    order.forEach(d => d.reset && d.reset());
    order.slice(0, n).forEach(d => d.settle && d.settle());
  }

  /* ---------- save & resume, by scene id so reordering never sends anyone to the wrong place ---------- */
  function save() {
    try { if (i >= 2 && i < order.length - 1) localStorage.setItem(SAVE_KEY, order[i].id); else localStorage.removeItem(SAVE_KEY); } catch (e) { /* private mode: no resume */ }
  }
  function saved() {
    try { const id = localStorage.getItem(SAVE_KEY); return order.findIndex(d => d.id === id); } catch (e) { return -1; }
  }
  function forget() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* nothing saved anyway */ } }

  // the last scene hands over to the reward menu: no tap-to-continue, no HUD level strip
  function setPanelMode(on) { panelMode = on; stage.classList.toggle("panel-mode", on); $("#hud").classList.toggle("quiet", on); if (!busy) showHint(); if (on) forget(); }

  /* ---------- input ---------- */
  const OWN = "button, a, input, form, [data-own-tap]";
  // every button clicks, and menu options tick under the pointer
  document.addEventListener("click", e => { const b = e.target.closest("button"); if (b && !b.matches("#coin, #mute, #rewind, #noneBtn")) Sound.play("select"); });
  document.addEventListener("pointerover", e => { const b = e.target.closest(".opt, .btn"); if (b && e.pointerType === "mouse" && !b.contains(e.relatedTarget)) Sound.play("hover"); });
  stage.addEventListener("click", e => { if (!e.target.closest(OWN)) next(); });
  $("#hint").addEventListener("click", () => next());
  document.addEventListener("keydown", e => {
    if (i < 0 || e.target.closest("button, input, a, [role=button]") || document.body.classList.contains("modal-open")) return;
    if (e.key === " " || e.key === "ArrowRight" || e.key === "Enter") { e.preventDefault(); next(); }
    if (e.key === "ArrowLeft" && i > 0 && !panelMode) { e.preventDefault(); goTo(i - 1); }
  });
  $("#rewind").addEventListener("click", () => { if (i > 0) { Sound.play("pageflip"); goTo(i - 1); } });

  function start(from = 0) {
    stage.style.visibility = "visible"; Hud.show(true);
    if (!RM) gsap.from("#hud", { opacity: 0, y: -12, duration: .5, ease: "power2.out" });   // the HUD eases in rather than snapping on
    goTo(from);
  }

  return { scene, setOrder, start, goTo, next, respond, saved, forget, setPanelMode, sceneName: n => order[n] && order[n].name, get size() { return order.length; } };
})();
