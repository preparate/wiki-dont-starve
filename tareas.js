/* Tareas en vivo · habla con el servidor del grupo (tareas-config.js). */
import { API_BASE } from "./tareas-config.js";

const PHASES = [
  "Preparación", "Otoño: explorar y montar la base", "Invierno", "Cuevas y Ruinas (primavera)",
  "Verano", "Arsenal", "Cadena de sombra", "Jefe final",
];
const PHASE_ICONS = ["science-machine", "campfire", "deerclops", "thulecite", "antlion", "dragonfly", "ancient-fuelweaver", "shrouded-queen"];
const SEED = [
  [0, "Día 1: bajar 5 min a las cuevas y cruzar un agujero de gusano (probar mods)", "plugged-sinkhole"],
  [1, "Dar la vuelta al mundo por la costa y marcar los biomas", "sign"],
  [1, "Marcar beefalos, Pig King y entradas a cuevas", "beefalo"],
  [1, "Marcar el cofre del Terrarium (no abrir todavía)", "conspicuous-chest"],
  [1, "Marcar peligros: pantano, montículos de perros y Dragonfly", "hound-mound"],
  [1, "Elegir el sitio de la base", "campfire"],
  [1, "Science Machine y Alchemy Engine en la base", "alchemy-engine"],
  [1, "Lista de la compra: carbón para 2 Crock Pots", "crock-pot"],
  [1, "Engranajes para la primera Ice Box (mercader, tumbas o bolas de paja)", "gears"],
  [1, "4 secaderos (Drying Racks)", "drying-rack"],
  [1, "Storm Cellar en la base", "chest"],
  [1, "Trasplantar hierba, arbolitos y bayas a la base", "berries"],
  [1, "Miner Hat para cada jugador (luciérnagas)", "miner-hat"],
  [1, "Montar el huerto con una rotación de otoño", "garden-hoe"],
  [1, "Composting Bin junto al huerto", "composting-bin"],
  [1, "Atrapar un pájaro y hacer la jaula (Birdcage)", "birdcage"],
  [1, "Esquilar beefalos dormidos: lana para los chalecos", "beefalo-wool"],
  [1, "Thermal Stone para cada jugador", "thermal-stone"],
  [1, "Cazar koalefantes normales → Breezy Vest (abriga hasta el Puffy)", "breezy-vest"],
  [1, "Football Helmet + Log Suit para cada jugador", "football-helmet"],
  [1, "Casas de cerdo cerca de la base (piel de cerdo)", "pig-house"],
  [1, "Viaje a la isla lunar: piedrafruta y arbustos", "stone-fruit"],
  [1, "3 Telltale Hearts de reserva en un cofre", "telltale-heart"],
  [1, "Ice Box con comida para 10 días de invierno", "ice-box"],
  [2, "Cazar un koalefante de invierno → Puffy Vest", "puffy-vest"],
  [2, "Puffy Vest para cada jugador", "puffy-vest"],
  [2, "Cazar a MacTusk: colmillos para Walking Canes", "walrus-tusk"],
  [2, "Walking Cane para cada jugador", "walking-cane"],
  [2, "3-5 Booster Shots en un cofre (quitan la penalización de revivir)", "booster-shot"],
  [2, "Derrotar a Deerclops (≈ día 31)", "deerclops"],
  [2, "Huerto de invierno (Patata + Zanahoria + Ajo)", "potato"],
  [2, "Lightning Rods en la base antes de la primavera", "lightning-rod"],
  [2, "Umbrella para cada jugador antes del día 35", "umbrella"],
  [2, "Leña de reserva: 40 troncos en un cofre", "log"],
  [2, "Revisar que todos llevan Thermal Stone y materiales de hoguera", "campfire"],
  [2, "Marcar en el mapa los iglús de MacTusk", "walrus-camp"],
  [2, "Juntar seda para los Puffy Vest (8 por chaleco)", "silk"],
  [2, "Juntar lana de beefalo para los Puffy Vest (2 por chaleco)", "beefalo-wool"],
  [2, "Elegir y marcar dónde pelear con Deerclops, lejos de la base", "sign"],
  [2, "Ham Bat y armadura de repuesto para la pelea con Deerclops", "ham-bat"],
  [2, "Guardar semillas en la Ice Box: 8 de cada cultivo", "seeds"],
  [2, "Quitar con pala todas las malas hierbas del huerto", "weed"],
  [2, "Juntar 20 de estiércol dando bombillas a los cerdos", "manure"],
  [2, "Reserva de luz: 10 luciérnagas o bombillas en un cofre", "fireflies"],
  [3, "Base pequeña en las cuevas: fuego, cofre y Crock Pot", "crock-pot"],
  [3, "Encontrar y marcar las Ruinas", "thulecite"],
  [3, "Marcar el Atrium (portal antiguo)", "ancient-gateway"],
  [3, "Juntar 16 Fossil Fragments", ""],
  [3, "Thulecite y gemas de las estatuas antiguas", "ancient-statue"],
  [3, "Reparar la Ancient Pseudoscience Station", "ancient-pseudoscience-station"],
  [3, "Fabricar 2 Pick/Axe", "pick-axe"],
  [3, "Glass Cutter (vidrio lunar)", "glass-cutter"],
  [4, "Ice Flingomatic en la base antes del verano", "ice-flingomatic"],
  [4, "Derrotar al Antlion", "antlion"],
  [4, "Derrotar al Nightmare Werepig (Dreadstone)", ""],
  [5, "Derrotar a la Dragonfly (técnica de muros, nunca en verano)", "dragonfly"],
  [5, "Juntar las 6 gemas o el bastón lunar (plan B)", "purple-gem"],
  [5, "Fabricar la Iridescent Gem", "iridescent-gem"],
  [5, "Shadow Pieces en Luna Nueva (Knight, Bishop y Rook)", "marble"],
  [5, "Salt Box para la comida (el Bearger saquea los Ice Box)", "bearger"],
  [5, "Town Portals entre la base y las cuevas", ""],
  [5, "Magiluminescence", "magiluminescence"],
  [5, "2 Lazy Explorer", "lazy-explorer"],
  [5, "Thulecite Crown y Suit para los que pelean", "thulecite-suit"],
  [5, "Construir el barco y llevar cuerda de sobra", "boat"],
  [5, "Encontrar el remolino gigante del océano", "boat"],
  [5, "2-4 Weather Pains", "down-feather"],
  [5, "5 Telltale Hearts listos en un cofre", "telltale-heart"],
  [6, "Derrotar al Ancient Guardian (Ancient Key)", "ancient-key"],
  [6, "Derrotar al Ancient Fuelweaver (¡guardar el Thurible!)", "ancient-fuelweaver"],
  [6, "Entregar 5 Dreadstone a la mano (Beckoning Hand)", "dreadstone"],
  [6, "Conseguir la Keystone en el Sanctum", "iridescent-gem"],
  [6, "Shadowcraft Plinth", ""],
  [6, "Void Robe y Void Cowl para los que pelean", "void-robe"],
  [7, "Blighted Rock Master → Claw", "rock-lobster"],
  [7, "Blighted Hound Batilisk → Larynx", "hound"],
  [7, "Blighted Great Depths Worm → Guts", "depths-worm"],
  [7, "Derrotar a la Shrouded Queen y a la Umbral Abomination", "shrouded-queen"],
];

