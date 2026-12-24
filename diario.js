/* Diario de la partida: día, muertes (llegan solas), jefes caídos y momentos. Usa la cuenta de Tareas en vivo. */
import { API_BASE } from "./tareas-config.js";

const $ = (id) => document.getElementById(id);
const toast = (m, k) => window.toast?.(m, k);
const crea = (tag, cls, ...hijos) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...hijos.filter((h) => h != null && h !== "")); return e; };
const ICONO_OK = /^[a-z0-9-]{1,40}$/;
const slot = (i, cls = "") => {
  const s = crea("div", `slot ${cls}`); s.setAttribute("aria-hidden", "true");
  if (i && ICONO_OK.test(i)) { const m = document.createElement("img"); m.src = `img/${i}.webp`; m.alt = ""; m.loading = "lazy"; s.append(m); }
  return s;
};
const plano = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const EST = { autumn: ["Otoño", "berries"], winter: ["Invierno", "puffy-vest"], spring: ["Primavera", "umbrella"], summer: ["Verano", "ice-flingomatic"] };

let token = null;
try { token = localStorage.getItem("dst_tareas_token"); } catch { /* sin sesión */ }
const VISTAS = ["d-login", "d-error", "d-app"];
const ver = (id) => VISTAS.forEach((v) => { $(v).hidden = v !== id; });

