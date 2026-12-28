// ===== Inglés: camino por unidades, lecciones estilo Memrise y repaso inteligente =====
// Cada lección enseña 5 palabras o frases y las repite hasta que cada una salga bien 3 veces.
// Después pasan al repaso de inglés (vuelven en 1, 3, 7… días). La flor tiene 6 pétalos:
// cada error en una lección quita uno y vuelve uno cada 30 minutos (o al terminar un repaso).
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const mezclar = (l) => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
function aviso(t, ms) { const a = $("aviso"); a.textContent = t; a.classList.add("ver"); clearTimeout(a._t); a._t = setTimeout(() => a.classList.remove("ver"), ms || 2500); }
const fecha = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const hoy = () => fecha(new Date());
const enDias = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return fecha(d); };
const PETALOS = 6, PERIODO = 30 * 60 * 1000;
const INTERVALOS = [1, 1, 3, 7, 14, 30, 60, 120];

// ---------------------------------------------------------------
//  Datos (con sincronización, como los otros juegos)
// ---------------------------------------------------------------
const CLAVE = "miDiario.ingles";
const leerLS = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
let datos = leerLS(CLAVE, { regs: {}, pend: {} });
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch (e) {} };
const reg = (k) => { const r = datos.regs[k]; return r && !r.borrado ? r : null; };
function poner(k, r) { r = Object.assign({}, r); r.t = Date.now(); datos.regs[k] = r; datos.pend[k] = r; guardar(); programarSync(); }
let timerSync = 0, subiendo = false;
function programarSync() { clearTimeout(timerSync); timerSync = setTimeout(sincronizar, 1500); }
async function sincronizar() {
  if (typeof Nube === "undefined" || !Nube.activa || !Nube.activa() || subiendo) return;
  subiendo = true;
  const enviados = Object.assign({}, datos.pend);
  try {
    const r = await Nube.llamar("ingles.sincronizar", { regs: enviados });
    Object.keys(enviados).forEach(id => { if (datos.pend[id] && datos.pend[id].t === enviados[id].t) delete datos.pend[id]; });
    Object.entries(r.regs || {}).forEach(([id, x]) => { if (!datos.pend[id]) datos.regs[id] = x; });
    guardar();
    if (vista === "camino") pintarCamino();
  } catch (e) {}
  finally { subiendo = false; }
}

// Escena de una palabra: dibujo de vector si existe; si no, sus emojis (unidades aún sin dibujar)
const tieneEscena = (it) => (typeof Escenas !== "undefined" && Escenas.tiene(it.id)) || !!it.e;
function escenaDe(it, grande) {
  if (typeof Escenas !== "undefined" && Escenas.tiene(it.id)) return `<div class="en-escena dib${grande ? " grande" : ""}">${Escenas.svg(it.id)}</div>`;
  return it.e ? `<div class="en-escena${grande ? " grande" : ""}">${esc(it.e)}</div>` : "";
}
// ---------- Cuqui, el panda que da la lección ----------
const CUQUI = ["serio", "feliz", "triste", "pensando", "audifonos", "celebrando", "leyendo", "durmiendo"];
const CARA_EJ = { escuchar: "audifonos", dictado: "audifonos", hablar: "audifonos", escribir: "pensando", completar: "pensando", ordenar: "pensando" };
CUQUI.forEach(c => { const i = new Image(); i.src = `icons/cuqui-${c}.png`; });   // precargar las caras
// ---------- Ropa de Cuqui (tienda) ----------
// Cada prenda es un PNG transparente con el mismo encuadre que las caras; solo se pone en las caras donde calza.
// «poses»: caras con una versión propia de la prenda (ajustada a esa pose).
// Una prenda puede venir en colores: el primero viene con la prenda; los demás se compran aparte.
const ROPA = [
  { id: "tiara", n: "Tiara", c: 20, zona: "cabeza", caras: ["serio", "feliz", "triste", "pensando", "audifonos", "juegos", "leyendo", "celebrando", "durmiendo"],
    poses: ["serio", "feliz", "triste", "pensando", "audifonos", "juegos", "leyendo", "celebrando", "durmiendo"], colores: [{ id: "oro", n: "Dorada", c: 0, hex: "#f1cf7a" }] },
  { id: "vestido", n: "Vestido", c: 150, zona: "cuerpo", caras: ["serio", "feliz", "triste", "audifonos", "pensando", "juegos", "leyendo"], poses: ["pensando", "juegos", "leyendo"],
    colores: [{ id: "rosa", n: "Rosa", c: 0, hex: "#f2a9bd" }, { id: "celeste", n: "Celeste", c: 20, hex: "#a9cdf0" }, { id: "lila", n: "Lila", c: 20, hex: "#c7b0ec" }, { id: "amarillo", n: "Amarillo", c: 20, hex: "#f5e08f" }] }
];
const V_ROPA = "?v=6";
const imgRopa = (r, col, cara) => `icons/ropa-${r.id}-${col}${r.poses.includes(cara) ? "-" + cara : ""}.png${V_ROPA}`;
const tieneRopa = (id) => compras("ropa:" + id) > 0;
const tieneColor = (r, col) => tieneRopa(r.id) && (r.colores[0].id === col || compras("ropa:" + r.id + ":" + col) > 0);
// Lo que lleva puesto Cuqui, por zona: { cuerpo: "vestido:celeste", cabeza: "tiara:oro" }
// (antes se guardaba una sola prenda en «ropa» y «color»)
function puestoGuardado() {
  const q = reg("cq") || {};
  const z = Object.assign({}, q.z || {});
  if (!q.z && q.ropa) z.cuerpo = q.ropa + ":" + (q.color || "");
  return z;
}
// la ropa puesta (solo lo que tienes; si no, Cuqui sale como siempre), de abajo hacia arriba
function ropasPuestas() {
  const z = puestoGuardado();
  return ["cuerpo", "cabeza"].map(zona => {
    const [id, c] = String(z[zona] || "").split(":");
    const r = ROPA.find(x => x.id === id && x.zona === zona); if (!r) return null;
    const col = r.colores.some(x => x.id === c) ? c : r.colores[0].id;
    return tieneColor(r, col) ? { r, col } : null;
  }).filter(Boolean);
}
const llevaPuesta = (r, col) => ropasPuestas().some(p => p.r.id === r.id && (!col || p.col === col));
const ropaCache = {};   // "vestido:celeste+tiara:oro:feliz" → imagen ya armada (data URL)
const claveRopa = (ps, cara) => ps.filter(p => p.r.caras.includes(cara)).map(p => p.r.id + ":" + p.col).join("+") + ":" + cara;
function armarRopa() {
  const ps = ropasPuestas();
  if (!ps.length) return Promise.resolve();
  const cargar = (src) => new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = src; });
  const caras = [...new Set(ps.flatMap(p => p.r.caras))];
  return Promise.all(caras.map(c => {
    const k = claveRopa(ps, c), capas = ps.filter(p => p.r.caras.includes(c));
    if (ropaCache[k]) return null;
    return Promise.all([cargar(`icons/cuqui-${c}.png`)].concat(capas.map(p => cargar(imgRopa(p.r, p.col, c))))).then(([base, ...imgs]) => {
      const cv = document.createElement("canvas"); cv.width = base.naturalWidth; cv.height = base.naturalHeight;
      const cx = cv.getContext("2d"); cx.drawImage(base, 0, 0);
      const lado = Math.min(cv.width, cv.height);
      imgs.forEach(capa => cx.drawImage(capa, (cv.width - lado) / 2, 0, lado, lado));
      ropaCache[k] = cv.toDataURL("image/png");
    }).catch(() => {});
  })).then(() => document.querySelectorAll("img.en-cuqui[data-cara]").forEach(i => { i.src = cuquiSrc(i.dataset.cara); }));
}
function cuquiSrc(cara) { const ps = ropasPuestas(), k = claveRopa(ps, cara); return (!k.startsWith(":") && ropaCache[k]) || `icons/cuqui-${cara}.png`; }
const cuquiImg = (cara, clase, id) => `<img ${id ? `id="${id}" ` : ""}class="en-cuqui ${clase || ""}" data-cara="${cara}" src="${cuquiSrc(cara)}" alt="Cuqui">`;
armarRopa();
// En los ejercicios sin dibujo, Cuqui hace la pregunta con un globo de diálogo
function ponerCuqui() {
  const c = $("lec-cuerpo");
  const e = c.querySelector(".en-etq");
  if ($("cq") || !e || e.querySelector(".en-cuqui")) return;
  if (c.querySelector(".en-escena")) { e.insertAdjacentHTML("afterbegin", cuquiImg("pensando", "chico")); e.classList.add("con-cq"); return; }   // con escena: chiquito junto a la pregunta
  const cara = ses && ses.tipo === "bonus" ? "leyendo" : (CARA_EJ[ses && ses.actual && ses.actual.tipo] || "serio");
  e.outerHTML = `<div class="en-cq-fila">${cuquiImg(cara, "", "cq")}<div class="en-cq-globo">${e.innerHTML}</div></div>`;
}
// Al responder: cambia de cara (o aparece chiquito en la barra de abajo si había dibujo)
function reaccionCuqui(cara) {
  const q = $("cq");
  if (q) { q.src = cuquiSrc(cara); q.dataset.cara = cara; q.classList.remove("salta"); void q.offsetWidth; q.classList.add("salta"); return ""; }
  return cuquiImg(cara, "mini");
}
// Todas las palabras, con su unidad y lección
const ITEMS = {};
INGLES.forEach(u => u.lecciones.forEach(l => l.items.forEach(it => { ITEMS[it.id] = Object.assign({ u: u.id, l: l.id }, it); })));
// Pares de gramática (uno por par de frases): también entran al repaso
const GITEMS = {};
INGLES.forEach(u => (u.gram ? u.gram.pares : []).forEach(par => { GITEMS["g-" + par.id] = { id: "g-" + par.id, gram: true, u: u.id, par, en: par.a.en, es: "" }; }));
const itemDe = (id) => ITEMS[id] || GITEMS[id];

// ---------- Flor (vidas) ----------
function flor() {
  const f = reg("flor") || { p: PETALOS, b: Date.now() };
  const ganados = Math.floor((Date.now() - f.b) / PERIODO);
  return { p: Math.min(PETALOS, f.p + ganados), b: f.b, ganados };
}
function cambiarFlor(delta) {
  const f = flor();
  const p = Math.max(0, Math.min(PETALOS, f.p + delta));
  // la cuenta de 30 minutos sigue donde iba (o parte ahora, si la flor estaba completa)
  const b = f.p >= PETALOS ? Date.now() : f.b + f.ganados * PERIODO;
  poner("flor", { p, b });
  pintarStats();
}
function proximoPetalo() { const f = flor(); if (f.p >= PETALOS) return 0; return PERIODO - ((Date.now() - f.b) % PERIODO); }
function svgFlor(p, tam) {
  let h = `<svg viewBox="-32 -32 64 64" width="${tam}" height="${tam}" aria-hidden="true">`;
  for (let i = 0; i < PETALOS; i++) {
    const lleno = i < p;
    h += `<ellipse cx="0" cy="-16" rx="8" ry="13" transform="rotate(${i * 60})" ${lleno ? 'fill="var(--en-petalo)"' : 'fill="none" stroke="var(--r-mu)" stroke-opacity=".45" stroke-width="1.6" stroke-dasharray="2 3"'}/>`;
  }
  return h + '<circle r="7" fill="#f2c94c"/></svg>';
}

