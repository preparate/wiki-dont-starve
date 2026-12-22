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

/* ── Calculadora de cocina: prueba todas las combinaciones de 4 con lo que tenéis ── */
(() => {
  "use strict";
  const root = document.getElementById("cook");
  const dataEl = document.getElementById("cook-data");
  const TESTS = window.COCINA_TESTS;
  if (!root || !dataEl || !TESTS) return;
  const DATA = JSON.parse(dataEl.textContent);
  const ING = Object.fromEntries(DATA.ings.map((i) => [i.id, i]));
  const KEY = "dst_cocina_tengo", KEY_W = "dst_cocina_warly";
  let have;
  try { have = new Set(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch { have = new Set(); }
  const warlyBox = document.getElementById("cook-warly");
  try { warlyBox.checked = localStorage.getItem(KEY_W) === "1"; } catch { /* modo privado */ }
  const list = document.getElementById("cook-list");
  const sum = document.getElementById("cook-sum");
  const btns = [...root.querySelectorAll(".ing")];
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify([...have])); localStorage.setItem(KEY_W, warlyBox.checked ? "1" : "0"); } catch { /* */ } };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const pic = (src, alt, cls = "slot sm") => { const s = el("div", cls); const im = document.createElement("img"); im.src = `img/${src}.webp`; im.alt = alt; s.append(im); return s; };

  function compute() {
    const ids = [...have].filter((i) => ING[i]);
    const recs = DATA.recs.filter((r) => warlyBox.checked || !r.warly).slice().sort((a, b) => b.pr - a.pr);
    const best = {};
    const k = ids.length;
    const n = {}, t = {};
    const combo = [0, 0, 0, 0];
    const evalCombo = () => {
      for (const key in n) delete n[key];
      for (const key in t) delete t[key];
      let cost = 0;
      for (const ix of combo) {
        const ing = ING[ids[ix]];
        n[ing.id] = (n[ing.id] || 0) + 1;
        for (const tag in ing.t) t[tag] = (t[tag] || 0) + ing.t[tag];
        cost += ing.c;
      }
      let top = null, total = 0;
      const hits = [];
      for (const r of recs) {
        if (top !== null && r.pr < top) break;
        if (TESTS[r.id] && TESTS[r.id](n, t)) { top = r.pr; hits.push(r); total += r.w; }
      }
      for (const r of hits) {
        const chance = r.w / total;
        const b = best[r.id];
        if (!b || chance > b.chance + 1e-9 || (Math.abs(chance - b.chance) < 1e-9 && cost < b.cost)) {
          best[r.id] = { chance, cost, combo: combo.map((ix) => ids[ix]) };
        }
      }
    };
    for (let a = 0; a < k; a++) for (let b = a; b < k; b++) for (let c = b; c < k; c++) for (let d = c; d < k; d++) {
      combo[0] = a; combo[1] = b; combo[2] = c; combo[3] = d; evalCombo();
    }
    return recs.filter((r) => best[r.id]).map((r) => ({ r, ...best[r.id] }));
  }

  const score = (r) => (r.hp || 0) + (r.hu || 0) * 0.5 + (r.sa || 0);
  function tags(r) {
    const out = [];
    if (r.hp >= 40) out.push(["ok", "Cura mucho"]);
    if (r.hu >= 75) out.push(["ok", "Llena mucho"]);
    if (r.sa >= 20) out.push(["ok", "Cordura"]);
    if (r.temp > 0) out.push(["warn", "Calienta (invierno)"]);
    if (r.temp < 0) out.push(["warn", "Enfría (verano)"]);
    if (r.days === null) out.push(["ok", "No se pudre"]); else if (r.days >= 15) out.push(["ok", "Aguanta"]);
    if (r.warly) out.push(["warn", "Solo Warly"]);
    if (r.avoid) out.push(["bad", "Mejor no"]);
    return out;
  }
  function card(x) {
    const r = x.r;
    const art = el("article", "dish" + (r.fav.length ? " fav" : ""));
    const head = el("header");
    head.append(pic(r.img, r.es, "slot lg"));
    const h = el("h3", null, r.es);
    if (r.en !== r.es) h.append(el("small", null, r.en));
    head.append(h);
    art.append(head);
    const st = el("p", "dstats");
    const stat = (label, v) => { const s = el("span"); s.append(document.createTextNode(label + " ")); const b = el("b", v < 0 ? "neg" : null, String(Math.round(v * 10) / 10)); s.append(b); st.append(s); };
    stat("❤", r.hp || 0); stat("🍖", r.hu || 0); stat("🧠", r.sa || 0);
    st.append(el("span", null, r.days === null ? "⏳ no se pudre" : `⏳ ${r.days} días`));
    art.append(st);
    const tg = tags(r);
    if (tg.length) { const d = el("div", "dtags"); tg.forEach(([c, txt]) => d.append(el("span", "gtag " + c, txt))); art.append(d); }
    if (r.fav.length) art.append(el("p", "dfav", "★ Favorita de " + r.fav.join(", ")));
    if (r.note) art.append(el("p", null, r.note));
    const cb = el("div", "combo");
    cb.setAttribute("aria-label", "Ejemplo: " + x.combo.map((i) => ING[i].es).join(", "));
    x.combo.forEach((i, ix) => { if (ix) cb.append(el("span", "op", "+")); const s = pic(ING[i].img, ING[i].es); s.title = ING[i].es; cb.append(s); });
    art.append(cb);
    if (x.chance < 0.999) art.append(el("p", "muted", `Con esta mezcla sale el ${Math.round(x.chance * 100)} % de las veces (empata con otra receta).`));
    return art;
  }
  function render() {
    btns.forEach((b) => b.setAttribute("aria-pressed", String(have.has(b.dataset.ing))));
    list.replaceChildren();
    if (!have.size) { sum.textContent = "Marca arriba los ingredientes que tenéis."; return; }
    const res = compute();
    const good = res.filter((x) => !x.r.avoid).sort((a, b) => (b.r.fav.length > 0) - (a.r.fav.length > 0) || score(b.r) - score(a.r));
    const bad = res.filter((x) => x.r.avoid);
    sum.textContent = good.length ? `Con lo que tenéis salen ${good.length} recetas útiles.` : "Con esto todavía no sale nada útil: probad a añadir carne, verdura o fruta.";
    if (good.length) { const g = el("div", "dishes"); good.forEach((x) => g.append(card(x))); list.append(g); }
    if (bad.length) {
      const det = el("details", "cook-group");
      det.append(el("summary", null, `También salen, pero mejor no (${bad.length})`));
      const g = el("div", "dishes"); bad.forEach((x) => g.append(card(x))); det.append(g); list.append(det);
    }
  }
  root.addEventListener("click", (e) => {
    const b = e.target.closest(".ing");
    if (b) { const id = b.dataset.ing; have.has(id) ? have.delete(id) : have.add(id); save(); render(); return; }
    if (e.target.closest("#cook-none")) { have.clear(); save(); render(); }
  });
  warlyBox.addEventListener("change", () => { save(); render(); });
  render();
})();
