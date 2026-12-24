/* Calendario: del día de la partida a la estación, la luna y lo que se acerca. */
import { API_BASE } from "./tareas-config.js";

const $ = (id) => document.getElementById(id);
const { estaciones, eventos } = JSON.parse($("cal-data").textContent);
const ART = { otono: "el otoño", invierno: "el invierno", primavera: "la primavera", verano: "el verano" };
const ANIO = 70, LUNA = 20;
const crea = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const img = (i) => { const m = document.createElement("img"); m.src = `img/${i}.webp`; m.alt = ""; return m; };
const slot = (i, cls = "") => { const s = crea("div", `slot ${cls}`); s.setAttribute("aria-hidden", "true"); s.append(img(i)); return s; };
const dias = (n) => (n === 1 ? "1 día" : `${n} días`);

const diaAnio = (d) => ((d - 1) % ANIO) + 1;
const estacion = (d) => estaciones.find((e) => diaAnio(d) <= e.fin);
const faltan = (d, resto) => (((resto - d) % LUNA) + LUNA) % LUNA;   // luna llena: día 11; nueva: día 1 y 21

function proximos(hoy, hasta) {
  const out = [];
  for (let a = Math.floor((hoy - 1) / ANIO); a <= Math.floor((hoy + hasta - 1) / ANIO); a++) {
    for (const e of eventos) {
      if ((e.solo && a > 0) || a + 1 < (e.desde || 1)) continue;
      const ini = a * ANIO + e.d, fin = a * ANIO + (e.d2 || e.d);
      if (fin >= hoy && ini <= hoy + hasta) out.push({ ...e, ini, fin });
    }
  }
  for (const [resto, i, t, x] of [[11, "moon-stone", "Luna llena", "No os acerquéis a los cerdos: esta noche muerden."],
    [21, "shadow-knight", "Luna nueva", "La noche para invocar las piezas de sombra, si toca."]]) {
    const ini = hoy + faltan(hoy, resto);
    if (ini <= hoy + hasta) out.push({ img: i, t, x, ini, fin: ini });
  }
  return out.sort((a, b) => a.ini - b.ini);
}

function pinta(d) {
  const e = estacion(d), quedan = e.fin - diaAnio(d), sig = estacion(d + quedan + 1);
  const now = $("cal-now");
  now.style.setProperty("--c", e.c);
  const caja = crea("div");
  caja.append(crea("h3", "", `${e.n}${d > ANIO ? ` del año ${Math.ceil(d / ANIO)}` : ""}`),
    crea("p", "", quedan ? `${quedan + 1 === 1 ? "Falta" : "Faltan"} ${dias(quedan + 1)} para que empiece ${ART[sig.id]}.` : `Es el último día: mañana empieza ${ART[sig.id]}.`));
  const a = crea("a", "", `Guía: ${e.n.toLowerCase()}`); a.href = e.link; caja.append(a);
  now.replaceChildren(slot(e.img, "lg"), caja);
  const barra = $("cal-year");
  barra.replaceChildren(...estaciones.map((x) => { const s = crea("i"); s.style.cssText = `flex:${x.fin - x.ini + 1};--c:${x.c}`; s.append(crea("span", "", x.n)); return s; }));
  const aguja = crea("b"); aguja.style.insetInlineStart = `${((diaAnio(d) - 0.5) / ANIO) * 100}%`; barra.append(aguja);
  $("cal-list").replaceChildren(...proximos(d, 20).map((x) => {
    const li = crea("li"), falta = x.ini - d;
    const cuando = falta <= 0 ? "Ya" : falta === 1 ? "Mañana" : `En ${dias(falta)}`;
    if (falta <= 2) li.className = "pronto";
    const c = crea("div"), h = crea("b", "", x.t);
    c.append(h, crea("p", "", x.x));
    if (x.link) { const l = crea("a", "", "Ver más"); l.href = x.link; c.append(l); }
    const w = crea("span", "when", cuando);
    w.append(crea("small", "", x.fin > x.ini ? `día ${x.ini}-${x.fin}` : `día ${x.ini}`));
    li.append(slot(x.img, "sm"), c, w);
    return li;
  }));
}

const CLAVE = "dst_dia";
const n = $("cal-n");
const pon = (v, guarda = true) => {
  const d = Math.min(9999, Math.max(1, Math.trunc(Number(v)) || 1));
  if (document.activeElement !== n || String(d) === n.value) n.value = d;
  if (guarda) try { localStorage.setItem(CLAVE, d); } catch { /* sin sitio */ }
  pinta(d);
};
n.addEventListener("input", () => { if (n.value) pon(n.value); });
n.addEventListener("change", () => { n.value = Math.min(9999, Math.max(1, Math.trunc(Number(n.value)) || 1)); pon(n.value); });
$("cal-menos").addEventListener("click", () => pon(Number(n.value) - 1));
$("cal-mas").addEventListener("click", () => pon(Number(n.value) + 1));
let guardado = 1;
try { guardado = localStorage.getItem(CLAVE) || 1; } catch { /* primer día */ }
pon(guardado, false);

/* Si has entrado en Tareas en vivo, el día de la partida llega solo. */
(async () => {
  let token = null;
  try { token = localStorage.getItem("dst_tareas_token"); } catch { /* sin sesión */ }
  if (!API_BASE || !token) return;
  try {
    const r = await fetch(`${API_BASE}/api/diary`, { headers: { Authorization: `Bearer ${token}` } });
    if (!r.ok) return;
    const { world } = await r.json();
    if (!world?.day) return;
    const b = $("cal-vivo");
    b.textContent = `Usar el día de la partida (${world.day})`;
    b.hidden = false;
    b.addEventListener("click", () => pon(world.day));
  } catch { /* sin conexión: se usa a mano */ }
})();