// ---------- Gemas y racha ----------
// Gemas: las ganadas menos las gastadas en la tienda (cada compra queda como «s:…» con su costo)
function gemasGanadas() { return Object.entries(datos.regs).reduce((a, [k, r]) => a + (r && !r.borrado && /^(l|b|r|d|g|dl|m):/.test(k) ? (r.g || 0) : 0), 0); }
function gemasGastadas() { return Object.entries(datos.regs).reduce((a, [k, r]) => a + (r && !r.borrado && k.startsWith("s:") ? (r.c || 0) : 0), 0); }
function gemas() { return Math.max(0, gemasGanadas() - gemasGastadas()); }
function sumarDia(lecciones, g, repaso) {
  const k = "d:" + hoy(), d = reg(k) || { n: 0, g: 0 };
  poner(k, { n: (d.n || 0) + lecciones, g: (d.g || 0) + g, rep: !!(d.rep || repaso) });
}
// Primero el repaso: si hay repasos pendientes y hoy no has hecho ninguna sesión, el camino espera
const repasoHoy = () => !!(reg("d:" + hoy()) || {}).rep;
const caminoEnEspera = () => !repasoHoy() && pendientesRepaso().length > 0;
// Racha: días seguidos con lección. Un día congelado (🧊) no suma, pero mantiene la racha.
const diaReal = (f) => { const d = reg("d:" + f); return !!(d && d.n > 0); };
const diaCongelado = (f) => !!reg("z:" + f);
function racha() {
  const d = new Date();
  const hoyOk = diaReal(fecha(d));
  if (!hoyOk) d.setDate(d.getDate() - 1);
  let n = 0;
  for (;;) { const f = fecha(d); if (diaReal(f)) n++; else if (!diaCongelado(f)) break; d.setDate(d.getDate() - 1); }
  return { n, hoyOk };
}

// ---------- Tienda ----------
const TIENDA = { cong: { c: 50, n: "Congelador de racha" }, p1: { c: 10, n: "1 pétalo" }, flor: { c: 30, n: "Flor completa" } };
const MAX_CONG = 2;
function compras(it) { return Object.entries(datos.regs).filter(([k, r]) => k.startsWith("s:") && r && !r.borrado && r.it === it).length; }
const congUsados = () => Object.keys(datos.regs).filter(k => k.startsWith("z:") && reg(k)).length;
const congeladores = () => Math.max(0, compras("cong") - congUsados());
// Al abrir: si faltaste 1 o 2 días (sin contar hoy) y tienes congeladores para todos, se usan solos.
// Si faltaste más días de los que alcanzas a cubrir, no se gastan (la racha ya se cortó).
function aplicarCongeladores() {
  const d = new Date(); d.setDate(d.getDate() - 1);
  const faltas = [];
  for (let i = 0; i <= MAX_CONG; i++) {
    const f = fecha(d);
    if (diaReal(f) || diaCongelado(f)) break;
    faltas.push(f); d.setDate(d.getDate() - 1);
  }
  const antes = fecha(d);
  if (!faltas.length || faltas.length > MAX_CONG || faltas.length > congeladores()) return 0;
  if (!diaReal(antes) && !diaCongelado(antes)) return 0;   // no había racha que cuidar
  faltas.forEach(f => poner("z:" + f, { u: 1 }));
  return faltas.length;
}
function comprar(it) {
  const t = TIENDA[it];
  if (gemas() < t.c) { aviso(`Te faltan ${t.c - gemas()} gemas 💎`); return; }
  if (it === "cong" && congeladores() >= MAX_CONG) { aviso(`Puedes tener máximo ${MAX_CONG} congeladores`); return; }
  if (it !== "cong" && flor().p >= PETALOS) { aviso("Tu flor ya está completa 🌸"); return; }
  poner("s:" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), { it, c: t.c });
  if (it === "p1") cambiarFlor(+1);
  if (it === "flor") cambiarFlor(PETALOS);
  pintarStats();
  aviso(it === "cong" ? "¡Listo! Congelador guardado 🧊" : it === "p1" ? "¡Un pétalo más! 🌸" : "¡Flor completa! 🌸", 2600);
  pintarTienda();
}
function pintarTienda() {
  const g = gemas(), f = flor(), cg = congeladores(), falta = PETALOS - f.p;
  const usados = Object.keys(datos.regs).filter(k => k.startsWith("z:") && reg(k)).map(k => k.slice(2)).sort().reverse().slice(0, 3);
  const fila = (it, ic, titulo, desc, extra, puede, motivo) => `<div class="en-ti"><span class="en-ti-ic">${ic}</span><span class="en-ti-txt"><b>${titulo}</b><small>${desc}</small>${extra ? `<em>${extra}</em>` : ""}</span>
    <button class="en-ti-btn" data-it="${it}" ${puede ? "" : "disabled"} aria-label="${esc(titulo)}, ${TIENDA[it].c} gemas">${TIENDA[it].c} 💎</button>${!puede && motivo ? `<small class="en-ti-mot">${motivo}</small>` : ""}</div>`;
  const puestas = ropasPuestas();
  const ropa = ROPA.map(r => {
    const pu = puestas.find(p => p.r.id === r.id);
    const ver = verColor[r.id] || (pu ? pu.col : r.colores[0].id);
    const col = r.colores.find(c => c.id === ver), tiene = tieneRopa(r.id), tc = tieneColor(r, ver);
    const lleva = !!(pu && pu.col === ver);
    let btn;
    if (!tiene) btn = `<button class="en-ti-btn" data-ropa="${r.id}" data-col="${ver}" ${g >= r.c ? "" : "disabled"}>Comprar · ${r.c} 💎</button>${g < r.c ? `<small class="en-ti-mot">Te faltan ${r.c - g}</small>` : ""}${ver !== r.colores[0].id ? `<small class="en-ti-mot">Incluye el color ${esc(r.colores[0].n.toLowerCase())}; ${esc(col.n.toLowerCase())} se compra después (${col.c} 💎)</small>` : ""}`;
    else if (!tc) btn = `<button class="en-ti-btn" data-color="${r.id}" data-col="${ver}" ${g >= col.c ? "" : "disabled"}>Comprar · ${col.c} 💎</button>${g < col.c ? `<small class="en-ti-mot">Te faltan ${col.c - g}</small>` : ""}`;
    else btn = `<button class="en-ti-btn ${lleva ? "sec" : ""}" data-poner="${lleva ? "" : r.id}" data-quitar="${r.id}" data-col="${ver}">${lleva ? "Quitársela" : "Ponérsela"}</button>`;
    return `<div class="en-ropa${lleva ? " puesta" : ""}"><div class="en-ropa-ver"><img src="icons/cuqui-serio.png" alt=""><img src="${imgRopa(r, ver, "serio")}" alt=""></div>
      <b>${esc(r.n)}${r.colores.length > 1 ? " " + esc(col.n.toLowerCase()) : ""}</b><small>${!tiene ? (r.colores.length > 1 ? `${r.c} 💎 con el color ${esc(r.colores[0].n.toLowerCase())}` : `${r.c} 💎`) : tc ? (lleva ? "Puesta" : "Es tuya") : `Color extra · ${col.c} 💎`}</small>
      <div class="en-ropa-cols" role="group" aria-label="Colores"${r.colores.length > 1 ? "" : " hidden"}>${r.colores.map(c => `<button class="en-ropa-col${c.id === ver ? " activo" : ""}" data-ver="${r.id}" data-col="${c.id}" style="--c:${c.hex}" aria-label="${esc(c.n)}${tieneColor(r, c.id) ? " (tuyo)" : ""}" aria-pressed="${c.id === ver}">${tieneColor(r, c.id) ? "✓" : ""}</button>`).join("")}</div>
      ${btn}</div>`;
  }).join("");
  $("v-tienda").innerHTML = `
    <div class="en-ti-cab">${cuquiImg("feliz", "en-ti-cq")}<div><b>Tienda</b><small>Tienes <b>${g}</b> gemas 💎</small></div></div>
    <p class="en-ti-sec">Ayudas</p>
    <div class="en-ti-caja">
    ${fila("cong", "🧊", "Congelador de racha", "Si un día no haces lección, se usa solo y tu racha no se corta (el día congelado no suma).", `Tienes ${cg} de ${MAX_CONG}${usados.length ? " · usados: " + usados.map(x => x.split("-").reverse().slice(0, 2).join("/")).join(", ") : ""}`, g >= 50 && cg < MAX_CONG, cg >= MAX_CONG ? "Ya tienes el máximo" : g < 50 ? `Te faltan ${50 - g}` : "")}
    ${fila("p1", "🌸", "1 pétalo", "Un pétalo para tu flor, ahora mismo.", `Tu flor: ${f.p}/${PETALOS}`, g >= 10 && falta > 0, falta <= 0 ? "Flor completa" : g < 10 ? `Te faltan ${10 - g}` : "")}
    ${fila("flor", "🌺", "Flor completa", "Vuelven todos los pétalos de una vez.", falta > 0 && falta <= 2 ? `Te ${falta === 1 ? "falta 1 pétalo" : "faltan 2 pétalos"}: te conviene comprarlos sueltos` : "", g >= 30 && falta > 0, falta <= 0 ? "Flor completa" : g < 30 ? `Te faltan ${30 - g}` : "")}
    </div>
    <p class="en-ti-sec">Ropa de Cuqui</p>
    <div class="en-ropas">${ropa}</div>
    <p class="en-nota">Puede llevar algo en la cabeza y algo en el cuerpo a la vez. El vestido se ve cuando Cuqui está sentado (serio, feliz, triste, pensando, con audífonos, jugando y leyendo); la tiara, en todas sus poses.</p>
    <p class="en-nota">Ganas gemas en las lecciones, el bonus, los repasos y el memorice.</p>`;
  const v = $("v-tienda");
  v.querySelectorAll(".en-ti-btn[data-it]").forEach(b => b.addEventListener("click", () => comprar(b.dataset.it)));
  v.querySelectorAll("[data-ropa]").forEach(b => b.addEventListener("click", () => comprarRopa(b.dataset.ropa, null, b.dataset.col)));
  v.querySelectorAll("[data-color]").forEach(b => b.addEventListener("click", () => comprarRopa(b.dataset.color, b.dataset.col, b.dataset.col)));
  v.querySelectorAll("[data-poner]").forEach(b => b.addEventListener("click", () => ponerRopa(b.dataset.poner || b.dataset.quitar, b.dataset.col, !b.dataset.poner)));
  v.querySelectorAll("[data-ver]").forEach(b => b.addEventListener("click", () => { verColor[b.dataset.ver] = b.dataset.col; pintarTienda(); }));
}
const verColor = {};   // color que estás mirando en la tienda, por prenda
// comprar la prenda (con su primer color) o un color extra; después se la pone a Cuqui
function comprarRopa(id, color, ponerCol) {
  const r = ROPA.find(x => x.id === id);
  const costo = color ? r.colores.find(c => c.id === color).c : r.c;
  if (gemas() < costo) { aviso(`Te faltan ${costo - gemas()} gemas 💎`); return; }
  poner("s:" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), { it: "ropa:" + id + (color ? ":" + color : ""), c: costo });
  pintarStats();
  const col = tieneColor(r, ponerCol) ? ponerCol : r.colores[0].id;
  verColor[id] = col;
  ponerRopa(id, col);
}
// poner (o quitar) una prenda en su zona, sin tocar la otra zona
function ponerRopa(id, col, quitar) {
  const r = ROPA.find(x => x.id === id); if (!r) return;
  const z = puestoGuardado();
  if (quitar) { delete z[r.zona]; if (col) verColor[r.id] = col; } else z[r.zona] = r.id + ":" + (col || r.colores[0].id);
  poner("cq", { z });
  document.querySelectorAll("img.en-cuqui[data-cara]").forEach(i => { i.src = cuquiSrc(i.dataset.cara); });
  pintarTienda();
  const nombre = r.n.toLowerCase() + (r.colores.length > 1 ? " " + r.colores.find(c => c.id === (col || r.colores[0].id)).n.toLowerCase() : "");
  armarRopa().then(() => { if (vista === "tienda") pintarTienda(); aviso(quitar ? `Cuqui se sacó ${r.zona === "cabeza" ? "la" : "el"} ${r.n.toLowerCase()}` : `¡Cuqui estrena ${r.zona === "cabeza" ? "su" : "su"} ${nombre}! 💕`, 2400); });
}
function abrirTienda() { cerrarHoja(); if (vista === "tienda") pintarTienda(); else ir("tienda"); }
function pintarStats() {
  const r = racha(), f = flor();
  $("st-racha").innerHTML = `<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-9.2A4 4 0 0 1 12 8.6a4 4 0 0 1 7 2.2C19 15.6 12 20 12 20z" fill="${r.hoyOk ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>${r.n}`;
  $("st-gemas").innerHTML = `<svg viewBox="0 0 24 24"><path d="M6 4h12l3 5-9 11L3 9z" fill="currentColor" opacity=".9"/><path d="M3 9h18M9 4l3 16 3-16" stroke="rgba(255,255,255,.55)" stroke-width="1.2" fill="none"/></svg>${gemas()}`;
  $("st-flor").innerHTML = svgFlor(f.p, 26) + f.p;
  const mf = $("lec-flor"); if (mf) mf.innerHTML = svgFlor(f.p, 24);
}
$("st-flor").addEventListener("click", () => {
  const f = flor(), ms = proximoPetalo();
  aviso(f.p >= PETALOS ? "Tu flor está completa 🌸" : `Tienes ${f.p} de 6 pétalos. El próximo vuelve en ${Math.ceil(ms / 60000)} min (o al terminar un repaso).`, 3500);
});
$("st-racha").addEventListener("click", () => { const r = racha(), cg = congeladores(); aviso((r.hoyOk ? `¡Racha de ${r.n} días! Hoy ya cumpliste ♥` : `Racha: ${r.n} días. Completa una lección hoy para sumar ♥`) + (cg ? ` · 🧊 ${cg}` : ""), 3200); });
$("st-gemas").addEventListener("click", abrirTienda);

