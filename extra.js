/* Listas para marcar: <div class="ticks" data-ticks="clave">. Se guardan en este navegador. */
document.querySelectorAll("[data-ticks]").forEach((caja) => {
  const clave = `dst_lista_${caja.dataset.ticks}`;
  const cajas = [...caja.querySelectorAll("input[data-k]")];
  const estado = caja.querySelector(".ticks-n");
  let hechos = [];
  try { hechos = JSON.parse(localStorage.getItem(clave)) || []; } catch { /* lista vacía */ }
  const cuenta = () => { const n = cajas.filter((c) => c.checked).length; estado.textContent = n === cajas.length ? "¡Todo listo!" : `${n} de ${cajas.length}`; caja.classList.toggle("lista", n === cajas.length); };
  const guarda = () => { try { localStorage.setItem(clave, JSON.stringify(cajas.filter((c) => c.checked).map((c) => c.dataset.k))); } catch { /* sin sitio */ } cuenta(); };
  cajas.forEach((c) => { c.checked = hechos.includes(c.dataset.k); c.addEventListener("change", guarda); });
  caja.querySelector("[data-reset]").addEventListener("click", () => { cajas.forEach((c) => { c.checked = false; }); guarda(); });
  cuenta();
});