/* ───────────── utilidades ───────────── */
const $ = (id) => document.getElementById(id);
const toast = (m, k) => (window.toast ? window.toast(m, k) : console.log(m));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ICON_OK = /^[a-z0-9-]{1,40}$/;

function el(tag, props = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "class") n.className = v;
    else if (k === "style") n.style.cssText = v;
    else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) n.setAttribute(k, v === true ? "" : v);
  }
  for (const c of kids) if (c != null && c !== false && c !== "") n.append(c);
  return n;
}
const svg = (name) => {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("class", "ic"); s.setAttribute("aria-hidden", "true");
  const u = document.createElementNS("http://www.w3.org/2000/svg", "use");
  u.setAttribute("href", `#i-${name}`); s.append(u);
  return s;
};
function slot(icon, cls = "") {
  if (!icon || !ICON_OK.test(icon)) return el("div", { class: `slot empty ${cls}`, "aria-hidden": "true" });
  const img = el("img", { src: `img/${icon}.webp`, alt: "", loading: "lazy" });
  const s = el("div", { class: `slot ${cls}`, "aria-hidden": "true" }, img);
  img.onerror = () => { s.className = `slot empty ${cls}`; img.remove(); };
  return s;
}

/* ───────────── API ───────────── */
const TOKEN_KEY = "dst_tareas_token";
let token = localStorage.getItem(TOKEN_KEY);
let gen = 0;          // cambia al salir: corta los bucles de sondeo antiguos
let me = null;