// ---------- Repaso inteligente ----------
function registrar(id, acerto) {
  const e = Object.assign({ nv: 0, ok: 0, mal: 0, ini: hoy() }, reg("w:" + id) || {});
  delete e.t;
  if (acerto) { e.ok++; e.nv = Math.min(INTERVALOS.length - 1, e.nv + 1); }
  else { e.mal++; e.nv = Math.max(1, e.nv - 2); }
  e.prox = enDias(acerto ? INTERVALOS[e.nv] : 1);
  poner("w:" + id, e);
}
const pendientesRepaso = () => Object.keys(ITEMS).concat(Object.keys(GITEMS)).filter(id => { const e = reg("w:" + id); return e && e.prox <= hoy(); });

// ---------------------------------------------------------------
//  Voz: escuchar (voz del celular) y hablar (micrófono)
// ---------------------------------------------------------------
let vozEn = null, vocesEn = [];
function elegirVoz() {
  const v = (speechSynthesis.getVoices ? speechSynthesis.getVoices() : []);
  vozEn = v.find(x => /en[-_]US/i.test(x.lang)) || v.find(x => /^en/i.test(x.lang)) || null;
  vocesEn = v.filter(x => /^en/i.test(x.lang));
}
if (window.speechSynthesis) { elegirVoz(); speechSynthesis.onvoiceschanged = elegirVoz; }
function decir(t, lento, quien, alTerminar) {
  if (!window.speechSynthesis) { aviso("Este navegador no puede leer en voz alta"); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t.replace(/…/g, "..."));
  u.lang = "en-US"; if (vozEn) u.voice = vozEn;
  u.rate = lento ? .62 : .92;
  // en los diálogos, cada persona con su voz (si el celular tiene más de una) y un tono distinto
  if (quien) {
    const otras = vocesEn.filter(x => x !== vozEn);
    if (quien === "b" && otras.length) u.voice = otras.find(x => /en[-_]US/i.test(x.lang)) || otras[0];
    u.pitch = quien === "a" ? .85 : 1.2;
  }
  if (alTerminar) u.onend = alTerminar;
  speechSynthesis.speak(u);
}
const Reconoce = window.SpeechRecognition || window.webkitSpeechRecognition;
const puedeHablar = () => !!Reconoce && navigator.onLine && localStorage.getItem("miDiario.ingles.sinHablar") !== "1";
const puedeEscuchar = () => !!window.speechSynthesis;

// ---------------------------------------------------------------
//  Camino
// ---------------------------------------------------------------
let vista = "camino";
function mostrar(v) {
  vista = v;
  document.querySelectorAll(".vista").forEach(s => s.hidden = s.id !== "v-" + v);
  document.body.classList.toggle("en-modo-lec", v === "leccion");
  if (v === "camino") pintarCamino();
  if (v === "memo" && window.Memo) Memo.mazos();
  if (v === "tienda") pintarTienda();
  if (v === "memojuego" && window.Memo) Memo.juego();
  window.scrollTo(0, v === "camino" ? (window._scrollCamino || 0) : 0);
}
function ir(v) { history.pushState({ v }, "", "#" + v); mostrar(v); }
window.addEventListener("popstate", (e) => {
  const v = (e.state && e.state.v) || "camino";
  if (vista === "leccion" && v !== "leccion" && ses && !ses.terminada && !confirm("¿Salir de la lección? Se pierde el avance de esta lección.")) { history.pushState({ v: "leccion" }, "", "#leccion"); return; }
  if (v !== "leccion") { ses = null; speechSynthesis && speechSynthesis.cancel(); }
  mostrar(v === "leccion" && !ses ? "camino" : v);
});
$("btn-atras").addEventListener("click", () => { if (vista === "camino") location.href = "juegos.html"; else history.back(); });
$("lec-salir").addEventListener("click", () => history.back());

// Orden de las estaciones: lecciones 1-5, el bonus (al lado de la 4) y el repaso de la unidad
function estaciones() {
  const l = [];
  INGLES.forEach(u => {
    u.lecciones.forEach((le, i) => {
      l.push({ tipo: "lec", u, le, i, k: "l:" + le.id });
      if (i === 2 && u.gram) l.push({ tipo: "gram", u, k: "g:" + u.id });
    });
    if (u.dialogo) l.push({ tipo: "dial", u, k: "dl:" + u.id });
    l.push({ tipo: "rev", u, k: "r:" + u.id });
  });
  return l;
}
function estado(est, todas) {
  const hecho = !!reg(est.k);
  if (hecho) return "hecho";
  const i = todas.indexOf(est);
  if (i === 0) return "actual";
  const prev = todas[i - 1];
  return reg(prev.k) ? "actual" : "bloq";
}
const OFFSETS = [0, 62, 88, 62, 0, -62, -88, -62];
function pintarCamino() {
  pintarStats();
  const pend = pendientesRepaso().length;
  $("repaso-sub").textContent = pend ? `${pend} para repasar hoy · te devuelve un pétalo 🌸` : "Al día. Lo que aprendas en las lecciones aparecerá aquí.";
  $("btn-repaso").classList.toggle("vacio", !pend);
  const zz = $("btn-repaso").querySelector(".en-cuqui"); if (zz) zz.remove();
  if (!pend) $("btn-repaso").insertAdjacentHTML("afterbegin", cuquiImg("durmiendo", "repaso"));
  const todas = estaciones();
  const espera = caminoEnEspera();
  $("btn-repaso").classList.toggle("urgente", espera);
  const cont = $("camino-lista");
  cont.innerHTML = "";
  let n = 0, actualEl = null;
  INGLES.forEach((u, ui) => {
    const cab = document.createElement("div");
    cab.className = "en-unidad";
    cab.innerHTML = `<small>Unidad ${ui + 1} · ${esc(u.cat)}</small><b>${esc(u.n)}</b>`;
    cont.appendChild(cab);
    const pista = document.createElement("div");
    pista.className = "en-pista";
    const mias = todas.filter(e => e.u === u);
    const alto = 96, ancho = 340;
    const pts = mias.map((e, i) => [ancho / 2 + OFFSETS[(n + i) % OFFSETS.length], 50 + i * alto]);
    // línea que une las estaciones (menta lo recorrido, gris lo que falta)
    let svg = `<svg class="en-linea" viewBox="0 0 ${ancho} ${pts.length * alto + 10}" preserveAspectRatio="xMidYMin meet" aria-hidden="true">`;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], my = (y0 + y1) / 2;
      const hecho = estado(mias[i - 1], todas) === "hecho";
      svg += `<path d="M${x0} ${y0} C ${x0} ${my}, ${x1} ${my}, ${x1} ${y1}" fill="none" stroke="${hecho ? "var(--en-menta)" : "var(--r-s1)"}" stroke-width="12" stroke-linecap="round"/>`;
    }
    // el bonus va al costado de la lección 4, unido con puntitos
    const p4 = pts[mias.findIndex(e => e.tipo === "lec" && e.i === 3)], bx = p4[0] + (p4[0] > ancho / 2 ? -96 : 96);
    svg += `<path d="M${p4[0]} ${p4[1]} L ${bx} ${p4[1]}" stroke="var(--r-s1)" stroke-width="6" stroke-dasharray="2 10" stroke-linecap="round"/>`;
    svg += "</svg>";
    pista.innerHTML = svg;
    pista.style.height = (pts.length * alto + 10) + "px";
    mias.forEach((e, i) => {
      const st = estado(e, todas);
      const b = document.createElement("button");
      b.className = `en-est ${st} ${e.tipo}`;
      b.style.left = (pts[i][0] / ancho * 100) + "%"; b.style.top = pts[i][1] + "px";
      b.innerHTML = e.tipo === "dial" ? '<svg viewBox="0 0 24 24"><path d="M4 6h11a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H9l-4 3v-3H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"/><path d="M19 9h1a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-1v2l-3-2"/></svg>'
        : e.tipo === "rev" ? '<svg viewBox="0 0 24 24"><path d="M5 12a7 7 0 0 1 12-5l2 2M19 12a7 7 0 0 1-12 5l-2-2"/><path d="M19 4v5h-5M5 20v-5h5"/></svg>'
        : st === "hecho" ? '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
        : st === "actual" ? '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>'
        : '<svg viewBox="0 0 24 24"><rect x="6" y="11" width="12" height="9" rx="2"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/></svg>';
      b.setAttribute("aria-label", e.tipo === "rev" ? "Repaso de la unidad" : e.tipo === "gram" ? "Gramática" : e.tipo === "dial" ? "Diálogo" : `Lección ${e.i + 1}: ${e.le.n}`);
      b.addEventListener("click", () => abrirEstacion(e, st));
      pista.appendChild(b);
      if (st === "actual") { actualEl = b; if (espera) b.classList.add("espera"); }
    });
    const bonusOk = !!reg("b:" + u.id), bonusAbierto = !!reg("l:" + u.lecciones[2].id);
    const bb = document.createElement("button");
    bb.className = "en-est bonus " + (bonusOk ? "hecho" : bonusAbierto ? "abierto" : "bloq");
    bb.style.left = (bx / ancho * 100) + "%"; bb.style.top = p4[1] + "px";
    bb.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8z" fill="currentColor"/></svg>';
    bb.setAttribute("aria-label", "Bonus bíblico");
    bb.addEventListener("click", () => abrirBonus(u, bonusOk, bonusAbierto));
    pista.appendChild(bb);
    cont.appendChild(pista);
    n += mias.length;
  });
  cont.insertAdjacentHTML("beforeend", `<div class="en-mas">${cuquiImg("celebrando", "chico")}<p>Al final del camino: 10 unidades, ${INGLES.reduce((a, u) => a + u.lecciones.reduce((b, l) => b + l.items.length, 0), 0)} palabras y frases. ¡Sigue repasando para no olvidarlas!</p></div>`);
  if (actualEl && !window._scrollCamino && !espera) setTimeout(() => { const r = actualEl.getBoundingClientRect(); if (r.bottom > innerHeight - 40) actualEl.scrollIntoView({ block: "center" }); }, 250);
  if (espera) window.scrollTo(0, 0);
}
window.addEventListener("scroll", () => { if (vista === "camino") window._scrollCamino = scrollY; }, { passive: true });