class ErrorApi extends Error { constructor(estado, msg) { super(msg); this.estado = estado; } }
async function api(metodo, ruta, cuerpo) {
  const headers = { Authorization: `Bearer ${token}` };
  if (cuerpo) headers["Content-Type"] = "application/json";
  const r = await fetch(`${API_BASE}/api/${ruta}`, { method: metodo, headers, body: cuerpo && JSON.stringify(cuerpo) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new ErrorApi(r.status, d.error || "No se pudo.");
  return d;
}
const accion = async (fn, bien) => {
  try { await fn(); if (bien) toast(bien); await carga(); return true; }
  catch (e) { toast(e instanceof ErrorApi ? e.message : "Sin conexión con el servidor.", "bad"); return false; }
};

/* ── Icono de cada causa: sale del diccionario (nombres en español y en inglés) ── */
const CAUSAS = new Map(Object.entries({
  oscuridad: "lantern", darkness: "lantern", charlie: "lantern", inanicion: "hunger-meter", starvation: "hunger-meter",
  congelacion: "ice", freezing: "ice", sobrecalentamiento: "fire", overheating: "fire", fuego: "fire", fire: "fire",
}));
await new Promise((ok) => {
  const s = document.createElement("script");
  s.src = "buscar-indice.js"; s.onload = s.onerror = ok; document.head.append(s);
});
for (const x of window.DST_INDICE?.d || []) for (const n of [x.t, x.s]) if (n && !CAUSAS.has(plano(n))) CAUSAS.set(plano(n), x.i);
const iconoCausa = (c) => CAUSAS.get(plano(c)) || "ghost-wilson";

/* ── Fechas ── */
const hace = (ts) => {
  const m = Math.max(0, Math.round((Date.now() / 1000 - ts) / 60));
  if (m < 1) return "ahora mismo";
  if (m < 60) return `hace ${m} min`;
  if (m < 48 * 60) return `hace ${Math.round(m / 60)} h`;
  return new Date(ts * 1000).toLocaleDateString("es", { day: "numeric", month: "short" });
};
const cuando = (x) => (x.day ? `Día ${x.day} · ${hace(x.ts)}` : hace(x.ts));

/* ── Pintar ── */
let datos = null, firma = "", todasMuertes = false;
const fotos = new Map();

function pintaMundo({ world: w, deaths }) {
  const dato = (icono, grande, chico) => crea("div", "dato", slot(icono), crea("div", "", crea("b", "", String(grande)), crea("span", "", chico)));
  const [est, ico] = EST[w?.season] || ["", "compass"];
  const ult = deaths.at(-1);
  $("d-mundo").replaceChildren(
    dato(ico, w ? `Día ${w.day}` : "—", w ? [est, w.left ? `quedan ${w.left} días` : ""].filter(Boolean).join(" · ") : "El contador aún no ha mandado nada"),
    dato("ghost-wilson", deaths.length, deaths.length === 1 ? "muerte en total" : "muertes en total"),
    dato("telltale-heart", ult ? hace(ult.ts).replace(/^hace /, "") : "¡Cero!", ult ? "desde el último accidente" : "Nadie ha muerto todavía"),
  );
}

function pintaMuertes({ deaths, me }) {
  const por = new Map();
  for (const d of deaths) {
    const p = por.get(d.player) || { n: 0, c: new Map() };
    p.n++; p.c.set(d.cause, (p.c.get(d.cause) || 0) + 1); por.set(d.player, p);
  }
  const rank = [...por].sort((a, b) => b[1].n - a[1].n || a[0].localeCompare(b[0]));
  const max = rank[0]?.[1].n || 1;
  $("d-rank").replaceChildren(...rank.map(([nombre, p]) => {
    const [causa, n] = [...p.c].sort((a, b) => b[1] - a[1])[0];
    const barra = crea("i"); barra.style.inlineSize = `${(p.n / max) * 100}%`;
    return crea("li", "", slot(iconoCausa(causa), "sm"),
      crea("div", "", crea("b", "", nombre), crea("span", "muted", n > 1 ? `Su especialidad: ${causa} (${n} veces)` : `La última vez: ${[...p.c.keys()].at(-1)}`), crea("div", "barra", barra)),
      crea("strong", "", String(p.n)));
  }));
  if (!rank.length) $("d-rank").replaceChildren(crea("li", "empty", "Nadie ha muerto todavía. Que dure."));
  const lista = [...deaths].reverse();
  $("d-ultimas").replaceChildren(...lista.slice(0, todasMuertes ? 500 : 8).map((d) => {
    const li = crea("li", "", slot(iconoCausa(d.cause), "sm"), crea("span", "", crea("b", "", d.player), " ← ", d.cause), crea("small", "muted", cuando(d)));
    if (me.admin) {
      const b = crea("button", "btn small secondary", "Quitar"); b.type = "button"; b.setAttribute("aria-label", `Quitar la muerte de ${d.player} por ${d.cause}`);
      b.addEventListener("click", () => { if (confirm(`¿Quitar del contador la muerte de ${d.player} (${d.cause})?`)) accion(() => api("DELETE", `diary/deaths/${d.id}`), "Quitada."); });
      li.append(b);
    }
    return li;
  }));
  $("d-mas").hidden = lista.length <= 8;
  $("d-mas").textContent = todasMuertes ? "Ver menos" : `Ver las ${lista.length}`;
}

function pintaJefes({ entries }) {
  const caidos = new Map(entries.filter((e) => e.kind === "boss").map((e) => [e.icon, e]));
  document.querySelectorAll("#d-jefes button").forEach((b) => {
    const e = caidos.get(b.dataset.i);
    b.classList.toggle("caido", !!e);
    b.querySelector("small").textContent = e ? (e.day ? `Día ${e.day}` : "Caído") : "Pendiente";
    b.setAttribute("aria-pressed", String(!!e));
  });
  $("d-jefes-n").textContent = `${document.querySelectorAll("#d-jefes .caido").length} de ${document.querySelectorAll("#d-jefes button").length}`;
}

async function ponFoto(img, id) {
  try {
    if (!fotos.has(id)) fotos.set(id, api("GET", `diary/photo/${id}`).then((r) => r.photo));
    const src = await fotos.get(id);
    if (/^data:image\/(webp|jpeg);base64,/.test(src)) img.src = src;
  } catch { fotos.delete(id); img.remove(); }
}
const alVer = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { alVer.unobserve(e.target); ponFoto(e.target, Number(e.target.dataset.id)); } }), { rootMargin: "300px" });

function pintaMomentos({ entries, me }) {
  $("d-momentos").replaceChildren(...entries.map((e) => {
    const art = crea("article", `momento ${e.kind}`);
    const cab = crea("header", "", e.icon ? slot(e.icon, "sm") : null, crea("div", "", crea("b", "", e.by_nick || "Alguien"), crea("small", "muted", cuando(e))));
    if (me.admin || e.by_id === me.id) {
      const b = crea("button", "btn small secondary", "Borrar"); b.type = "button";
      b.addEventListener("click", () => { if (confirm("¿Borrar esto del diario?")) accion(() => api("DELETE", `diary/entries/${e.id}`), "Borrado."); });
      cab.append(b);
    }
    art.append(cab, crea("p", "", e.text));
    if (e.photo) { const im = document.createElement("img"); im.alt = `Captura: ${e.text}`; im.dataset.id = e.id; im.className = "foto"; art.append(im); alVer.observe(im); }
    return art;
  }));
  if (!entries.length) $("d-momentos").replaceChildren(crea("p", "empty", "Todavía no hay nada. Escribe el primer momento."));
}