class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }

async function api(method, path, body) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const res = await fetch(`${API_BASE}/api/${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  let data = {};
  try { data = await res.json(); } catch { /* sin cuerpo */ }
  if (res.status === 401 && path !== "login" && path !== "password") logout(false);
  if (!res.ok) throw new HttpError(res.status, data.error || "No se pudo.");
  return data;
}
/* Acción con aviso: si falla, sale un aviso rojo en vez de un alert. */
const run = (method, path, body, ok) =>
  api(method, path, body).then(() => { if (ok) toast(ok); return true; })
    .catch((e) => { toast(e instanceof HttpError ? e.message : "Sin conexión con el servidor.", "bad"); return false; });

function setToken(t) {
  token = t;
  if (t) localStorage.setItem(TOKEN_KEY, t); else localStorage.removeItem(TOKEN_KEY);
}

/* ───────────── vistas ───────────── */
const VIEWS = ["v-setup", "v-login", "v-pending", "v-app"];
const show = (id) => { for (const v of VIEWS) $(v).hidden = v !== id; };

async function logout(callServer = true) {
  gen++;
  if (callServer && token) api("POST", "logout").catch(() => {});
  setToken(null);
  me = null;
  renderWho();
  show("v-login");
}

if (!API_BASE) show("v-setup"); else boot();

async function boot() {
  if (!token) { show("v-login"); return; }
  try {
    const { me: m } = await api("GET", "me");
    enter(m);
  } catch {
    if (token) { show("v-login"); $("m-auth").textContent = "No se pudo conectar con el servidor."; }
  }
}

function enter(m) {
  me = m;
  const g = ++gen;
  renderWho();
  if (!m.approved) { show("v-pending"); waitApproval(g); return; }
  show("v-app");
  $("leader").hidden = !m.admin;
  $("b-new").hidden = !(m.admin || abierta);
  pollLoop(g);
}

async function waitApproval(g) {
  while (g === gen) {
    await sleep(6000);
    if (g !== gen) return;
    try {
      const { me: m } = await api("GET", "me");
      if (m.approved) { enter(m); toast("¡Ya estás dentro!"); return; }
    } catch { /* reintentar */ }
  }
}

/* ───────────── entrar / crear cuenta ───────────── */
let mode = "in";
function setMode(m) {
  mode = m;
  $("tab-in").setAttribute("aria-selected", String(m === "in"));
  $("tab-up").setAttribute("aria-selected", String(m === "up"));
  const f = $("f-auth");
  $("code-wrap").hidden = m !== "up";
  f.code.required = m === "up";
  f.pass.autocomplete = m === "up" ? "new-password" : "current-password";
  $("b-auth").textContent = m === "up" ? "Crear cuenta" : "Entrar";
  $("m-auth").textContent = "";
}
$("tab-in").addEventListener("click", () => setMode("in"));
$("tab-up").addEventListener("click", () => setMode("up"));

$("f-auth").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.currentTarget;
  const msg = $("m-auth");
  msg.textContent = "";
  $("b-auth").disabled = true;
  try {
    const body = { nick: f.nick.value.trim(), password: f.pass.value };
    if (mode === "up") body.code = f.code.value.trim();
    const r = await api("POST", mode === "up" ? "register" : "login", body);
    setToken(r.token);
    f.pass.value = "";
    enter(r.me);
  } catch (err) {
    msg.textContent = err instanceof HttpError ? err.message : "No se pudo conectar con el servidor.";
  } finally {
    $("b-auth").disabled = false;
  }
});

function renderWho() {
  const w = $("who");
  w.replaceChildren();
  if (!me) return;
  w.append(
    el("span", {}, "Conectado como ", el("b", {}, me.nick), me.admin ? " · líder" : ""),
    el("button", { type: "button", class: "btn small secondary", onclick: () => askPassword(null) }, svg("key"), "Contraseña"),
    el("button", { type: "button", class: "btn small secondary", onclick: () => logout() }, svg("logout"), "Salir"),
  );
}

/* ───────────── diálogos ───────────── */
function confirmBox(title, text, okLabel = "Borrar", danger = true) {
  const d = $("d-confirm");
  $("d-confirm-t").textContent = title;
  $("d-confirm-p").textContent = text;
  const ok = $("d-confirm-ok");
  ok.textContent = okLabel;
  ok.className = `btn ${danger ? "danger" : "primary"}`;
  d.returnValue = "";
  d.showModal();
  return new Promise((res) => d.addEventListener("close", () => res(d.returnValue === "ok"), { once: true }));
}

/* Contraseña: target null = la mía; un miembro = el líder le pone una nueva. */
let passTarget = null;
function askPassword(member) {
  passTarget = member;
  const f = $("f-pass");
  f.reset();
  $("d-pass-t").textContent = member ? `Contraseña nueva para ${member.nick}` : "Cambiar tu contraseña";
  $("d-pass-p").textContent = member ? "Se cerrará su sesión en todos lados. Pásale la nueva por Discord." : "";
  $("d-pass-p").hidden = !member;
  $("old-wrap").hidden = !!member;
  f.old.required = !member;
  $("d-pass").showModal();
}
$("f-pass").addEventListener("submit", async (e) => {
  if (e.submitter?.value !== "ok") return;
  e.preventDefault();
  const f = e.currentTarget;
  const ok = passTarget
    ? await run("POST", `members/${passTarget.id}/password`, { password: f.new.value }, `Contraseña de ${passTarget.nick} cambiada.`)
    : await run("POST", "password", { old: f.old.value, new: f.new.value }, "Contraseña cambiada.");
  if (ok) $("d-pass").close();
});

/* Nueva tarea / editar tarea (el líder, todas; cada uno, las suyas) */
let editing = null;
const fTask = $("f-task");
fTask.phase.append(...PHASES.map((n, i) => el("option", { value: String(i) }, `F${i} · ${n}`)));
const prevImg = fTask.querySelector(".iconprev img");
const updPrev = () => {
  const v = fTask.icon.value.trim();
  prevImg.hidden = !ICON_OK.test(v);
  if (!prevImg.hidden) prevImg.src = `img/${v}.webp`;
};
prevImg.onerror = () => { prevImg.hidden = true; };
fTask.icon.addEventListener("input", updPrev);

function openTask(t) {
  editing = t;
  fTask.reset();
  $("d-task-t").textContent = t ? "Editar tarea" : "Nueva tarea";
  fTask.title.value = t?.title ?? "";
  fTask.phase.value = String(t?.phase ?? lastPhase ?? (ahora >= 0 ? ahora : 2));
  fTask.icon.value = t?.icon ?? "";
  updPrev();
  $("d-task").showModal();
}
let lastPhase = null;
$("b-new").addEventListener("click", () => openTask(null));
fTask.addEventListener("submit", async (e) => {
  if (e.submitter?.value !== "ok") return;
  e.preventDefault();
  const body = { title: fTask.title.value.trim(), phase: Number(fTask.phase.value), icon: fTask.icon.value.trim() };
  lastPhase = body.phase;
  const ok = editing
    ? await run("PATCH", `tasks/${editing.id}`, body, "Tarea guardada.")
    : await run("POST", "tasks", body, "Tarea añadida.");
  if (ok) $("d-task").close();
});

/* Lista vacía: se carga todo el plan. Si ya hay tareas: solo las que falten de la fase en la que estáis. */
const faltan = () => {
  const hay = new Set(tasks.map((t) => t.title.toLowerCase()));
  return tasks.length ? SEED.filter(([p, t]) => p === ahora && !hay.has(t.toLowerCase())) : SEED;
};
$("b-seed").addEventListener("click", async () => {
  const lista = faltan(), todo = !tasks.length;
  const texto = todo ? `Se añadirán ${lista.length} tareas, repartidas por fases.`
    : `Se añaden ${lista.length} y no se toca ninguna de las que ya hay: ${lista.map((x) => x[1]).join(" · ")}`;
  if (!await confirmBox(todo ? "Cargar las tareas del plan" : `Tareas del plan: ${PHASES[ahora]}`, texto, "Añadir", false)) return;
  run("POST", "tasks/seed", { tasks: lista, merge: !todo }, "Tareas añadidas.");
});

/* Fase en la que está el grupo: la marca el líder y sale la primera para todos. */
const selAhora = $("s-now");
selAhora.append(el("option", { value: "" }, "Sin marcar"), ...PHASES.map((n, i) => el("option", { value: String(i) }, `F${i} · ${n}`)));
selAhora.addEventListener("change", async () => {
  const v = selAhora.value;
  if (!await run("POST", "phase", { phase: v === "" ? null : Number(v) }, "Fase cambiada para todos.")) selAhora.value = ahora >= 0 ? String(ahora) : "";
});

/* ───────────── filtros (se recuerdan en este navegador) ───────────── */
let filter = localStorage.getItem("dst_tareas_filtro") || "all";
const hideBox = $("c-hide");
hideBox.checked = localStorage.getItem("dst_tareas_ocultar") === "1";
function syncFilters() {
  for (const c of $("filters").querySelectorAll(".chip")) c.setAttribute("aria-pressed", String(c.dataset.f === filter));
  $("list").classList.toggle("hide-done", hideBox.checked);
}
$("filters").addEventListener("click", (e) => {
  const c = e.target.closest(".chip");
  if (!c) return;
  filter = c.dataset.f;
  localStorage.setItem("dst_tareas_filtro", filter);
  syncFilters(); renderTasks();
});
hideBox.addEventListener("change", () => {
  localStorage.setItem("dst_tareas_ocultar", hideBox.checked ? "1" : "0");
  syncFilters(); renderTasks();
});
syncFilters();

/* ───────────── lista en vivo (long-poll) ───────────── */
let tasks = [];
let members = [];
let abierta = false;   // el servidor deja crear tareas a cualquier miembro
let ahora = -1;        // fase marcada por el líder (-1 = ninguna)
let dirty = false;

async function pollLoop(g) {
  let v = 0;
  while (g === gen) {
    try {
      const r = await api("GET", `state?v=${v}`);
      if (g !== gen) return;
      $("offline").hidden = true;
      v = r.v;
      if (r.changed) {
        tasks = r.tasks;
        members = r.members || [];
        abierta = !!r.open;
        ahora = r.now ?? -1;
        $("b-new").hidden = !(me.admin || abierta);
        $("now-wrap").hidden = !abierta;
        if (r.me) {
          const wasAdmin = me.admin;
          me = r.me; renderWho();
          if (me.admin !== wasAdmin) { enter(me); return; }
        }
        render();
      }
    } catch (err) {
      if (g !== gen) return;
      if (err instanceof HttpError && err.status === 403) { enter({ ...me, approved: false }); return; }
      $("offline").hidden = false;
      await sleep(4000);
    }
  }
}

/* Si hay un menú «⋯» o un diálogo abierto, esperamos: no movemos nada bajo el dedo. */
const busy = () => document.querySelector(".more-panel:popover-open, dialog.box[open]");
function render() {
  if (busy()) { dirty = true; return; }
  dirty = false;
  renderTasks();
  if (me.admin) { 
    renderMembers();
    selAhora.value = ahora >= 0 ? String(ahora) : "";
    const n = faltan().length;
    $("b-seed").hidden = !n || (tasks.length > 0 && !abierta);
    $("b-seed").textContent = tasks.length ? `Añadir ${n} del plan (F${ahora})` : "Cargar las tareas del plan";
  }
}
const later = () => { if (dirty) setTimeout(render, 0); };
document.addEventListener("toggle", (e) => { if (e.target.classList?.contains("more-panel") && e.newState === "closed") later(); }, true);
for (const d of document.querySelectorAll("dialog.box")) d.addEventListener("close", later);

function statusBadge(t, mine) {
  if (t.status === "free") return el("span", { class: "badge free" }, "Libre");
  if (t.status === "taken") return el("span", { class: "badge taken" }, mine ? "Estás tú con ella" : `${t.by ?? "Alguien"} está con ella`);
  return el("span", { class: "badge done" }, `Hecha por ${t.by ?? "alguien"}`);
}

function renderTasks() {
  if (!me) return;
  const byPhase = new Map();
  for (const t of tasks) {
    if (!byPhase.has(t.phase)) byPhase.set(t.phase, []);
    byPhase.get(t.phase).push(t);
  }
  const out = [];
  for (const p of [...byPhase.keys()].sort((a, b) => (b === ahora) - (a === ahora) || a - b)) {
    const all = byPhase.get(p);
    const done = all.filter((t) => t.status === "done").length;
    const visible = all.filter((t) =>
      (filter === "all" || (filter === "mine" ? t.byId === me.id : t.status === "free")) &&
      !(hideBox.checked && t.status === "done"));
    if (!visible.length) continue;
    const pct = Math.round((done / all.length) * 100);
    out.push(el("section", { class: "phase-block", "aria-labelledby": `ph-${p}` },
      el("div", { class: "phase-head" },
        el("div", { style: "display:flex;align-items:center;gap:.7rem" }, slot(PHASE_ICONS[p], "sm"), el("h2", { id: `ph-${p}` }, `F${p} · ${PHASES[p] ?? ""}`), p === ahora && el("span", { class: "gtag ok" }, "Ahora")),
        el("div", { class: "meta" }, `${done}/${all.length} hechas`,
          el("div", { class: "bar", role: "img", "aria-label": `${pct} % hecho` }, el("i", { style: `--p:${pct}%` })))),
      el("ul", { class: "tasks" }, ...visible.map((t) => taskItem(t, all.indexOf(t), all.length)))));
  }
  if (!out.length) {
    const msg = !tasks.length
      ? (me.admin ? "No hay tareas todavía. Pulsa «Cargar las tareas del plan» arriba." : "Todavía no hay tareas. El líder las cargará pronto.")
      : filter === "mine" ? "No tienes ninguna tarea. Mira las libres y quédate una."
      : filter === "free" ? "No queda ninguna tarea libre. ¡Buen trabajo!"
      : "No hay nada que mostrar con este filtro.";
    out.push(el("p", { class: "empty" }, msg));
  }
  $("list").replaceChildren(...out);
}

function taskItem(t, idx, count) {
  const mine = t.byId === me.id;
  const canOwn = mine || me.admin;
  const canEdit = me.admin || (abierta && t.madeId === me.id && (t.status === "free" || mine));
  const act = (what, ok) => run("POST", `tasks/${t.id}/${what}`, undefined, ok);

  let main = el("span");
  if (t.status === "free") {
    main = el("button", { type: "button", class: "btn small primary main-act", onclick: () => act("take", "Es tuya. ¡A por ella!") }, svg("hand"), "Me la quedo");
  } else if (t.status === "taken" && canOwn) {
    main = el("button", { type: "button", class: "btn small primary main-act", onclick: () => act("done", "¡Hecha!") }, svg("check"), "Hecha");
  }

  /* Menú «⋯»: botones dentro de un popover, sin role=menu. */
  const items = [];
  const item = (icon, label, fn, extra = {}) => el("button", { type: "button", ...extra, onclick: (e) => { e.currentTarget.closest(".more-panel").hidePopover(); fn(); } }, svg(icon), label);
  if (t.status === "free") items.push(item("check", "Marcar como hecha", () => act("done", "¡Hecha!")));
  if (t.status === "taken" && canOwn) items.push(item("undo", "Soltar (que la coja otro)", () => act("release", "Tarea libre otra vez.")));
  if (t.status === "done" && canOwn) items.push(item("undo", "Deshacer (no estaba hecha)", () => act("release", "Vuelve a estar libre.")));
  if (canEdit) {
    if (items.length) items.push(el("hr"));
    const mv = (dir) => run("POST", `tasks/${t.id}/move`, { dir });
    items.push(item("edit", "Editar", () => openTask(t)));
    if (me.admin) items.push(
      item("up", "Subir", () => mv(-1), { disabled: idx === 0 }),
      item("down", "Bajar", () => mv(1), { disabled: idx === count - 1 }));
    items.push(
      el("hr"),
      item("trash", "Borrar…", async () => {
        if (await confirmBox("¿Borrar esta tarea?", `«${t.title}» desaparece para todos.`)) run("DELETE", `tasks/${t.id}`, undefined, "Tarea borrada.");
      }, { class: "danger" }),
    );
  }
  let more = el("span");
  if (items.length) {
    const id = `more-${t.id}`;
    const panel = el("div", { class: "more-panel", id, popover: "auto", style: `position-anchor:--m${t.id}` }, ...items);
    const trigger = el("button", { type: "button", class: "icon-btn more", popovertarget: id, "aria-label": `Más opciones: ${t.title}`, style: `anchor-name:--m${t.id}` }, svg("more"));
    more = el("div", { class: "more" }, trigger, panel);
  }

  return el("li", { class: `task ${t.status}${mine && t.status === "taken" ? " mine" : ""}` },
    slot(t.icon, "sm"),
    el("div", { class: "info" }, el("span", { class: "t" }, t.title),
      el("div", { class: "meta-t" }, statusBadge(t, mine), t.made && el("span", { class: "made" }, t.madeId === me.id ? "La creaste tú" : `Idea de ${t.made}`))),
    main, more);
}

/* ───────────── panel del líder ───────────── */
function renderMembers() {
  const pend = members.filter((m) => !m.approved);
  const ok = members.filter((m) => m.approved);
  const count = $("pending-count");
  count.hidden = !pend.length;
  count.textContent = pend.length ? `${pend.length} esperando` : "";
  if (pend.length) $("leader").open = true;

  $("pending").replaceChildren(...(pend.length ? pend.map((m) => el("li", {},
    el("b", {}, m.nick),
    el("button", { type: "button", class: "btn small primary", onclick: () => run("POST", `members/${m.id}/approve`, undefined, `${m.nick} aprobado.`) }, svg("check"), "Aprobar"),
    el("button", { type: "button", class: "btn small secondary", onclick: async () => {
      if (await confirmBox(`¿Rechazar a ${m.nick}?`, "Se borra su cuenta. Si era alguien del grupo, puede volver a registrarse.", "Rechazar")) run("DELETE", `members/${m.id}`, undefined, "Rechazado.");
    } }, "Rechazar"),
  )) : [el("li", { class: "muted" }, "Nadie esperando.")]));

  $("members").replaceChildren(...ok.map((m) => el("li", {},
    el("b", {}, m.nick, m.admin ? el("span", { class: "muted" }, " · líder") : ""),
    el("button", { type: "button", class: "btn small secondary", onclick: () => askPassword(m) }, svg("key"), "Nueva contraseña"),
    m.id === me.id ? null : el("button", { type: "button", class: "btn small secondary", onclick: async () => {
      if (await confirmBox(`¿Quitar a ${m.nick} del grupo?`, "Sus tareas en curso quedan libres.", "Quitar")) run("DELETE", `members/${m.id}`, undefined, `${m.nick} ya no está en el grupo.`);
    } }, "Quitar"),
  )));
}
