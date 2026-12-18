// Parcours « Apprendre pas à pas » : quiz, cartes mémoire, figure intégrée.
(() => {
  const id = document.body.dataset.notion || "";
  // quiz : une réponse par question, explication immédiate, score à la fin
  for (const quiz of document.querySelectorAll(".quiz")) {
    const qs = [...quiz.querySelectorAll(".qz")], out = quiz.parentNode.querySelector(".score");
    const done = () => {
      const answered = qs.filter((q) => q.dataset.done);
      if (answered.length < qs.length) return;
      const good = qs.filter((q) => q.dataset.done === "ok").length;
      out.textContent = `Score : ${good} / ${qs.length}. ` + (good === qs.length ? "Notion acquise : passez à la suivante." : "Relisez les explications, puis revenez demain sur les cartes mémoire.");
      try { localStorage.setItem("pca-quiz-" + id, good + "/" + qs.length); } catch (e) {}
    };
    for (const q of qs) {
      const fb = q.querySelector(".fb");
      for (const b of q.querySelectorAll("button")) b.addEventListener("click", () => {
        if (q.dataset.done) return;
        const ok = b.dataset.ok === "1";
        q.dataset.done = ok ? "ok" : "ko";
        b.dataset.r = ok ? "ok" : "ko";
        if (!ok) q.querySelector('button[data-ok="1"]').dataset.r = "ok";
        q.querySelectorAll("button").forEach((x) => x.setAttribute("aria-disabled", "true"));
        fb.innerHTML = (ok ? "<b>Exact.</b> " : "<b>Pas tout à fait.</b> ") + (b.dataset.fb ? b.dataset.fb + " " : "") + q.dataset.why;
        done();
      });
    }
  }
  // cartes mémoire : recto / verso
  for (const c of document.querySelectorAll(".cards button")) c.addEventListener("click", () => c.setAttribute("aria-pressed", c.getAttribute("aria-pressed") === "true" ? "false" : "true"));
  // figure Anatomy : thème du site, hauteur ajustée au contenu
  const dark = () => { const t = document.documentElement.dataset.theme; return t ? t === "dark" : matchMedia("(prefers-color-scheme: dark)").matches; };
  for (const f of document.querySelectorAll("iframe[data-fig]")) {
    const fit = () => { try { const d = f.contentDocument; if (d && d.body) f.style.height = d.documentElement.scrollHeight + "px"; } catch (e) {} };
    f.addEventListener("load", () => { fit(); setTimeout(fit, 300); });
    addEventListener("resize", () => setTimeout(fit, 120));
    f.src = f.dataset.fig + (dark() ? "dark.html" : "index.html");
  }
})();
