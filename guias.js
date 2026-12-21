/* Guías: selector de rotaciones del huerto y pestañas de la página de mods. Sin dependencias. */
(() => {
  "use strict";

  /* ── Pestañas (patrón ARIA tabs) ── */
  document.querySelectorAll(".tabs[role=tablist]").forEach((list) => {
    const tabs = [...list.querySelectorAll("[role=tab]")];
    const select = (tab) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      });
    };
    list.addEventListener("click", (e) => { const t = e.target.closest("[role=tab]"); if (t) select(t); });
    list.addEventListener("keydown", (e) => {
      const i = tabs.indexOf(document.activeElement);
      if (i < 0 || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
      e.preventDefault();
      const n = e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
      tabs[n].focus(); select(tabs[n]);
    });
  });

  /* ── Rotaciones del huerto ── */
  const root = document.getElementById("rot");
  const dataEl = document.getElementById("rot-data");
  if (!root || !dataEl) return;
  const DATA = JSON.parse(dataEl.textContent);
  const KEY = "dst_huerto_tengo";
  const KEY_S = "dst_huerto_estacion";
  let have;
  try { have = new Set(JSON.parse(localStorage.getItem(KEY) || "null") || []); } catch { have = new Set(); }
  let season = localStorage.getItem(KEY_S) || "O";
  if (!DATA.seasons.some((s) => s.k === season)) season = "O";

  const seedBtns = [...root.querySelectorAll(".seed")];
  const seasonBtns = [...root.querySelectorAll("#rot-season .chip")];
  const list = root.querySelector("#rot-list");
  const sum = root.querySelector("#rot-sum");
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify([...have])); localStorage.setItem(KEY_S, season); } catch { /* modo privado */ } };
  const name = (c) => DATA.crops[c].n;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  function card(r) {
    const missing = have.size ? r.crops.filter((c) => !have.has(c)) : [];
    const art = el("article", "rot-card" + (have.size && !missing.length ? " ok" : ""));
    const row = el("div", "rot-crops");
    r.crops.forEach((c, i) => {
      if (i) row.append(el("span", "op", "+"));
      const s = el("div", "slot" + (!have.size || have.has(c) ? "" : " empty"));
      const im = document.createElement("img");
      im.src = `img/${c}.webp`; im.alt = name(c);
      s.append(im, el("span", "qty", "×" + r.tile[i]));
      const fig = el("figure");
      fig.append(s, el("figcaption", null, name(c)));
      row.append(fig);
    });
    art.append(row);
    const info = el("p", "rot-info");
    if (have.size) info.append(el("b", null, missing.length ? `Os falta: ${missing.map(name).join(", ")}` : "La podéis plantar"), document.createTextNode(" · "));
    info.append(document.createTextNode(`Proporción ${r.ratio.join(" : ")} · por casilla ${r.tile.join(" + ")} = ${r.tile.reduce((a, b) => a + b, 0)} plantas`));
    art.append(info);
    return art;
  }

  function render() {
    seedBtns.forEach((b) => {
      const c = b.dataset.crop;
      b.setAttribute("aria-pressed", String(have.has(c)));
      b.classList.toggle("off", !DATA.crops[c].s.includes(season));
      b.title = DATA.crops[c].s.includes(season) ? "" : "No es de esta estación";
    });
    seasonBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.s === season)));
    const s = DATA.seasons.find((x) => x.k === season);
    const rots = s.rots.map((r) => ({ r, miss: r.crops.filter((c) => !have.has(c)).length }))
      .sort((a, b) => a.miss - b.miss || a.r.crops.length - b.r.crops.length);
    const ok = rots.filter((x) => !x.miss).length;
    const near = rots.filter((x) => x.miss === 1).length;
    list.replaceChildren();
    if (!have.size) {
      sum.textContent = `${s.n}: ${s.rots.length} rotaciones. Marca arriba las semillas que tenéis para ver cuáles podéis plantar.`;
      const grid = el("div", "rot-grid flat");
      s.rots.forEach((r) => grid.append(card(r)));
      list.append(grid);
      return;
    }
    sum.textContent = `${s.n}: ${s.rots.length} rotaciones posibles · podéis plantar ${ok}` + (near ? ` · a 1 semilla de ${near} más` : "");
    const groups = [["Las podéis plantar ya", (x) => !x.miss], ["Os falta 1 semilla", (x) => x.miss === 1], ["Os faltan 2 o más", (x) => x.miss > 1]];
    for (const [title, f] of groups) {
      const g = rots.filter(f);
      if (!g.length) continue;
      const det = el("details", "rot-group");
      det.open = title !== "Os faltan 2 o más" || ok + near === 0;
      det.append(el("summary", null, `${title} (${g.length})`));
      const grid = el("div", "rot-grid");
      g.forEach((x) => grid.append(card(x.r)));
      det.append(grid);
      list.append(det);
    }
  }

  root.addEventListener("click", (e) => {
    const seed = e.target.closest(".seed");
    if (seed) { const c = seed.dataset.crop; have.has(c) ? have.delete(c) : have.add(c); save(); render(); return; }
    const chip = e.target.closest("#rot-season .chip");
    if (chip) { season = chip.dataset.s; save(); render(); return; }
    if (e.target.closest("#rot-all")) { Object.keys(DATA.crops).forEach((c) => have.add(c)); save(); render(); }
    if (e.target.closest("#rot-none")) { have.clear(); save(); render(); }
  });
  render();
})();
