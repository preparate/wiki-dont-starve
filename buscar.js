/* Buscador: se abre con la lupa o con la tecla «/». También mueve la página del diccionario. */
(() => {
  "use strict";
  const plano = (s) => (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/['’]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  const crea = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; };

  /* ── El índice solo se descarga la primera vez que se busca ── */
  let carga;
  const indice = () => (carga ??= new Promise((ok, mal) => {
    const s = document.createElement("script");
    s.src = "buscar-indice.js";
    s.onload = () => {
      const { p, d } = window.DST_INDICE;
      const lista = [
        ...d.map((x) => ({ ...x, dic: true, campos: [x.t, x.s, ...(x.a || [])].map(plano) })),
        ...p.map((x) => ({ ...x, campos: [plano(x.t)] })),
      ];
      ok(lista);
    };
    s.onerror = () => { carga = null; s.remove(); mal(new Error("sin índice")); };
    document.head.append(s);
  }));

  /* ── Erratas: una letra en palabras cortas, dos en las largas (dos letras cambiadas de sitio cuentan como una) ── */
  const casi = (a, b) => {
    const max = a.length > 6 ? 2 : 1;
    if (Math.abs(a.length - b.length) > max) return false;
    let p2 = [], p1 = Array.from({ length: b.length + 1 }, (_, k) => k);
    for (let i = 1; i <= a.length; i++) {
      const f = [i];
      for (let k = 1; k <= b.length; k++) {
        f[k] = Math.min(p1[k] + 1, f[k - 1] + 1, p1[k - 1] + (a[i - 1] !== b[k - 1]));
        if (i > 1 && k > 1 && a[i - 1] === b[k - 2] && a[i - 2] === b[k - 1]) f[k] = Math.min(f[k], p2[k - 2] + 1);
      }
      p2 = p1; p1 = f;
    }
    return p1[b.length] <= max;
  };
  const puntos = (x, q, palabras, flexible) => {
    let mejor = 0;
    for (const c of x.campos) {
      if (!c) continue;
      let n = 0;
      if (c === q) n = 100;
      else if (c.startsWith(q)) n = 80;
      else if (` ${c}`.includes(` ${q}`)) n = 65;
      else if (palabras.every((w) => ` ${c}`.includes(` ${w}`))) n = 50;
      else if (flexible && palabras.every((w) => c.split(" ").some((y) => y.startsWith(w) || (w.length > 3 && casi(w, y))))) n = 35;
      else if (q.length > 2 && palabras.every((w) => c.includes(w))) n = 20;
      if (n) mejor = Math.max(mejor, n - Math.min(c.length, 40) / 10);
    }
    if (!mejor) return 0;
    return mejor + (x.dic ? (x.l.length ? 3 : 0) : x.k === "Página" || x.k === "Personaje" ? 6 : 0);
  };
  const buscar = (lista, texto) => {
    const q = plano(texto);
    if (!q) return [];
    const palabras = q.split(" ");
    const pasa = (f) => lista.map((x) => [puntos(x, q, palabras, f), x]).filter((r) => r[0]).sort((a, b) => b[0] - a[0]).map((r) => r[1]);
    const r = pasa(false);   // si nada empieza por lo escrito, se admiten erratas
    return r.some((x) => x.campos.some((c) => palabras.every((w) => ` ${c}`.includes(` ${w}`)))) ? r : pasa(true);
  };

  const icono = (i) => {
    const s = crea("div", "slot sm"); s.setAttribute("aria-hidden", "true");
    const im = document.createElement("img"); im.src = `img/${i}.webp`; im.alt = ""; im.loading = "lazy";
    s.append(im); return s;
  };
  const fila = (x) => {
    const li = crea("li", "bres");
    const cuerpo = crea("div");
    if (x.dic) {
      const b = crea("b", "", x.t);
      cuerpo.append(b);
      if (x.s && x.s !== x.t) cuerpo.append(crea("span", "es", x.s));
      const links = crea("div", "blinks");
      x.l.forEach(([u, t]) => { const a = crea("a", "", t); a.href = u; links.append(a); });
      if (!x.l.length) links.append(crea("span", "muted", "Todavía no sale en ninguna guía"));
      cuerpo.append(links);
    } else {
      const a = crea("a", "btit", x.t); a.href = x.u;
      cuerpo.append(a, crea("span", "es", x.k));
    }
    li.append(icono(x.i), cuerpo);
    return li;
  };
  const pinta = (ul, estado, res, texto, max) => {
    ul.replaceChildren(...res.slice(0, max).map(fila));
    estado.textContent = !plano(texto) ? "" : !res.length ? `Nada con «${texto.trim()}». Prueba con menos letras.`
      : res.length > max ? `${res.length} resultados. Salen los ${max} primeros.` : res.length === 1 ? "1 resultado" : `${res.length} resultados`;
  };

  /* ── Ventana de búsqueda ── */
  const dlg = document.getElementById("buscar");
  if (dlg) {
    const inp = dlg.querySelector("input"), ul = dlg.querySelector("ul"), est = dlg.querySelector("[role=status]");
    const ir = async () => {
      const t = inp.value;
      try {
        const lista = await indice();
        if (t !== inp.value) return;
        pinta(ul, est, buscar(lista, t), t, 25);
      } catch { est.textContent = "No se pudo cargar el buscador. Revisa la conexión."; }
    };
    const abrir = () => {
      if (document.querySelector("dialog[open]")) document.querySelector("dialog[open]").close();
      dlg.showModal(); inp.select(); indice().catch(() => {});
    };
    document.querySelectorAll("[data-buscar]").forEach((b) => b.addEventListener("click", abrir));
    inp.addEventListener("input", ir);
    dlg.querySelector("form").addEventListener("submit", (e) => { e.preventDefault(); ul.querySelector("a")?.click(); });
    dlg.addEventListener("click", (e) => { if (e.target === dlg || e.target.closest("a, [data-cerrar]")) dlg.close(); });
    dlg.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      const f = [inp, ...ul.querySelectorAll("a")], k = f.indexOf(document.activeElement) + (e.key === "ArrowDown" ? 1 : -1);
      if (f[k]) { e.preventDefault(); f[k].focus(); }
    });
    addEventListener("keydown", (e) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.("input, textarea, select, [contenteditable]")) return;
      if (dlg.open) return;
      e.preventDefault(); abrir();
    });
  }

  /* ── Página del diccionario ── */
  const dic = document.getElementById("dic");
  if (dic) {
    const inp = dic.querySelector("input"), ul = dic.querySelector("ul"), est = dic.querySelector("[role=status]");
    indice().then((lista) => {
      const objetos = lista.filter((x) => x.dic);
      const ir = () => {
        const t = inp.value;
        if (plano(t)) pinta(ul, est, buscar(objetos, t), t, 1000);
        else { ul.replaceChildren(...objetos.map(fila)); est.textContent = `${objetos.length} cosas, por orden alfabético en inglés.`; }
      };
      inp.addEventListener("input", ir); ir();
    }).catch(() => { est.textContent = "No se pudo cargar el diccionario. Revisa la conexión."; });
  }
})();