function pinta() {
  pintaMundo(datos); pintaMuertes(datos); pintaJefes(datos); pintaMomentos(datos);
}

/* ── Cargar y refrescar ── */
async function carga() {
  const d = await api("GET", "diary");
  const f = JSON.stringify(d);
  datos = d;
  if (f !== firma) { firma = f; pinta(); } else pintaMundo(d);
  ver("d-app");
}
async function arranca() {
  if (!API_BASE || !token) { ver("d-login"); return; }
  try { await carga(); } catch (e) {
    if (e instanceof ErrorApi && (e.estado === 401 || e.estado === 403)) { ver("d-login"); return; }
    $("d-error-t").textContent = e instanceof ErrorApi && e.estado === 404 ? "El diario todavía no está activado en el servidor." : "No se pudo conectar con el servidor.";
    if (!datos) ver("d-error");
  }
}
$("d-reintentar").addEventListener("click", arranca);
$("d-mas").addEventListener("click", () => { todasMuertes = !todasMuertes; pintaMuertes(datos); });
setInterval(() => { if (!document.hidden && datos) arranca(); }, 30000);
document.addEventListener("visibilitychange", () => { if (!document.hidden && datos) arranca(); });

/* ── Marcar un jefe ── */
$("d-jefes").addEventListener("click", (ev) => {
  const b = ev.target.closest("button");
  if (!b || !datos) return;
  const e = datos.entries.find((x) => x.kind === "boss" && x.icon === b.dataset.i);
  if (e) { if (confirm(`${b.dataset.n} ya está marcado como caído. ¿Desmarcarlo?`)) accion(() => api("DELETE", `diary/entries/${e.id}`), "Desmarcado."); return; }
  if (confirm(`¿Ha caído ${b.dataset.n}?`)) accion(() => api("POST", "diary/entries", { kind: "boss", icon: b.dataset.i, text: `¡Ha caído ${b.dataset.n}!` }), "¡Bien hecho!");
});

/* ── Escribir un momento, con captura si quieres ── */
let foto = null;
const f = $("d-form"), previa = $("d-previa");
const quitaFoto = () => { foto = null; f.foto.value = ""; previa.hidden = true; previa.removeAttribute("src"); $("d-quitar").hidden = true; };
async function encoge(archivo) {
  const bmp = await createImageBitmap(archivo);
  for (const [lado, calidad] of [[1280, 0.8], [1280, 0.6], [960, 0.6], [720, 0.5]]) {
    const k = Math.min(1, lado / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(bmp.width * k)); c.height = Math.max(1, Math.round(bmp.height * k));
    const g = c.getContext("2d"); g.fillStyle = "#000"; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height);
    let url = c.toDataURL("image/webp", calidad);
    if (!url.startsWith("data:image/webp")) url = c.toDataURL("image/jpeg", calidad);   // Safari
    if (url.length < 600 * 1024) return url;
  }
  throw new Error("grande");
}
f.foto.addEventListener("change", async () => {
  const a = f.foto.files[0];
  if (!a) return;
  try { foto = await encoge(a); previa.src = foto; previa.hidden = false; $("d-quitar").hidden = false; }
  catch { quitaFoto(); toast("Esa imagen no se puede usar.", "bad"); }
});
$("d-quitar").addEventListener("click", quitaFoto);
f.addEventListener("submit", async (e) => {
  e.preventDefault();
  const b = f.querySelector("[type=submit]");
  b.disabled = true;
  if (await accion(() => api("POST", "diary/entries", { kind: "note", text: f.texto.value.trim(), ...(foto ? { photo: foto } : {}) }), "Guardado en el diario.")) { f.texto.value = ""; quitaFoto(); }
  b.disabled = false;
});

arranca();