// ---------- Hoja de una estación ----------
function abrirHoja(html) { $("hoja-est").innerHTML = '<div class="hoja-asa"></div>' + html; $("velo").hidden = false; $("hoja-est").hidden = false; }
function cerrarHoja() { $("velo").hidden = true; $("hoja-est").hidden = true; }
$("velo").addEventListener("click", cerrarHoja);
$("hoja-est").addEventListener("click", (e) => { if (e.target.closest("[data-tienda]")) abrirTienda(); });
function sinPetalosHtml() {
  return `<div class="en-sinflor">${cuquiImg("durmiendo", "")}<p class="en-nota">Tu flor no tiene pétalos 🥀. Vuelve uno en ${Math.ceil(proximoPetalo() / 60000)} min, o haz el repaso para recuperar uno ahora.${gemas() >= TIENDA.p1.c ? ' También puedes <button class="en-link en-link-in" data-tienda>comprar pétalos con tus gemas</button>.' : ""}</p></div>`;
}
function abrirEstacion(e, st) {
  if (st === "bloq") { aviso("Primero completa la estación anterior 🔒"); return; }
  if (st === "actual" && caminoEnEspera()) {
    const n = pendientesRepaso().length;
    abrirHoja(`<div class="en-sinflor">${cuquiImg("pensando", "")}<p class="en-nota"><b>Primero el repaso de hoy.</b> Tienes ${n} ${n === 1 ? "pendiente" : "pendientes"}. Al terminar una sesión de repaso se abre el camino${n > 20 ? " (repasas 20 y el resto queda para después)" : ""}.</p></div>
      <button id="est-rep" class="en-btn">Ir al repaso</button>`);
    $("est-rep").addEventListener("click", () => { cerrarHoja(); $("btn-repaso").click(); });
    return;
  }
  const sinFlor = flor().p === 0;
  if (e.tipo === "dial") {
    const d = e.u.dialogo;
    abrirHoja(`<p class="en-hoja-sub">Unidad ${INGLES.indexOf(e.u) + 1} · Diálogo</p><p class="hoja-titulo">${esc(d.n)}</p>
      <p class="en-nota">Escucha la conversación entre ${esc(d.personas.a)} y ${esc(d.personas.b)}, responde preguntas sobre lo que pasó, completa algunas líneas y di una en voz alta.</p>
      ${sinFlor ? sinPetalosHtml() : ""}
      <button id="est-ir" class="en-btn dial" ${sinFlor ? "disabled" : ""}>${st === "hecho" ? "Practicar de nuevo" : "Empezar"}</button>
      ${sinFlor ? '<button id="est-rep" class="en-btn sec">Ir al repaso</button>' : ""}`);
    if (!sinFlor) $("est-ir").addEventListener("click", () => { cerrarHoja(); empezarDialogo(e.u, st === "hecho"); });
  } else if (e.tipo === "gram") {
    abrirHoja(`<p class="en-hoja-sub">Unidad ${INGLES.indexOf(e.u) + 1} · Gramática</p><p class="hoja-titulo">Descubre la diferencia</p>
      <p class="en-nota">Frases casi iguales. Mira bien la escena: solo una calza.</p>
      ${sinFlor ? sinPetalosHtml() : ""}
      <button id="est-ir" class="en-btn gram" ${sinFlor ? "disabled" : ""}>${st === "hecho" ? "Practicar de nuevo" : "Empezar"}</button>
      ${sinFlor ? '<button id="est-rep" class="en-btn sec">Ir al repaso</button>' : ""}`);
    if (!sinFlor) $("est-ir").addEventListener("click", () => { cerrarHoja(); empezarGramatica(e.u, st === "hecho"); });
  } else if (e.tipo === "lec") {
    abrirHoja(`<p class="en-hoja-sub">Unidad ${INGLES.indexOf(e.u) + 1} · Lección ${e.i + 1}</p><p class="hoja-titulo">${esc(e.le.n)}</p>
      <div class="en-prev">${e.le.items.map(it => `<span>${tieneEscena(it) && !Escenas.tiene(it.id) ? esc(it.e) + " " : ""}${esc(it.en)}</span>`).join("")}</div>
      ${sinFlor ? sinPetalosHtml() : ""}
      <button id="est-ir" class="en-btn" ${sinFlor ? "disabled" : ""}>${st === "hecho" ? "Practicar de nuevo" : "Empezar"}</button>
      ${sinFlor ? '<button id="est-rep" class="en-btn sec">Ir al repaso</button>' : ""}`);
    if (!sinFlor) $("est-ir").addEventListener("click", () => { cerrarHoja(); empezarLeccion(e.le, st === "hecho"); });
  } else {
    const items = e.u.lecciones.flatMap(l => l.items);
    abrirHoja(`<p class="en-hoja-sub">Unidad ${INGLES.indexOf(e.u) + 1}</p><p class="hoja-titulo">Repaso de la unidad</p>
      <p class="en-nota">Repasa lo más importante de «${esc(e.u.n)}» con ejercicios más difíciles. Al terminarla, se abre la siguiente unidad.</p>
      ${sinFlor ? sinPetalosHtml() : ""}
      <button id="est-ir" class="en-btn" ${sinFlor ? "disabled" : ""}>${st === "hecho" ? "Repasar de nuevo" : "Empezar"}</button>
      ${sinFlor ? '<button id="est-rep" class="en-btn sec">Ir al repaso</button>' : ""}`);
    if (!sinFlor) $("est-ir").addEventListener("click", () => { cerrarHoja(); empezarRepasoUnidad(e.u, items, st === "hecho"); });
  }
  const r = $("est-rep"); if (r) r.addEventListener("click", () => { cerrarHoja(); $("btn-repaso").click(); });
}

// ---------------------------------------------------------------
//  Sesiones: lección, repaso de unidad, repaso diario y bonus
// ---------------------------------------------------------------
let ses = null;
// tipos de ejercicio según cuántas veces ya acertaste ese ítem en la sesión
function tiposPara(it, c) {
  const l = [];
  if (c === 0) { if (tieneEscena(it)) l.push("escena"); l.push("en_es"); }
  else if (c === 1) { if (puedeEscuchar()) l.push("escuchar"); l.push("es_en"); if (huecoDe(it) != null || (it.xs || []).some(x => huecoDe(Object.assign({}, it, { x })) != null)) l.push("completar"); }
  else { l.push("escribir"); l.push("ordenar"); if (puedeHablar()) l.push("hablar"); if (puedeEscuchar()) l.push("dictado"); }
  return l;
}
function empezarLeccion(le, repetida) {
  ses = { tipo: "lec", le, items: le.items.slice(), aciertos: {}, errores: 0, ultimo: null, repetida, fase: "intro", intro: 0, pasos: 0 };
  le.items.forEach(it => ses.aciertos[it.id] = 0);
  ses.total = le.items.length * 3 + 1;   // +1: el ejercicio de parejas
  ir("leccion");
  pintarStats();
  paso();
}
function empezarRepasoUnidad(u, items, repetida) {
  const elegidos = mezclar(items).slice(0, 15);
  ses = { tipo: "rev", u, cola: elegidos.map(it => ({ it, t: mezclar(["escribir", "ordenar", "completar", "es_en", puedeHablar() ? "hablar" : "dictado"].filter(t => t !== "completar" || huecoDe(it)))[0] })), i: 0, errores: 0, buenas: 0, repetida };
  ses.cola.unshift({ t: "parejas", items: mezclar(items).slice(0, 5) });
  ses.total = ses.cola.length;
  ir("leccion"); pintarStats(); paso();
}
function empezarGramatica(u, repetida) {
  const pares = mezclar(u.gram.pares), lado = {};
  pares.forEach(p => lado[p.id] = Math.random() < .5 ? "a" : "b");
  const it = (p) => GITEMS["g-" + p.id];
  const cola = mezclar(pares.map(p => ({ it: it(p), t: "cual_" + lado[p.id] })))
    .concat(mezclar(pares.map(p => ({ it: it(p), t: "unir" }))))
    .concat(mezclar(pares.map(p => ({ it: it(p), t: "cual_" + (lado[p.id] === "a" ? "b" : "a") }))));
  ses = { tipo: "gram", u, cola, i: 0, errores: 0, buenas: 0, repetida, total: cola.length };
  ir("leccion"); pintarStats(); paso();
}
$("btn-repaso").addEventListener("click", () => {
  const ids = mezclar(pendientesRepaso()).slice(0, 20);
  if (!ids.length) { aviso("Nada para repasar hoy. ¡Sigue con el camino! 🌱"); return; }
  const tipoPorNivel = (it) => { const nv = (reg("w:" + it.id) || {}).nv || 1; const op = nv <= 2 ? ["en_es", "es_en", puedeEscuchar() ? "escuchar" : "es_en"] : nv === 3 ? ["completar", "escribir", "es_en"] : ["escribir", "ordenar", puedeHablar() ? "hablar" : "dictado"]; return mezclar(op.filter(t => t !== "completar" || huecoDe(it)))[0]; };
  const tipoDe = (it) => it.gram ? mezclar(["cual_a", "cual_b", "unir"])[0] : tipoPorNivel(it);
  ses = { tipo: "diario", cola: ids.map(id => ({ it: itemDe(id), t: tipoDe(itemDe(id)) })), i: 0, errores: 0, buenas: 0 };
  const vocab = ids.map(itemDe).filter(it => !it.gram);
  if (vocab.length >= 4) ses.cola.unshift({ t: "parejas", items: mezclar(vocab).slice(0, 5) });
  ses.total = ses.cola.length;
  ir("leccion"); pintarStats(); paso();
});

