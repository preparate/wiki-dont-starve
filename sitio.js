/* Nuestra guía DST · comportamiento común (menús, filtros, avisos). */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const btn = $("#menu-btn");
  const peek = $("#peek");
  const dlg = $("#pause");
  const inner = $("#pause-inner");
  const dock = $(".dock");
  const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ── PC: vistazo al pasar el ratón, menú completo al hacer clic ── */
  if (btn && peek && dlg) {
    let tOpen, tClose;
    const showPeek = () => {
      clearTimeout(tClose);
      tOpen = setTimeout(() => { peek.classList.add("open"); peek.inert = false; btn.classList.add("peeking"); }, 110);
    };
    const hidePeek = (now) => {
      clearTimeout(tOpen);
      const go = () => { peek.classList.remove("open"); peek.inert = true; btn.classList.remove("peeking"); };
      if (now) go(); else tClose = setTimeout(go, 240);
    };
    for (const el of [btn, peek]) {
      el.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" && !dlg.open) showPeek(); });
      el.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") hidePeek(); });
    }
    const expand = () => {
      if (dlg.open) return;
      if (!document.startViewTransition || reduce() || !peek.classList.contains("open")) {
        hidePeek(true); dlg.showModal(); return;
      }
      peek.style.viewTransitionName = "menu-panel";
      const vt = document.startViewTransition(() => {
        peek.style.viewTransitionName = "";
        hidePeek(true);
        inner.style.viewTransitionName = "menu-panel";
        dlg.showModal();
      });
      vt.finished.finally(() => { inner.style.viewTransitionName = ""; });
    };
    btn.addEventListener("click", expand);
    peek.addEventListener("click", (e) => { if (!e.target.closest("a")) expand(); });
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    addEventListener("keydown", (e) => {
      if (e.key.toLowerCase() !== "m" || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (e.target.closest("input, textarea, select, [contenteditable]") || document.querySelector("dialog[open]")) return;
      if (getComputedStyle(btn).display === "none") return;
      expand();
    });
  }

  /* ── Móvil: la barra de inventario se esconde al bajar y vuelve al subir ── */
  if (dock) {
    let lastY = scrollY;
    addEventListener("scroll", () => {
      const y = scrollY;
      if (Math.abs(y - lastY) < 6) return;
      dock.classList.toggle("hide", y > lastY && y > 140);
      lastY = y;
    }, { passive: true });
  }

  /* ── Filtros con chips: <div class="chips" data-filter="selector-de-tarjetas"> ── */
  document.querySelectorAll(".chips[data-filter]").forEach((group) => {
    const items = () => document.querySelectorAll(group.dataset.filter);
    group.addEventListener("click", (e) => {
      const chip = e.target.closest(".chip");
      if (!chip) return;
      group.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
      const v = chip.dataset.v;
      items().forEach((it) => { it.hidden = v !== "all" && !(it.dataset.tags || "").split(" ").includes(v); });
    });
  });
  /* Enlace directo a un filtro: página.html#ver-<valor> pulsa ese chip */
  const want = location.hash.match(/^#ver-([\w-]+)$/);
  const wanted = want && document.querySelector(`.chips[data-filter] .chip[data-v="${want[1]}"]`);
  if (wanted) { wanted.click(); wanted.closest("section")?.scrollIntoView(); }

  /* ── Menús «⋯»: posición de respaldo si no hay anchor positioning ── */
  if (!CSS.supports("position-area: block-end")) {
    document.addEventListener("toggle", (e) => {
      const p = e.target;
      if (!(p instanceof HTMLElement) || !p.classList.contains("more-panel") || e.newState !== "open") return;
      const trigger = document.querySelector(`[popovertarget="${CSS.escape(p.id)}"]`);
      if (!trigger) return;
      const r = trigger.getBoundingClientRect();
      p.style.position = "fixed";
      p.style.top = `${Math.max(8, Math.min(r.bottom + 4, innerHeight - p.offsetHeight - 8))}px`;
      p.style.left = `${Math.max(8, r.right - p.offsetWidth)}px`;
    }, true);
  }

  /* ── Aviso flotante: window.toast("texto", "bad") ── */
  let tt;
  window.toast = (msg, kind = "") => {
    let el = document.getElementById("toast");
    if (!el) {
      el = Object.assign(document.createElement("output"), { id: "toast", className: "toast" });
      el.setAttribute("role", "status");
      document.body.append(el);
    }
    el.textContent = msg;
    el.className = `toast show ${kind}`;
    clearTimeout(tt);
    tt = setTimeout(() => el.classList.remove("show"), 2600);
  };
})();
