/* The big words, the subtitle and the chips that every scene writes into, plus card show/hide. */
const Screen = (() => {
  const words = $("#words"), sub = $("#sub"), chips = $("#chips");

  // lines: [{ t, cls, wcls }], wcls is one class for the whole line or an array with one class per word
  function setWords(lines) {
    words.innerHTML = lines.map(l =>
      `<div class="line ${l.cls || ""}" ${isArabic(l.t) ? 'dir="rtl"' : ""}>${l.t.split(" ").map((w, j) => {
        const c = (Array.isArray(l.wcls) ? l.wcls[j] : l.wcls) || "";
        // wavy words get one span per letter so each can bob on its own
        const inner = c.includes("wave") ? [...w].map((ch, k) => `<i style="--k:${k}">${esc(ch)}</i>`).join("") : esc(w);
        return `<span class="w ${c}">${inner}</span>`;
      }).join(" ")}</div>`
    ).join("");
    return $$(".w", words);
  }
  // each word arrives from the right, where the last scene's words left to the left: one continuous story
  function popWords(tl, ws, at = ">", gap = .17) {
    const seq = gsap.timeline();
    ws.forEach((w, i) => {
      seq.from(w, RM ? { opacity: 0, duration: .3 } : { opacity: 0, x: 70, y: 36, scale: .35, rotate: gsap.utils.random(-16, 16), duration: .6, ease: "back.out(2.2)" }, i * gap)
         .call(() => Sound.play("pop"), null, i * gap);
    });
    tl.add(seq, at);
    return tl;
  }
  function setSub(text, cls = "") { sub.innerHTML = cls ? `<span class="${cls}">${esc(text)}</span>` : esc(text); }

  function clear() {
    return new Promise(res => {
      const els = [...$$(".w", words), ...$$(".chip", chips), sub];
      if (!words.innerHTML && !chips.innerHTML && !sub.innerHTML) return setTimeout(res, 150);
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        gsap.killTweensOf(els);
        words.innerHTML = ""; chips.innerHTML = ""; sub.innerHTML = "";
        gsap.set(words, { clearProps: "transform" });
        gsap.set(sub, { opacity: 1, x: 0, y: 0, scale: 1, rotate: 0, filter: "none" });
        res();
      };
      gsap.to(els, { opacity: 0, x: D(-60), filter: RM ? "none" : "blur(6px)", duration: .3, stagger: .012, ease: "power2.in", onComplete: finish });
      // browsers throttle animation frames in background tabs; the timer makes sure the story can never stall here
      setTimeout(finish, 900);
    });
  }

  function hideCard(el) {
    if (el.style.visibility !== "visible") return;
    gsap.to(el, { y: 40, opacity: 0, duration: .35, ease: "power2.in", onComplete: () => gsap.set(el, { visibility: "hidden", y: 0, opacity: 1 }) });
  }
  function resetCard(el) { gsap.killTweensOf(el); gsap.set(el, { visibility: "hidden", y: 0, opacity: 1, scale: 1, rotate: 0 }); }

  return { words, sub, chips, setWords, popWords, setSub, clear, hideCard, resetCard };
})();