function progreso() {
  let hechos;
  if (ses.tipo === "lec") hechos = Object.values(ses.aciertos).reduce((a, b) => a + Math.min(3, b), 0) + (ses.otrasHechas || 0) + (ses.parejasHecha ? 1 : 0);
  else hechos = ses.i;
  const total = ses.total + (ses.tipo === "lec" ? (ses.otras || 0) : 0);
  $("lec-barra").style.width = Math.min(100, hechos / total * 100) + "%";
}
function paso() {
  progreso();
  $("lec-pie").hidden = true;
  const cuerpo = $("lec-cuerpo");
  if (ses.tipo === "lec" && ses.fase === "intro") return presentar(ses.items[ses.intro]);
  if (ses.tipo === "lec") {
    // cuando ya viste cada palabra una vez: unir las parejas español–inglés
    if (!ses.parejasHecha && ses.items.every(it => ses.aciertos[it.id] >= 1)) return parejas(ses.items, () => { ses.parejasHecha = true; paso(); });
    const faltan = ses.items.filter(it => ses.aciertos[it.id] < 3);
    if (!faltan.length) {
      // al final vuelven, tal cual, los ejercicios en que te equivocaste
      const r = (ses.repetir || []).shift();
      if (!r) return terminar();
      ejercicio(r.it, r.tipo);
      ses.actual.otra = true;
      return marcarOtraVez();
    }
    // el que menos lleva, sin repetir el anterior si se puede
    const cand = faltan.filter(it => it.id !== ses.ultimo);
    const pool = (cand.length ? cand : faltan);
    const min = Math.min(...pool.map(it => ses.aciertos[it.id]));
    const it = mezclar(pool.filter(x => ses.aciertos[x.id] === min))[0];
    ses.ultimo = it.id;
    const tipos = tiposPara(it, ses.aciertos[it.id]);
    return ejercicio(it, mezclar(tipos)[0]);
  }
  if (ses.i >= ses.cola.length) return terminar();
  const c = ses.cola[ses.i];
  if (c.t === "parejas") return parejas(c.items, () => { ses.i++; paso(); });
  if (ses.tipo === "dial") { pasoDialogo(c); if (c.otra) marcarOtraVez(); return; }
  ejercicio(c.it, c.t);
  if (c.otra) { ses.actual.otra = true; marcarOtraVez(); }
}
function marcarOtraVez() { $("lec-cuerpo").insertAdjacentHTML("afterbegin", '<p class="en-otra">🔁 Otra vez: la que te equivocaste</p>'); }

// ---------- Presentar las 5 nuevas ----------
function presentar(it) {
  $("lec-cuerpo").innerHTML = `<p class="en-etq">Nueva ${ses.intro + 1} de ${ses.items.length}</p>
    <div class="en-tarjeta">
      ${escenaDe(it) || `<div class="en-escena cq">${cuquiImg("serio", "grande")}</div>`}
      <p class="en-palabra">${esc(it.en)} <button class="en-oir" data-t="${esc(it.en)}" aria-label="Escuchar">🔊</button></p>
      <p class="en-trad">${esc(it.es)}</p>
      <div class="en-ejemplo" id="en-ejemplo"><p>${esc(it.x[0])} <button class="en-oir mini" data-t="${esc(it.x[0])}" aria-label="Escuchar el ejemplo">🔊</button></p><small>${esc(it.x[1])}</small></div>
      ${it.xs && it.xs.length ? `<button class="en-link" id="en-otro-ej">Otro ejemplo (1 de ${it.xs.length + 1})</button>` : ""}
    </div>`;
  conectarOir();
  decir(it.en);
  const otro = $("en-otro-ej");
  if (otro) {
    const todos = [it.x].concat(it.xs); let k = 0;
    otro.addEventListener("click", () => {
      k = (k + 1) % todos.length;
      $("en-ejemplo").innerHTML = `<p>${esc(todos[k][0])} <button class="en-oir mini" data-t="${esc(todos[k][0])}" aria-label="Escuchar el ejemplo">🔊</button></p><small>${esc(todos[k][1])}</small>`;
      otro.textContent = `Otro ejemplo (${k + 1} de ${todos.length})`;
      $("en-ejemplo").querySelector(".en-oir").addEventListener("click", (ev) => { ev.stopPropagation(); decir(todos[k][0]); });
      decir(todos[k][0]);
    });
  }
  pie(`<button class="en-btn" id="pie-sig">${ses.intro + 1 < ses.items.length ? "Siguiente" : "¡A practicar!"}</button>`, "neutro");
  $("pie-sig").addEventListener("click", () => {
    ses.intro++;
    if (ses.intro >= ses.items.length) ses.fase = "practica";
    paso();
  });
}
function conectarOir() { document.querySelectorAll(".en-oir").forEach(b => b.addEventListener("click", (e) => { e.stopPropagation(); decir(b.dataset.t, b.classList.contains("lento")); })); }
function pie(html, tipo) { const p = $("lec-pie"); p.className = "en-pie " + (tipo || ""); p.innerHTML = html; p.hidden = false; }

// ---------- Ejercicios ----------
const nucleo = (t) => String(t).replace(/^to\s+/i, "").replace(/[….?!]+$/g, "").trim();
const normal = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/['’]/g, "'").replace(/[^a-z0-9ñ' ]/g, " ").replace(/\s+/g, " ").trim();
function distancia(a, b) {
  const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
}
// ¿dónde aparece la palabra en el ejemplo? (para «completar»)
function huecoDe(it) {
  const n = normal(nucleo(it.en)).split(" ")[0];
  if (!n || n.length < 3) return null;
  const w = it.x[0].split(" ");
  const i = w.findIndex(p => normal(p).startsWith(n.slice(0, Math.max(3, n.length - 2))));
  return i >= 0 ? i : null;
}
function distractores(it, campo, n) {
  const mismaUnidad = Object.values(ITEMS).filter(x => x.id !== it.id && x.u === it.u);
  const otras = Object.values(ITEMS).filter(x => x.id !== it.id && x.u !== it.u);
  const vistos = new Set([normal(it[campo])]), r = [];
  mezclar(mismaUnidad).concat(mezclar(otras)).forEach(x => { const v = normal(x[campo]); if (r.length < n && !vistos.has(v)) { vistos.add(v); r.push(x); } });
  return r;
}
function ejercicio(it, tipo) {
  // con varios ejemplos, cada ejercicio de frase usa uno al azar (y si se repite al final, el mismo)
  if (it.xs && !it._ej && (tipo === "completar" || tipo === "ordenar" || tipo === "hablar")) {
    const ops = [it.x].concat(it.xs).filter(x => tipo !== "completar" || huecoDe(Object.assign({}, it, { x })) != null);
    if (ops.length) it = Object.assign({}, it, { x: mezclar(ops)[0], _ej: 1 });
  }
  ejercicioBase(it, tipo); ponerCuqui();
}
function ejercicioBase(it, tipo) {
  ses.actual = { it, tipo };
  const c = $("lec-cuerpo");
  const opcionesHtml = (ops, campo) => `<div class="en-ops">${ops.map(o => `<button class="en-op" data-v="${esc(o[campo])}">${esc(o[campo])}</button>`).join("")}</div>`;
  const conectarOps = (correcta) => c.querySelectorAll(".en-op").forEach(b => b.addEventListener("click", () => {
    if (ses.respondido) return;
    responder(normal(b.dataset.v) === normal(correcta), correcta, b);
  }));
  ses.respondido = false;
  if (it.gram) return ejercicioGram(it, tipo);
  if (tipo === "escena") {
    const conEscena = Object.values(ITEMS).filter(x => x.id !== it.id && tieneEscena(x));
    const ops = mezclar([it].concat(mezclar(conEscena.filter(x => x.u === it.u)).concat(mezclar(conEscena)).filter((x, i, a) => a.findIndex(y => y.id === x.id) === i).slice(0, 2)));
    c.innerHTML = `<p class="en-etq">¿Qué corresponde a la escena?</p>${escenaDe(it, true)}${opcionesHtml(ops, "en")}`;
    conectarOps(it.en);
  } else if (tipo === "en_es") {
    c.innerHTML = `<p class="en-etq">¿Qué significa?</p><p class="en-palabra">${esc(it.en)} <button class="en-oir" data-t="${esc(it.en)}">🔊</button></p>${opcionesHtml(mezclar([it].concat(distractores(it, "es", 3))), "es")}`;
    conectarOir(); conectarOps(it.es);
  } else if (tipo === "es_en") {
    c.innerHTML = `<p class="en-etq">¿Cómo se dice en inglés?</p><p class="en-palabra es">${esc(it.es)}</p>${opcionesHtml(mezclar([it].concat(distractores(it, "en", 3))), "en")}`;
    conectarOps(it.en);
  } else if (tipo === "escuchar") {
    c.innerHTML = `<p class="en-etq">Escucha y elige lo que oíste</p><div class="en-parlante"><button class="en-oir grande" data-t="${esc(it.en)}">🔊</button><button class="en-oir lento" data-t="${esc(it.en)}">🐢</button></div>${opcionesHtml(mezclar([it].concat(distractores(it, "en", 3))), "en")}`;
    conectarOir(); conectarOps(it.en); decir(it.en);
  } else if (tipo === "completar") {
    const w = it.x[0].split(" "), h = huecoDe(it);
    const palabra = w[h].replace(/[^\p{L}\p{N}'’]+$/u, ""), punt = w[h].slice(palabra.length);
    const comunes = /^(i|im|i'm|a|an|the|on|in|of|to|for|at|my|it|is|be|do|get|so|and|or|out|up)$/;
    const otras = distractores(it, "en", 10).map(x => normal(nucleo(x.en)).split(" ").find(p => p.length > 2 && !comunes.test(p))).filter(x => x && x !== normal(palabra)).filter((x, i, a) => a.indexOf(x) === i).slice(0, 2);
    c.innerHTML = `<p class="en-etq">Completa la frase</p><p class="en-frase">${w.map((p, i) => i === h ? `<span class="en-hueco">_____</span>${esc(punt)}` : esc(p)).join(" ")}</p><p class="en-pista">${esc(it.x[1])}</p>
      <div class="en-ops">${mezclar([palabra].concat(otras)).map(o => `<button class="en-op" data-v="${esc(o)}">${esc(o)}</button>`).join("")}</div>`;
    conectarOps(palabra);
  } else if (tipo === "escribir" || tipo === "dictado") {
    const dict = tipo === "dictado";
    c.innerHTML = dict
      ? `<p class="en-etq">Escucha y escribe</p><div class="en-parlante"><button class="en-oir grande" data-t="${esc(it.en)}">🔊</button><button class="en-oir lento" data-t="${esc(it.en)}">🐢</button></div>`
      : `<p class="en-etq">Escríbelo en inglés</p>${escenaDe(it)}<p class="en-palabra es">${esc(it.es)}</p>`;
    c.insertAdjacentHTML("beforeend", `<input id="en-txt" class="en-campo" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="En inglés…" enterkeyhint="done"><button class="en-btn" id="en-comprobar">Comprobar</button><button class="en-link" id="en-nose">No lo sé</button>`);
    conectarOir(); if (dict) decir(it.en);
    const revisar = (txt) => {
      const r = normal(txt), ok = [it.en, nucleo(it.en)].some(x => { const y = normal(x); return r === y || (y.length > 4 && distancia(r, y) <= Math.floor(y.length / 8)); });
      $("en-txt").disabled = true; $("en-comprobar").remove(); $("en-nose").remove();
      responder(ok, it.en);
    };
    $("en-comprobar").addEventListener("click", () => { const t = $("en-txt").value.trim(); if (!t) { aviso("Escribe tu respuesta o toca «No lo sé»"); return; } revisar(t); });
    $("en-txt").addEventListener("keydown", (e) => { if (e.key === "Enter") $("en-comprobar") && $("en-comprobar").click(); });
    $("en-nose").addEventListener("click", () => revisar(""));
    setTimeout(() => $("en-txt") && $("en-txt").focus(), 100);
  } else if (tipo === "ordenar") {
    const palabras = it.x[0].split(" ");
    let fichas = mezclar(palabras.map((p, i) => ({ p, i })));
    if (fichas.every((f, i) => f.i === i)) fichas.reverse();
    const armado = [];
    c.innerHTML = `<p class="en-etq">Ordena la frase</p><p class="en-pista">${esc(it.x[1])}</p><div class="en-armado" id="en-armado"></div><div class="en-fichas" id="en-fichas"></div><button class="en-btn" id="en-comprobar" disabled>Comprobar</button>`;
    const pintar = () => {
      $("en-armado").innerHTML = armado.map((f, j) => `<button class="en-ficha puesta" data-j="${j}">${esc(f.p)}</button>`).join("") || '<span class="en-vacio">Toca las palabras en orden…</span>';
      $("en-fichas").innerHTML = fichas.map((f, j) => `<button class="en-ficha${f.usada ? " usada" : ""}" data-j="${j}"${f.usada ? " disabled" : ""}>${esc(f.p)}</button>`).join("");
      $("en-comprobar").disabled = armado.length !== palabras.length;
      $("en-armado").querySelectorAll(".puesta").forEach(b => b.addEventListener("click", () => { if (ses.respondido) return; const f = armado.splice(+b.dataset.j, 1)[0]; f.usada = false; pintar(); }));
      $("en-fichas").querySelectorAll(".en-ficha:not(.usada)").forEach(b => b.addEventListener("click", () => { if (ses.respondido) return; const f = fichas[+b.dataset.j]; f.usada = true; armado.push(f); pintar(); }));
    };
    pintar();
    $("en-comprobar").addEventListener("click", () => { $("en-comprobar").remove(); responder(normal(armado.map(f => f.p).join(" ")) === normal(it.x[0]), it.x[0]); });
  } else if (tipo === "hablar") {
    c.innerHTML = `<p class="en-etq">Dilo en voz alta</p><p class="en-frase">${esc(it.x[0])} <button class="en-oir mini" data-t="${esc(it.x[0])}">🔊</button></p><p class="en-pista">${esc(it.x[1])}</p>
      <button class="en-mic" id="en-mic" aria-label="Hablar"><svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button>
      <p id="en-oido" class="en-nota">Toca el micrófono y lee la frase.</p><button class="en-link" id="en-saltar">Ahora no puedo hablar</button>`;
    conectarOir();
    let intentos = 0;
    $("en-mic").addEventListener("click", () => {
      if (ses.respondido) return;
      const r = new Reconoce(); r.lang = "en-US"; r.interimResults = false; r.maxAlternatives = 3;
      $("en-mic").classList.add("oyendo"); $("en-oido").textContent = "Te escucho…";
      r.onresult = (ev) => {
        const alts = [...ev.results[0]].map(a => a.transcript);
        const obj = normal(it.x[0]);
        const sim = Math.max(...alts.map(a => { const n = normal(a); return 1 - distancia(n, obj) / Math.max(n.length, obj.length); }));
        $("en-oido").textContent = `Te escuché: «${alts[0]}»`;
        intentos++;
        if (sim >= .78) responder(true, it.x[0], null, true);
        else if (intentos >= 3) responder(false, it.x[0], null, true);
        else $("en-oido").textContent += " · Casi, inténtalo otra vez";
      };
      r.onerror = () => { $("en-oido").textContent = "No te escuché bien. Inténtalo de nuevo o salta este ejercicio."; };
      r.onend = () => $("en-mic").classList.remove("oyendo");
      try { r.start(); } catch (e) {}
    });
    $("en-saltar").addEventListener("click", () => { if (ses.respondido) return; responder(true, it.x[0], null, true, true); });
  }
}

// ---------- Gramática por contraste: escena + frases casi iguales ----------
function escenaGram(par, lado, grande) {
  const s = par[lado], clave = par.id + "-" + lado;
  const dib = typeof Escenas !== "undefined" && Escenas.tiene(clave);
  const pista = !dib || s.pv;   // la pista escrita solo si no hay dibujo (o si la escena la necesita)
  return `<div class="en-gesc" data-lado="${lado}">${dib ? `<div class="en-escena dib${grande ? " grande" : ""}">${Escenas.svg(clave)}</div>` : `<div class="en-escena${grande ? " grande" : ""}">${esc(s.e)}</div>`}`
    + `<span class="en-gpista${pista ? "" : " oculta"}">${esc(s.p)}</span></div>`;
}
function ejercicioGram(it, tipo) {
  const c = $("lec-cuerpo"), par = it.par;
  if (tipo === "unir") {
    const lados = mezclar(["a", "b"]), frases = mezclar(["a", "b"]);
    c.innerHTML = `<p class="en-etq">Une cada frase con su escena</p>
      <div class="en-unir-esc">${lados.map(l => `<button class="en-uesc" data-l="${l}">${escenaGram(par, l)}</button>`).join("")}</div>
      <div class="en-ops">${frases.map(l => `<button class="en-ufr" data-l="${l}">${esc(par[l].en)}</button>`).join("")}</div>
      <p class="en-nota" style="text-align:center">Toca una escena y después su frase.</p>`;
    let sel = null; const union = {};
    const marcar = () => {
      c.querySelectorAll(".en-uesc").forEach(b => { b.classList.toggle("sel", b.dataset.l === sel); b.dataset.n = union[b.dataset.l] ? (Object.keys(union).indexOf(b.dataset.l) + 1) : ""; });
      c.querySelectorAll(".en-ufr").forEach(b => { const e = Object.keys(union).find(k => union[k] === b.dataset.l); b.dataset.n = e ? (Object.keys(union).indexOf(e) + 1) : ""; });
    };
    c.querySelectorAll(".en-uesc").forEach(b => b.addEventListener("click", () => { if (ses.respondido) return; sel = b.dataset.l; delete union[sel]; marcar(); }));
    c.querySelectorAll(".en-ufr").forEach(b => b.addEventListener("click", () => {
      if (ses.respondido) return;
      if (!sel) { aviso("Primero toca una escena"); return; }
      Object.keys(union).forEach(k => { if (union[k] === b.dataset.l) delete union[k]; });
      union[sel] = b.dataset.l; sel = Object.keys(union).length < 2 ? ["a", "b"].find(l => !union[l]) : null;
      marcar();
      if (Object.keys(union).length === 2) {
        const ok = union.a === "a" && union.b === "b";
        c.querySelectorAll(".en-uesc").forEach(x => x.classList.add(union[x.dataset.l] === x.dataset.l ? "bien" : "mal"));
        c.querySelectorAll(".en-gpista").forEach(x => x.classList.add("lit"));
        responder(ok, par.a.en + " " + par.b.en);
      }
    }));
    marcar();
    return;
  }
  const lado = tipo.slice(-1);
  c.innerHTML = `<p class="en-etq">¿Cuál calza?</p>${escenaGram(par, lado, true)}
    <div class="en-ops">${mezclar(["a", "b"]).map(l => `<button class="en-op" data-v="${esc(par[l].en)}">${esc(par[l].en)}</button>`).join("")}</div>`;
  c.querySelectorAll(".en-op").forEach(b => b.addEventListener("click", () => {
    if (ses.respondido) return;
    c.querySelectorAll(".en-gpista").forEach(x => x.classList.add("lit"));
    responder(normal(b.dataset.v) === normal(par[lado].en), par[lado].en, b);
  }));
}

// ---------- Diálogo: escuchar y leer, comprensión, completar y decir una línea ----------
function empezarDialogo(u, repetida) {
  const d = u.dialogo;
  const cola = [{ t: "leer" }]
    .concat(d.preguntas.map((x, k) => ({ t: "preg", k })))
    .concat(d.completar.map((x, k) => ({ t: "comp", k })));
  if (d.hablar != null) cola.push({ t: "habla" });
  ses = { tipo: "dial", u, d, cola, i: 0, errores: 0, buenas: 0, repetida, total: cola.length };
  ir("leccion"); pintarStats(); paso();
}
const lineaHtml = (d, l, k, conEs) => `<div class="en-dl ${l.q}" data-k="${k}"><button class="en-oir mini" data-k="${k}" aria-label="Escuchar">🔊</button><div><span class="en-dl-q">${esc(d.personas[l.q])}</span><p>${esc(l.en)}</p><small${conEs ? "" : " hidden"}>${esc(l.es)}</small></div></div>`;
function pasoDialogo(c) {
  const d = ses.d, cuerpo = $("lec-cuerpo");
  ses.actual = { it: { id: "dial", en: "", es: "" }, tipo: c.t }; ses.respondido = false;
  if (c.t === "leer") {
    let conEs = false;
    cuerpo.innerHTML = `<p class="en-etq">Escucha la conversación</p>
      ${typeof Escenas !== "undefined" && Escenas.tiene("dl-" + ses.u.id) ? `<div class="en-escena dib">${Escenas.svg("dl-" + ses.u.id)}</div>` : ""}
      <div class="en-dl-barra"><button class="en-chip" id="dl-todo">▶ Escuchar todo</button><button class="en-chip" id="dl-es">Ver en español</button></div>
      <div class="en-dlista" id="dl-lista">${d.lineas.map((l, k) => lineaHtml(d, l, k, false)).join("")}</div>
      <p class="en-nota">Toca una línea para ver su traducción. Puedes escucharla las veces que quieras.</p>`;
    ponerCuqui();
    const lista = $("dl-lista");
    lista.querySelectorAll(".en-dl").forEach(el => el.addEventListener("click", () => { const sm = el.querySelector("small"); sm.hidden = !sm.hidden; }));
    lista.querySelectorAll(".en-oir").forEach(b => b.addEventListener("click", (ev) => { ev.stopPropagation(); const l = d.lineas[+b.dataset.k]; decir(l.en, false, l.q); }));
    $("dl-es").addEventListener("click", () => { conEs = !conEs; lista.querySelectorAll("small").forEach(sm => sm.hidden = !conEs); $("dl-es").textContent = conEs ? "Ocultar español" : "Ver en español"; });
    $("dl-todo").addEventListener("click", () => {
      const sigue = (k) => {
        lista.querySelectorAll(".en-dl").forEach(el => el.classList.toggle("hablando", +el.dataset.k === k));
        if (k >= d.lineas.length) return;
        const el = lista.querySelector(`[data-k="${k}"]`); el.scrollIntoView({ block: "nearest", behavior: "smooth" });
        decir(d.lineas[k].en, false, d.lineas[k].q, () => setTimeout(() => sigue(k + 1), 350));
      };
      sigue(0);
    });
    pie('<button class="en-btn" id="pie-sig">Ya lo leí, sigamos</button>', "neutro");
    $("pie-sig").addEventListener("click", () => { speechSynthesis && speechSynthesis.cancel(); ses.i++; ses.buenas++; paso(); });
    return;
  }
  if (c.t === "preg") {
    const q = d.preguntas[c.k];
    const ops = mezclar(q.ops.map((o, j) => ({ o, ok: j === 0 })));
    cuerpo.innerHTML = `<p class="en-etq">${esc(q.q)}</p><div class="en-ops">${ops.map(x => `<button class="en-op" data-ok="${x.ok ? 1 : 0}">${esc(x.o)}</button>`).join("")}</div>
      <button class="en-link" id="dl-ver">Ver la conversación</button><div id="dl-ver-c"></div>`;
    ponerCuqui();
    $("dl-ver").addEventListener("click", () => { $("dl-ver-c").innerHTML = `<div class="en-dlista chica">${d.lineas.map((l, k) => lineaHtml(d, l, k, false)).join("")}</div>`; $("dl-ver").remove(); $("dl-ver-c").querySelectorAll(".en-oir").forEach(b => b.addEventListener("click", () => { const l = d.lineas[+b.dataset.k]; decir(l.en, false, l.q); })); });
    cuerpo.querySelectorAll(".en-op").forEach(b => b.addEventListener("click", () => {
      if (ses.respondido) return;
      cuerpo.querySelectorAll(".en-op").forEach(x => { x.disabled = true; if (x.dataset.ok === "1") x.classList.add("bien"); });
      const ok = b.dataset.ok === "1"; if (!ok) b.classList.add("mal");
      respDialogo(ok, q.ops[0], c);
    }));
    return;
  }
  if (c.t === "comp") {
    const q = d.completar[c.k], l = d.lineas[q.l];
    let partes = l.en; q.h.forEach((w, j) => { partes = partes.replace(new RegExp("\\b" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b"), "§" + j + "§"); });
    const llenos = q.h.map(() => null);
    cuerpo.innerHTML = `<p class="en-etq">Completa lo que dijo ${esc(d.personas[l.q])}</p>
      <p class="en-frase" id="dl-frase"></p><p class="en-pista">${esc(l.es)}</p>
      <div class="en-fichas" id="dl-fichas"></div><button class="en-btn" id="en-comprobar" disabled>Comprobar</button>`;
    ponerCuqui();
    const fichas = mezclar(q.h.concat(q.d || []));
    const pintar = () => {
      $("dl-frase").innerHTML = esc(partes).replace(/§(\d+)§/g, (m, j) => llenos[+j] != null ? `<button class="en-hueco lleno" data-j="${j}">${esc(llenos[+j])}</button>` : `<span class="en-hueco">_____</span>`);
      const usadas = llenos.filter(x => x != null);
      $("dl-fichas").innerHTML = fichas.map((f, j) => `<button class="en-ficha${usadas.includes(f) ? " usada" : ""}" data-f="${esc(f)}" ${usadas.includes(f) ? "disabled" : ""}>${esc(f)}</button>`).join("");
      $("en-comprobar") && ($("en-comprobar").disabled = llenos.some(x => x == null));
      $("dl-frase").querySelectorAll(".lleno").forEach(b => b.addEventListener("click", () => { if (ses.respondido) return; llenos[+b.dataset.j] = null; pintar(); }));
      $("dl-fichas").querySelectorAll(".en-ficha:not(.usada)").forEach(b => b.addEventListener("click", () => { if (ses.respondido) return; const j = llenos.indexOf(null); if (j >= 0) { llenos[j] = b.dataset.f; pintar(); } }));
    };
    pintar();
    $("en-comprobar").addEventListener("click", () => { $("en-comprobar").remove(); respDialogo(llenos.every((x, j) => x === q.h[j]), l.en, c, l.q); });
    return;
  }
  if (c.t === "habla") {
    const l = d.lineas[d.hablar];
    if (!puedeHablar()) { ses.i++; return paso(); }
    ejercicioBase({ id: "dial-h", en: l.en, es: l.es, x: [l.en, l.es] }, "hablar");
    cuerpo.querySelector(".en-etq").textContent = `Ahora eres ${d.personas[l.q]}: dilo en voz alta`;
    ponerCuqui();
    const viejo = responder;
    responder = function (acerto, correcta, boton, esHablar, saltado) { responder = viejo; respDialogo(acerto || !!saltado, l.en, c, l.q, true); };
  }
}
function respDialogo(ok, correcta, c, quien, esHablar) {
  ses.respondido = true;
  if (!ok) { ses.errores++; if (!esHablar) cambiarFlor(-1); ses.cola.push(Object.assign({}, c, { otra: true })); ses.total = ses.cola.length; }
  else if (!c.otra) ses.buenas++;
  ses.i++;
  if (correcta) decir(correcta, false, quien);
  const mini = reaccionCuqui(ok ? "feliz" : "triste");
  pie(`<div class="en-pie-fila">${mini}<div class="en-pie-txt">${ok ? mezclar(["¡Bien!", "¡Eso!", "¡Muy bien!"])[0] : "Respuesta correcta:"}${ok ? "" : `<b>${esc(correcta)}</b>`}</div></div><button class="en-btn" id="pie-sig">Continuar</button>`, ok ? "bien" : "mal");
  $("pie-sig").addEventListener("click", paso);
}

// ---------- Parejas: une cada palabra en español con su inglés ----------
function parejas(items, alTerminar) {
  ses.actual = { it: items[0], tipo: "parejas" }; ses.respondido = false;
  const c = $("lec-cuerpo"), es = mezclar(items.slice()), en = mezclar(items.slice());
  c.innerHTML = `<p class="en-etq">Une las parejas</p>
    <div class="en-parejas"><div class="en-pcol">${es.map(it => `<button class="en-pz" data-id="${it.id}" data-l="es">${esc(it.es)}</button>`).join("")}</div>
    <div class="en-pcol">${en.map(it => `<button class="en-pz" data-id="${it.id}" data-l="en">${esc(it.en)}</button>`).join("")}</div></div>`;
  ponerCuqui();
  let sel = null, unidas = 0, fallos = 0;
  c.querySelectorAll(".en-pz").forEach(b => b.addEventListener("click", () => {
    if (b.classList.contains("hecha")) return;
    if (!sel || sel.dataset.l === b.dataset.l) { if (sel) sel.classList.remove("sel"); sel = b; b.classList.add("sel"); if (b.dataset.l === "en") decir(ITEMS[b.dataset.id] ? ITEMS[b.dataset.id].en : b.textContent); return; }
    const a = sel; sel = null; a.classList.remove("sel");
    if (a.dataset.id === b.dataset.id) {
      [a, b].forEach(x => { x.classList.add("hecha"); x.disabled = true; });
      decir((ITEMS[a.dataset.id] || {}).en || "");
      if (++unidas === items.length) fin();
    } else {
      [a, b].forEach(x => { x.classList.remove("mal"); void x.offsetWidth; x.classList.add("mal"); });
      fallos++; ses.errores++;
      if (fallos === 1 && ses.tipo !== "diario") cambiarFlor(-1);   // como mucho un pétalo por este ejercicio
    }
  }));
  function fin() {
    ses.respondido = true;
    if (ses.tipo !== "lec" && !fallos) ses.buenas++;
    const mini = reaccionCuqui(fallos ? "serio" : "feliz");
    pie(`<div class="en-pie-fila">${mini}<div class="en-pie-txt">${fallos ? `Listo, con ${fallos} ${fallos === 1 ? "error" : "errores"}` : "¡Todas a la primera!"}</div></div><button class="en-btn" id="pie-sig">Continuar</button>`, fallos ? "neutro" : "bien");
    $("pie-sig").addEventListener("click", alTerminar);
  }
}

// ---------- Responder ----------
function responder(acerto, correcta, boton, esHablar, saltado) {
  if (ses.respondido) return;
  ses.respondido = true;
  const { it } = ses.actual;
  document.querySelectorAll(".en-op").forEach(b => { b.disabled = true; if (normal(b.dataset.v) === normal(correcta)) b.classList.add("bien"); });
  if (boton && !acerto) boton.classList.add("mal");
  if (!acerto) {
    ses.errores++;
    if (!esHablar && ses.tipo !== "diario") cambiarFlor(-1);   // en el repaso diario no se pierden pétalos
  } else if (ses.tipo !== "lec" && !ses.actual.otra) ses.buenas++;
  const otra = !!ses.actual.otra, tipoAct = ses.actual.tipo;
  if (ses.tipo === "lec") {
    if (otra) { if (acerto) ses.otrasHechas = (ses.otrasHechas || 0) + 1; }
    else ses.aciertos[it.id]++;   // la palabra avanza igual; el ejercicio fallado se repite al final
    if (!acerto) { (ses.repetir = ses.repetir || []).push({ it, tipo: tipoAct }); if (!otra) ses.otras = (ses.otras || 0) + 1; }
  } else {
    if (!saltado && !otra && ses.tipo !== "gram") registrar(it.id, acerto);   // para el repaso cuenta solo el primer intento
    if (!acerto) { ses.cola.push({ it, t: tipoAct, otra: true }); ses.total = ses.cola.length; }
    ses.i++;
  }
  decir(correcta.length < 90 ? correcta : it.en);
  const mini = reaccionCuqui(saltado ? "serio" : acerto ? "feliz" : "triste");
  pie(`<div class="en-pie-fila">${mini}<div class="en-pie-txt">${acerto ? (saltado ? "Lo practicamos otro día 🙂" : mezclar(["¡Bien!", "¡Excelente!", "¡Eso!", "¡Muy bien!"])[0]) : "Respuesta correcta:"}${acerto ? "" : `<b>${esc(correcta)}</b>`}${it.gram ? "" : `<small>${esc(it.en)} = ${esc(it.es)}</small>`}</div></div><button class="en-btn" id="pie-sig">Continuar</button>`, acerto ? "bien" : "mal");
  $("pie-sig").addEventListener("click", () => {
    if (ses.tipo === "lec" && flor().p === 0 && (ses.items.some(x => ses.aciertos[x.id] < 3) || (ses.repetir || []).length)) aviso("Te quedaste sin pétalos, pero puedes terminar esta lección 🌸", 3000);
    paso();
  });
}

// ---------- Terminar ----------
function terminar() {
  ses.terminada = true;
  let g = 0, titulo = "", extra = "";
  if (ses.tipo === "lec") {
    g = ses.repetida ? 3 : 10 + (ses.errores === 0 ? 5 : 0);
    if (!ses.repetida) {
      poner("l:" + ses.le.id, { f: hoy(), g, e: ses.errores });
      ses.items.forEach(it => { if (!reg("w:" + it.id)) poner("w:" + it.id, { nv: 1, ok: 0, mal: 0, ini: hoy(), prox: enDias(1) }); });
      sumarDia(1, 0);
    } else sumarDia(1, g);
    titulo = ses.errores === 0 ? "¡Lección perfecta!" : "¡Lección completada!";
    extra = ses.repetida ? "Práctica extra" : "Estas 5 pasan a tu repaso de inglés";
  } else if (ses.tipo === "rev") {
    g = ses.repetida ? 5 : 20;
    if (!ses.repetida) poner("r:" + ses.u.id, { f: hoy(), g, e: ses.errores }); else sumarDia(0, g);
    sumarDia(1, 0);
    titulo = `¡Unidad «${ses.u.n}» completada!`;
    extra = `${ses.buenas} de ${ses.cola.filter(c => !c.otra).length} correctas`;
  } else if (ses.tipo === "dial") {
    g = ses.repetida ? 5 : 15 + (ses.errores === 0 ? 5 : 0);
    if (!ses.repetida) { poner("dl:" + ses.u.id, { f: hoy(), g, e: ses.errores }); sumarDia(1, 0); } else sumarDia(1, g);
    titulo = ses.errores === 0 ? "¡Diálogo perfecto!" : "¡Diálogo completado!";
    extra = `${ses.d.personas.a} y ${ses.d.personas.b} te esperan en el repaso de la unidad`;
  } else if (ses.tipo === "gram") {
    g = ses.repetida ? 3 : 10 + (ses.errores === 0 ? 5 : 0);
    if (!ses.repetida) {
      poner("g:" + ses.u.id, { f: hoy(), g, e: ses.errores });
      ses.u.gram.pares.forEach(p => { const id = "g-" + p.id; if (!reg("w:" + id)) poner("w:" + id, { nv: 1, ok: 0, mal: 0, ini: hoy(), prox: enDias(1) }); });
      sumarDia(1, 0);
    } else sumarDia(1, g);
    titulo = ses.errores === 0 ? "¡Sin errores!" : "¡Gramática completada!";
    extra = "Estas frases pasan a tu repaso de inglés";
  } else if (ses.tipo === "diario") {
    g = ses.buenas;
    sumarDia(0, g, true);
    cambiarFlor(+1);
    titulo = "¡Repaso listo!";
    extra = `${ses.buenas} de ${ses.cola.filter(c => !c.otra).length} correctas · recuperaste un pétalo 🌸`;
  } else if (ses.tipo === "bonus") {
    g = ses.repetida ? 3 : 15;
    if (!ses.repetida) poner("b:" + ses.u.id, { f: hoy(), g }); else sumarDia(0, g);
    titulo = "⭐ ¡Bonus completado!";
    extra = ses.ref;
  }
  const r = racha();
  $("v-fin").innerHTML = `<div class="en-fin">
      <div class="en-fin-cq">${cuquiImg(ses.errores === 0 || ses.tipo === "rev" ? "celebrando" : "feliz", "fin")}</div>
      <p class="en-fin-tit">${esc(titulo)}</p>
      <p class="en-fin-sub">${esc(extra)}</p>
      <div class="en-fin-stats"><span><b>+${g}</b> gemas 💎</span><span><b>${r.n}</b> ${r.n === 1 ? "día" : "días"} de racha ${r.hoyOk ? "♥" : "♡"}</span><span class="en-fin-flor">${svgFlor(flor().p, 22)} <b>${flor().p}</b>/6</span></div>
      <button class="en-btn" id="fin-ok">Continuar</button>
    </div>`;
  if (ses.errores === 0 && ses.tipo !== "bonus") $("v-fin").querySelector(".en-fin-sub").textContent += " · A Cuqui le encantó";
  ses = null;
  history.replaceState({ v: "fin" }, "", "#fin");
  mostrar("fin");
  pintarStats();
  $("fin-ok").addEventListener("click", () => { history.replaceState({ v: "camino" }, "", "#camino"); mostrar("camino"); });
}

// ---------------------------------------------------------------
//  Bonus bíblico: el versículo en inglés (WEB) con su sentido en español (NTV)
// ---------------------------------------------------------------
let fumsListo = false;
function contarLectura(tokens) {
  (tokens || []).forEach(tk => {
    if (!fumsListo) { fumsListo = true; window.fums = window.fums || function () { (window.fums.q = window.fums.q || []).push(arguments); }; const sc = document.createElement("script"); sc.src = "https://pkg.api.bible/fumsV3.min.js"; sc.async = true; document.body.appendChild(sc); }
    try { window.fums("trackView", tk); } catch (e) {}
  });
}
async function textoVersion(v, pid) {
  const d = await Nube.llamar("biblia.pasaje", { v, ids: [pid] });
  contarLectura(d.fums);
  return d.partes.map(p => p[2]).join(" ").replace(/\s+/g, " ").trim();
}
async function abrirBonus(u, hecho, abierto) {
  if (!abierto) { aviso("El bonus se abre al terminar la lección 3 de esta unidad ⭐"); return; }
  if (typeof Nube === "undefined" || !Nube.activa || !Nube.activa() || !navigator.onLine) { aviso("El bonus necesita internet para traer el versículo"); return; }
  abrirHoja(`<p class="en-hoja-sub">Bonus ⭐ · ${esc(u.bonus.ref)}</p><p class="hoja-titulo">Cargando el versículo…</p>`);
  try {
    const [en, es] = await Promise.all([textoVersion("web", u.bonus.pid), textoVersion("ntv", u.bonus.pid).catch(() => "")]);
    if (!en) throw new Error("vacío");
    abrirHoja(`<p class="en-hoja-sub">Bonus ⭐ · ${esc(u.bonus.ref)}</p>
      ${cuquiImg("leyendo", "bonus")}
      <p class="en-verso">${esc(en)} <button class="en-oir mini" data-t="${esc(en)}">🔊</button></p>
      ${es ? `<p class="en-pista">${esc(es)} <small>(NTV)</small></p>` : ""}
      <p class="en-nota">World English Bible (dominio público).</p>
      <button id="est-ir" class="en-btn">${hecho ? "Practicar de nuevo" : "Practicar este versículo"}</button>`);
    conectarOir();
    $("est-ir").addEventListener("click", () => { cerrarHoja(); empezarBonus(u, en, es, hecho); });
  } catch (e) {
    abrirHoja(`<p class="en-hoja-sub">Bonus ⭐</p><p class="en-nota">No pude traer el versículo${/desconocida/i.test(e.message || "") ? " (actualiza tu script de Google)" : ""}. Inténtalo más tarde.</p>`);
  }
}
function empezarBonus(u, en, es, repetida) {
  // ejercicios con el versículo: escuchar, ordenar por partes, completar y decirlo
  const it = { id: "bonus-" + u.id, en: en, es: es || u.bonus.ref, x: [en, es || ""], u: u.id };
  ses = { tipo: "bonus", u, ref: u.bonus.ref, repetida, cola: [], i: 0, errores: 0, buenas: 0 };
  const palabras = en.split(" ");
  const trozos = [];
  for (let i = 0; i < palabras.length; i += 4) trozos.push(palabras.slice(i, i + 4).join(" "));
  ses.cola.push({ it, t: "bonus_oir" }, { it, t: "bonus_ordenar", trozos }, { it, t: "bonus_completar" });
  if (puedeHablar()) ses.cola.push({ it: Object.assign({}, it, { x: [palabras.slice(0, Math.min(10, palabras.length)).join(" "), ""] }), t: "hablar" });
  ses.total = ses.cola.length;
  ir("leccion"); pintarStats(); pasoBonus();
}
function pasoBonus() {
  progreso();
  $("lec-pie").hidden = true;
  if (ses.i >= ses.cola.length) return terminar();
  const c = ses.cola[ses.i], it = c.it, cuerpo = $("lec-cuerpo");
  ses.actual = { it, tipo: c.t }; ses.respondido = false;
  const seguir = (ok) => {
    ses.respondido = true;
    if (ok) ses.buenas++; else ses.errores++;
    ses.i++;
    const mini = reaccionCuqui(ok ? "feliz" : "triste");
    pie(`<div class="en-pie-fila">${mini}<div class="en-pie-txt">${ok ? "¡Bien!" : "Así va:"}<small>${esc(it.en)}</small></div></div><button class="en-btn" id="pie-sig">Continuar</button>`, ok ? "bien" : "mal");
    $("pie-sig").addEventListener("click", pasoBonus);
  };
  setTimeout(ponerCuqui, 0);
  if (c.t === "bonus_oir") {
    cuerpo.innerHTML = `<p class="en-etq">Escucha el versículo mientras lo lees</p><div class="en-parlante"><button class="en-oir grande" data-t="${esc(it.en)}">🔊</button><button class="en-oir lento" data-t="${esc(it.en)}">🐢</button></div><p class="en-verso">${esc(it.en)}</p><p class="en-pista">${esc(it.es)}</p>`;
    conectarOir(); decir(it.en, true);
    pie('<button class="en-btn" id="pie-sig">Listo</button>', "neutro");
    $("pie-sig").addEventListener("click", () => { ses.i++; ses.buenas++; pasoBonus(); });
  } else if (c.t === "bonus_ordenar") {
    let sig = 0, errores = 0;
    cuerpo.innerHTML = `<p class="en-etq">Arma el versículo</p><div class="en-armado verso" id="en-armado"><span class="en-vacio">Toca las partes en orden…</span></div><div class="en-fichas col" id="en-fichas"></div>`;
    mezclar(c.trozos.map((t, i) => ({ t, i }))).forEach(f => {
      const b = document.createElement("button"); b.className = "en-ficha"; b.textContent = f.t;
      b.addEventListener("click", () => {
        if (ses.respondido) return;
        if (f.i === sig) { if (!sig) $("en-armado").innerHTML = ""; $("en-armado").insertAdjacentHTML("beforeend", esc(f.t) + " "); b.remove(); sig++; if (sig === c.trozos.length) seguir(errores <= 1); }
        else { errores++; b.classList.remove("temblar"); void b.offsetWidth; b.classList.add("temblar"); }
      });
      $("en-fichas").appendChild(b);
    });
  } else if (c.t === "bonus_completar") {
    const w = it.en.split(" ");
    const cands = w.map((p, i) => [i, p.replace(/[^\p{L}'’]+/gu, "")]).filter(([, p]) => p.length >= 4);
    const [h, palabra] = mezclar(cands)[0] || [0, w[0]];
    const otras = mezclar(cands.filter(([, p]) => normal(p) !== normal(palabra)).map(x => x[1])).filter((x, i, a) => a.indexOf(x) === i).slice(0, 2);
    while (otras.length < 2) otras.push(["heart", "light", "word"][otras.length]);
    cuerpo.innerHTML = `<p class="en-etq">¿Qué palabra falta?</p><p class="en-verso">${w.map((p, i) => i === h ? p.replace(palabra, "_____") : esc(p)).join(" ")}</p><div class="en-ops">${mezclar([palabra].concat(otras)).map(o => `<button class="en-op" data-v="${esc(o)}">${esc(o)}</button>`).join("")}</div>`;
    cuerpo.querySelectorAll(".en-op").forEach(b => b.addEventListener("click", () => {
      if (ses.respondido) return;
      const ok = normal(b.dataset.v) === normal(palabra);
      cuerpo.querySelectorAll(".en-op").forEach(z => { z.disabled = true; if (normal(z.dataset.v) === normal(palabra)) z.classList.add("bien"); });
      if (!ok) b.classList.add("mal");
      seguir(ok);
    }));
  } else if (c.t === "hablar") {
    ejercicio(it, "hablar");
    ponerCuqui();
    // al responder, vuelve al bonus
    const viejo = responder;
    responder = function (acerto, correcta, boton, esHablar, saltado) { responder = viejo; ses.respondido = false; seguir(acerto || saltado); };
  }
}

// ---------------------------------------------------------------
//  Inicio
// ---------------------------------------------------------------
history.replaceState({ v: "camino" }, "", "#camino");
{ const n = aplicarCongeladores(); if (n) setTimeout(() => aviso(n === 1 ? "🧊 Ayer usaste un congelador: tu racha sigue" : `🧊 Usaste ${n} congeladores: tu racha sigue`, 3500), 600); }
mostrar("camino");
sincronizar();
setInterval(() => { if (vista === "camino") pintarStats(); }, 60000);
