// ===== Juegos: «¿Quién soy?» (personajes) y juegos de versículos =====
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ETAPA = { nuevo: "Nuevo", semilla: "🌱", planta: "🌿", arbol: "🌳" };
const mezclar = (l) => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
function aviso(t) { const a = $("aviso"); a.textContent = t; a.classList.add("ver"); clearTimeout(a._t); a._t = setTimeout(() => a.classList.remove("ver"), 2500); }

// Los juegos de versículos
const JV = {
  ordenar: { n: "Ordenar trozos", d: "Toca los trozos del versículo en orden", ic: '<path d="M4 7h10M4 12h16M4 17h7"/><path d="M17 4l3 3-3 3"/>' },
  completar: { n: "Completar", d: "Elige la palabra que falta", ic: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 12h3M13 12h4"/>' },
  letras: { n: "Primeras letras", d: "Dilo de memoria con solo las iniciales", ic: '<path d="M5 18l4-12 4 12M6.5 14h5"/><path d="M15 10h5M15 14h4"/>' },
  donde: { n: "¿Dónde está?", d: "Elige la cita correcta", ic: '<circle cx="12" cy="10" r="3"/><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/>' },
  memoria: { n: "De memoria", d: "Escribe el versículo completo", ic: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>' }
};

// ---------- Navegación (el atrás del celular funciona) ----------
let vista = "menu";
function ir(v) { history.pushState({ v }, "", "#" + v); mostrar(v); }
function mostrar(v) {
  vista = v;
  document.querySelectorAll(".vista").forEach(s => s.hidden = s.id !== "v-" + v);
  $("titulo").textContent = { menu: "Juegos", juego: sesion && sesion.titulo || "Juegos", fin: "Juegos", mis: "Personajes", versos: "Mis versículos" }[v] || "Juegos";
  if (v === "menu") pintarMenu();
  if (v === "mis") pintarMis();
  if (v === "versos") pintarVersos();
  window.scrollTo(0, 0);
}
window.addEventListener("popstate", (e) => {
  const v = (e.state && e.state.v) || "menu";
  if (vista === "juego" && v !== "juego" && sesion && sesion.i < sesion.lista.length && !confirm("¿Salir del juego? Lo que ya respondiste queda guardado.")) { history.pushState({ v: "juego" }, "", "#juego"); return; }
  if (v !== "juego") sesion = null;
  mostrar(v === "juego" && !sesion ? "menu" : v);
});
$("btn-atras").addEventListener("click", () => { if (vista === "menu") location.href = "index.html"; else history.back(); });

// ---------- Menú ----------
function pintarMenu() {
  try {   // resumen del inglés (lo guarda ingles.js)
    const ing = JSON.parse(localStorage.getItem("miDiario.ingles") || "{}").regs || {};
    const hoyS = Juegos.hoy();
    const lec = Object.keys(ing).filter(k => /^l:/.test(k) && !ing[k].borrado).length;
    const rep = Object.keys(ing).filter(k => /^w:/.test(k) && ing[k].prox && ing[k].prox <= hoyS).length;
    $("ingles-stats").textContent = lec ? `${lec} ${lec === 1 ? "lección" : "lecciones"}${rep ? ` · ${rep} para repasar` : ""}` : "Camino por unidades, con repaso";
  } catch (e) {}
  const rep = Juegos.repasoDeHoy();
  const nuevos = rep.filter(p => !Juegos.estado(p.id)).length, toca = rep.length - nuevos;
  $("repaso-sub").textContent = rep.length
    ? [toca ? `${toca} para repasar` : "", nuevos ? `${nuevos} nuevo${nuevos === 1 ? "" : "s"}` : ""].filter(Boolean).join(" · ") + " · la app elige el juego"
    : "¡Al día! Vuelve mañana para seguir repasando.";
  $("repaso").classList.toggle("listo", !rep.length);
  const cuenta = (lista) => { const c = { nuevo: 0, semilla: 0, planta: 0, arbol: 0 }; lista.forEach(p => c[Juegos.etapa(p.id)]++); return c; };
  const cp = cuenta(Juegos.personajes());
  $("quien-stats").textContent = `Personajes bíblicos · 🌱 ${cp.semilla} · 🌿 ${cp.planta} · 🌳 ${cp.arbol} · ${cp.nuevo} por conocer`;
  const vs = Juegos.versiculos(), cv = cuenta(vs);
  $("versos-stats").textContent = vs.length ? `${vs.length} versículo${vs.length === 1 ? "" : "s"} · 🌱 ${cv.semilla + cv.nuevo} · 🌿 ${cv.planta} · 🌳 ${cv.arbol}` : "Agrega versículos de tus destacados, tus apuntes o el del día";
  $("juegos-v").innerHTML = Object.entries(JV).map(([k, j]) => `<button class="jg-juego-v" data-j="${k}"${vs.length ? "" : " disabled"}><span class="jg-ic"><svg viewBox="0 0 24 24">${j.ic}</svg></span><span class="jg-juego-txt"><b>${j.n}</b><small>${j.d}</small></span></button>`).join("");
  $("juegos-v").querySelectorAll("[data-j]").forEach(b => b.addEventListener("click", () => {
    const l = Juegos.practica(8);
    if (!l.length) { aviso("Primero agrega versículos"); return; }
    empezar(l, { juego: b.dataset.j, titulo: JV[b.dataset.j].n });
  }));
}
$("repaso").addEventListener("click", () => {
  const rep = Juegos.repasoDeHoy();
  if (!rep.length) { aviso("Por hoy no te toca repasar nada 🌳"); return; }
  empezar(rep, { repaso: true, titulo: "Repaso de hoy" });
});
document.querySelectorAll("[data-libre]").forEach(b => b.addEventListener("click", () => {
  empezar(mezclar(Juegos.personajes()).slice(0, 8), { modo: b.dataset.libre, titulo: "¿Quién soy?" });
}));
$("btn-mis").addEventListener("click", () => ir("mis"));
$("btn-versos").addEventListener("click", () => ir("versos"));

// ---------- Texto de los versículos: NTV (con internet) o RV 1909 guardada ----------
const textos = {};   // pid → { t, ver }
let fumsListo = false;
function contarLectura(tokens) {
  (tokens || []).forEach(tk => {
    if (!fumsListo) {
      fumsListo = true;
      window.fums = window.fums || function () { (window.fums.q = window.fums.q || []).push(arguments); };
      const sc = document.createElement("script"); sc.src = "https://pkg.api.bible/fumsV3.min.js"; sc.async = true; document.body.appendChild(sc);
    }
    try { window.fums("trackView", tk); } catch (e) {}
  });
}
function dbLeer(k) {
  return new Promise((ok) => {
    const r = indexedDB.open("miDiario", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("datos");
    r.onsuccess = () => { try { const g = r.result.transaction("datos").objectStore("datos").get(k); g.onsuccess = () => ok(g.result || null); g.onerror = () => ok(null); } catch (e) { ok(null); } };
    r.onerror = () => ok(null);
  });
}
let rv = null;
async function textoRV(pid) {
  if (!rv) rv = await dbLeer("rv1909-v1");
  if (!rv) return null;
  const [a, b] = pid.split("-");
  const [lb, c, v1] = a.split("."), v2 = b ? +b.split(".")[2] : +v1;
  const cap = rv[lb] && rv[lb][+c];
  if (!cap) return null;
  const l = [];
  for (let v = +v1; v <= v2; v++) if (cap[v]) l.push(cap[v]);
  return l.join(" ") || null;
}
async function cargarTextos(lista) {
  const faltan = lista.filter(x => x.tipo === "v" && !textos[x.pid]);
  const usarNube = typeof Nube !== "undefined" && Nube.activa && Nube.activa() && navigator.onLine;
  await Promise.all(faltan.map(async x => {
    if (usarNube) {
      try {
        const d = await Nube.llamar("biblia.pasaje", { v: "ntv", ids: [x.pid] });
        contarLectura(d.fums);
        const t = d.partes.map(p => p[2]).join(" ").replace(/\s+/g, " ").trim();
        if (t) { textos[x.pid] = { t, ver: "NTV" }; return; }
      } catch (e) {}
    }
    const t = await textoRV(x.pid);
    if (t) textos[x.pid] = { t, ver: "RV 1909" };
  }));
}

// ---------- Sesión de juego ----------
let sesion = null;   // { lista, i, juego?, modo?, repaso, puntos, aciertos, cambios, titulo }
async function empezar(lista, op) {
  sesion = Object.assign({ lista, i: 0, puntos: 0, aciertos: 0, cambios: [] }, op);
  if (lista.some(x => x.tipo === "v")) {
    aviso("Cargando versículos…");
    await cargarTextos(lista);
    $("aviso").classList.remove("ver");
    sesion.lista = lista.filter(x => x.tipo !== "v" || textos[x.pid]);
    if (!sesion.lista.length) { sesion = null; aviso("No pude cargar los versículos. Revisa tu conexión o abre la Biblia una vez para guardar la RV 1909."); return; }
    if (sesion.lista.length < lista.length) aviso("Algunos versículos no se pudieron cargar y quedaron fuera");
  }
  ir("juego");
  turno();
}
const actual = () => sesion.lista[sesion.i];
// La app elige el juego según el nivel: primero reconocer, después recordar sola
function juegoDe(x) {
  if (sesion.juego) return sesion.juego;
  const nv = Juegos.nivel(x.id);
  if (nv === 0) return hashCorto(x.pid) % 2 ? "ordenar" : "donde";
  if (nv === 1) return "completar";
  if (nv === 2) return "letras";
  if (nv === 3) return "completar";
  return "memoria";
}
function hashCorto(s) { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); }
function turno() {
  const x = actual();
  sesion.respondido = false; sesion.errores = 0; sesion.pistas = 1;
  $("jg-cuenta").textContent = `${sesion.i + 1} de ${sesion.lista.length}`;
  $("jg-barra").style.width = (sesion.i / sesion.lista.length * 100) + "%";
  $("jg-resultado").hidden = true;
  $("jg-otra").hidden = true;
  $("jg-vale").textContent = "";
  $("jg-pistas").innerHTML = ""; $("jg-resp").innerHTML = "";
  if (x.tipo === "p") { cuqui("pensando", "¿Quién será? Lee las pistas…"); return turnoPersonaje(x); }
  const j = juegoDe(x);
  cuqui("leyendo", JV[j].d);
  sesion.juegoActual = j;
  $("titulo").textContent = JV[j].n;
  ({ ordenar: jOrdenar, completar: jCompletar, letras: jLetras, donde: jDonde, memoria: jMemoria })[j](x, textos[x.pid]);
}

// ---------- Cuqui acompaña: da la consigna y reacciona ----------
["pensando", "leyendo", "feliz", "triste", "celebrando"].forEach(c => { const i = new Image(); i.src = `icons/cuqui-${c}.png`; });
// Cuqui con la ropa que le compraste en la tienda de inglés
const cqSrc = (cara) => typeof CuquiRopa !== "undefined" ? CuquiRopa.src(cara) : `icons/cuqui-${cara}.png`;
if (typeof CuquiRopa !== "undefined") CuquiRopa.armar(["pensando", "leyendo", "feliz", "triste", "celebrando", "serio", "durmiendo"]);
function cuqui(cara, txt) {
  const q = $("jg-cq");
  q.dataset.cara = cara; q.src = cqSrc(cara);
  if (txt != null) $("jg-cq-txt").textContent = txt;
  if (cara === "feliz" || cara === "triste") { q.classList.remove("salta"); void q.offsetWidth; q.classList.add("salta"); }
}
// ======================= ¿Quién soy? =======================
const modoDe = (p) => sesion.modo || (Juegos.nivel(p.id) >= 2 ? "esc" : "alt");
const valor = () => Math.max(1, 4 - sesion.pistas);
function turnoPersonaje(p) {
  $("titulo").textContent = "¿Quién soy?";
  pintarPistas();
  const r = $("jg-resp");
  if (modoDe(p) === "alt") {
    r.innerHTML = '<div class="jg-ops"></div>';
    opciones(p).forEach(o => {
      const b = document.createElement("button");
      b.className = "jg-op"; b.textContent = o.n;
      b.addEventListener("click", () => responderPersonaje(o.id === p.id || o.n === p.n, b));
      r.firstChild.appendChild(b);
    });
  } else {
    r.innerHTML = `<div class="jg-escribir"><input id="jg-txt" class="jg-campo" placeholder="¿Quién soy?" autocomplete="off" autocapitalize="words" enterkeyhint="done"><button id="jg-ok" class="jg-btn">Responder</button></div><button id="jg-nose" class="jg-link">No sé</button>`;
    $("jg-ok").addEventListener("click", () => { const t = $("jg-txt").value.trim(); if (!t) { aviso("Escribe un nombre o toca «No sé»"); return; } responderPersonaje(acierta(p, t)); });
    $("jg-txt").addEventListener("keydown", (e) => { if (e.key === "Enter") $("jg-ok").click(); });
    $("jg-nose").addEventListener("click", () => responderPersonaje(false));
  }
}
function pintarPistas() {
  const p = actual();
  $("jg-pistas").innerHTML = p.p.slice(0, sesion.pistas).map((x, i) => `<div class="jg-pista"><span class="num">${i + 1}</span><span>${esc(x[0])}</span></div>`).join("");
  $("jg-otra").hidden = sesion.respondido || sesion.pistas >= p.p.length;
  $("jg-vale").textContent = sesion.respondido ? "" : `Vale ${valor()} punto${valor() === 1 ? "" : "s"}`;
}
$("jg-otra").addEventListener("click", () => { if (sesion.respondido) return; sesion.pistas++; pintarPistas(); });
function opciones(p) {
  const todos = Juegos.personajes().filter(x => x.n !== p.n && x.g === p.g);
  const elegidos = [], nombres = new Set([p.n]);
  mezclar(todos.filter(x => x.t === p.t)).concat(mezclar(todos.filter(x => x.t !== p.t))).forEach(x => { if (elegidos.length < 3 && !nombres.has(x.n)) { elegidos.push(x); nombres.add(x.n); } });
  return mezclar(elegidos.concat([p]));
}
const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9ñ ]/g, " ").replace(/\b(el|la|los|las)\b/g, " ").replace(/\s+/g, " ").trim();
function distancia(a, b) {
  const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
}
function acierta(p, txt) {
  const t = norm(txt);
  return [p.n].concat(p.a || []).some(n => { const x = norm(n); const tol = x.length >= 9 ? 2 : x.length >= 5 ? 1 : 0; return t === x || distancia(t, x) <= tol; });
}
function responderPersonaje(acerto, boton) {
  if (sesion.respondido) return;
  sesion.respondido = true;
  const p = actual(), puntos = acerto ? valor() : 0;
  if (boton) {
    document.querySelectorAll(".jg-op").forEach(b => { b.disabled = true; if (b.textContent === p.n) b.classList.add("bien"); });
    if (!acerto) boton.classList.add("mal");
  } else { const i = $("jg-txt"); if (i) i.disabled = true; const ok = $("jg-ok"); if (ok) ok.disabled = true; }
  const usadas = sesion.pistas;
  sesion.pistas = p.p.length;
  pintarPistas();
  document.querySelectorAll(".jg-pista").forEach((el, i) => {
    const ref = p.p[i][1];
    if (!ref) return;
    const a = document.createElement("a");
    a.className = "jg-ref"; a.textContent = ref;
    const dest = destino(ref);
    if (dest) a.href = "biblia.html#" + dest;
    el.appendChild(a);
  });
  $("jg-otra").hidden = true;
  terminarTurno(acerto, usadas, puntos, `${acerto ? "¡Correcto!" : "Era…"} <b>${esc(p.n)}</b>`, '<button class="jg-link" id="jg-corregir">Corregir este personaje</button>');
  $("jg-corregir").addEventListener("click", () => abrirEditor(p));
}
function destino(ref) {
  try { const r = window.Refs && Refs.parse(ref.split(";")[0]); const x = r && r.refs && r.refs[0]; return x ? `${x.b}.${x.c1}.${x.v1 || 1}` : null; }
  catch (e) { return null; }
}

// Fin de cada turno: puntos, nivel y botón «Siguiente»
function terminarTurno(acerto, pistas, puntos, titulo, extra) {
  const x = actual();
  sesion.puntos += puntos;
  if (acerto) sesion.aciertos++;
  let cambio = "";
  if (sesion.repaso) {
    const antes = Juegos.etapa(x.id);
    Juegos.registrar(x.id, acerto, pistas);
    const despues = Juegos.etapa(x.id);
    if (antes !== despues) { cambio = `${ETAPA[antes]} → ${ETAPA[despues]}`; sesion.cambios.push([x.tipo === "p" ? x.n : x.ref, despues]); }
  }
  cuqui(acerto ? "feliz" : "triste", acerto ? "¡Bien!" : "La próxima sale 🙂");
  const r = $("jg-resultado");
  r.hidden = false;
  r.className = "jg-resultado " + (acerto ? "bien" : "mal");
  r.innerHTML = `<p class="jg-res-tit">${titulo}</p>` +
    `<p class="jg-res-sub">${acerto ? `+${puntos} punto${puntos === 1 ? "" : "s"}` : "Sin puntos esta vez"}${cambio ? " · " + cambio : ""}</p>` +
    `<div class="jg-res-acc">${extra || "<span></span>"}<button class="jg-btn" id="jg-sig">${sesion.i + 1 < sesion.lista.length ? "Siguiente" : "Ver resultado"}</button></div>`;
  $("jg-sig").addEventListener("click", siguiente);
  setTimeout(() => r.scrollIntoView({ behavior: "smooth", block: "nearest" }), 50);
}
function siguiente() {
  sesion.i++;
  if (sesion.i < sesion.lista.length) { turno(); window.scrollTo(0, 0); return; }
  $("jg-barra").style.width = "100%";
  fin();
}
function fin() {
  const s = sesion, total = s.lista.length;
  const crecieron = s.cambios.filter(c => c[1] === "planta" || c[1] === "arbol");
  $("v-fin").innerHTML = `<div class="jg-fin">
      <img class="jg-fin-cq" data-cara="${s.aciertos === total ? "celebrando" : "feliz"}" src="${cqSrc(s.aciertos === total ? "celebrando" : "feliz")}" alt="Cuqui">
      <p class="jg-fin-tit">${s.aciertos} de ${total} correctos</p>
      <p class="jg-fin-sub">${s.puntos} punto${s.puntos === 1 ? "" : "s"}${s.repaso ? "" : " · juego libre (no cambia tu repaso)"}</p>
      ${crecieron.length ? `<p class="jg-fin-crec">Crecieron: ${crecieron.map(c => esc(c[0]) + " " + ETAPA[c[1]]).join(", ")}</p>` : ""}
      <button class="jg-btn" id="fin-menu">Volver a Juegos</button>
    </div>`;
  sesion = null;
  history.replaceState({ v: "fin" }, "", "#fin");
  mostrar("fin");
  $("fin-menu").addEventListener("click", () => { history.replaceState({ v: "menu" }, "", "#menu"); mostrar("menu"); });
}

// ======================= Juegos de versículos =======================
const palabras = (t) => t.split(/\s+/).filter(Boolean);
const limpia = (w) => w.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9ñ]/g, "");
function cabecera(x, tx, mostrarRef) {
  const pas = x.pas ? `<small class="jg-pasaje">Pasaje ${esc(x.pas.ref)} · ${x.pas.i} de ${x.pas.n}</small>` : "";
  $("jg-pistas").innerHTML = `<div class="jg-verso-cab"><b>${mostrarRef ? esc(x.ref) : "¿Cuál es el versículo?"}</b><small>${esc(tx.ver)}</small>${mostrarRef ? pas : ""}</div>`;
}
function versoCompleto(x, tx) {
  return `<div class="jg-verso-final"><p>${esc(tx.t)}</p><a href="biblia.html#${esc(x.pid.split("-")[0])}">${esc(x.ref)} · ${esc(tx.ver)}</a></div>`;
}
// Resultado de un juego de versículo: errores → acierto y si sube de nivel
function cerrarVerso(acerto, pistas, puntos, msg) {
  const x = actual(), tx = textos[x.pid];
  if (!$("jg-resp").querySelector(".jg-verso-final")) $("jg-resp").insertAdjacentHTML("beforeend", versoCompleto(x, tx));
  terminarTurno(acerto, pistas, puntos, msg, botonYa(x));
  conectarYa(x);
}
const botonYa = (x) => `<button class="jg-link" id="jg-ya">Ya lo memoricé</button>`;
function conectarYa(x) {
  const b = $("jg-ya");
  if (b) b.addEventListener("click", () => { Juegos.memorizado(x.pid, true); b.replaceWith(Object.assign(document.createElement("span"), { className: "jg-ok-mem", textContent: "✓ En Memorizados" })); });
}

// 1) Ordenar trozos
function jOrdenar(x, tx) {
  cabecera(x, tx, true);
  const w = palabras(tx.t), n = Math.max(3, Math.min(6, Math.round(w.length / 5)));
  const trozos = [];
  for (let i = 0; i < n; i++) trozos.push(w.slice(Math.round(i * w.length / n), Math.round((i + 1) * w.length / n)).join(" "));
  let orden = mezclar(trozos.map((t, i) => i));
  if (orden.every((v, i) => v === i)) orden.reverse();
  let sig = 0;
  $("jg-resp").innerHTML = `<div class="jg-armado" id="jg-armado"><span class="jg-vacio">Toca los trozos en orden…</span></div><div class="jg-trozos" id="jg-trozos"></div>`;
  orden.forEach(i => {
    const b = document.createElement("button");
    b.className = "jg-trozo"; b.textContent = trozos[i];
    b.addEventListener("click", () => {
      if (sesion.respondido) return;
      if (i === sig) {
        const a = $("jg-armado"); if (sig === 0) a.innerHTML = "";
        a.insertAdjacentHTML("beforeend", `<span class="jg-pieza">${esc(trozos[i])}</span> `);
        b.remove(); sig++;
        if (sig === trozos.length) { sesion.respondido = true; const e = sesion.errores; cerrarVerso(e <= 1, e === 0 ? 1 : e === 1 ? 2 : 3, Math.max(0, 3 - e), e === 0 ? "¡Perfecto!" : e <= 1 ? "¡Bien! Con un error" : `Lo armaste, con ${e} errores`); }
      } else {
        sesion.errores++;
        b.classList.remove("temblar"); void b.offsetWidth; b.classList.add("temblar");
        $("jg-vale").textContent = `Errores: ${sesion.errores}`;
      }
    });
    $("jg-trozos").appendChild(b);
  });
}

// 2) Completar: se esconden palabras y eliges la correcta entre tres
function jCompletar(x, tx) {
  cabecera(x, tx, true);
  const w = palabras(tx.t);
  const candidatas = w.map((p, i) => [i, limpia(p)]).filter(([, c]) => c.length >= 4);
  const nv = Juegos.nivel(x.id), cuantos = Math.min(candidatas.length, nv >= 3 ? 5 : 3);
  const ocultas = mezclar(candidatas).slice(0, Math.max(1, cuantos)).map(c => c[0]).sort((a, b) => a - b);
  let k = 0;
  const pintar = () => {
    $("jg-resp").innerHTML = `<p class="jg-hueco-txt">${w.map((p, i) => {
      const j = ocultas.indexOf(i);
      if (j < 0 || j < k) return esc(p);
      const punt = p.match(/[^\p{L}\p{N}]+$/u);
      return `<span class="jg-hueco${j === k ? " activo" : ""}">${"_".repeat(Math.max(3, limpia(p).length))}</span>${punt ? esc(punt[0]) : ""}`;
    }).join(" ")}</p><div class="jg-ops" id="jg-ops"></div>`;
    if (k >= ocultas.length) return;
    const correcta = w[ocultas[k]].replace(/[^\p{L}\p{N}]+$/u, "").replace(/^[^\p{L}\p{N}]+/u, "");
    const otras = mezclar([...new Set(w.map(p => p.replace(/[^\p{L}\p{N}]+/gu, "")).filter(p => p.length >= 4 && limpia(p) !== limpia(correcta)))]).slice(0, 2);
    const relleno = ["camino", "palabra", "corazón", "señor", "tiempo", "verdad", "gracia", "pueblo"].filter(p => limpia(p) !== limpia(correcta) && !otras.some(o => limpia(o) === limpia(p)));
    while (otras.length < 2) otras.push(relleno.shift());
    mezclar(otras.concat([correcta])).forEach(o => {
      const b = document.createElement("button");
      b.className = "jg-op"; b.textContent = o;
      b.addEventListener("click", () => {
        if (limpia(o) === limpia(correcta)) { k++; if (k >= ocultas.length) { pintar(); sesion.respondido = true; const e = sesion.errores; cerrarVerso(e <= 1, e === 0 ? 1 : e === 1 ? 2 : 3, Math.max(0, 3 - e), e === 0 ? "¡Perfecto!" : e <= 1 ? "¡Bien! Con un error" : `Completo, con ${e} errores`); } else pintar(); }
        else { sesion.errores++; b.classList.add("mal"); b.disabled = true; $("jg-vale").textContent = `Errores: ${sesion.errores}`; }
      });
      $("jg-ops").appendChild(b);
    });
  };
  pintar();
}

// 3) Primeras letras: lo dices de memoria y te calificas
function jLetras(x, tx) {
  cabecera(x, tx, true);
  const iniciales = palabras(tx.t).map(p => p.replace(/(\p{L})[\p{L}\p{M}]*/u, "$1")).join(" ");
  $("jg-resp").innerHTML = `<p class="jg-iniciales">${esc(iniciales)}</p><p class="jg-nota">Dilo en voz alta o en tu mente, y después revisa.</p><button class="jg-btn" id="jg-revelar">Mostrar versículo</button>`;
  $("jg-revelar").addEventListener("click", () => {
    $("jg-resp").innerHTML = versoCompleto(x, tx) + `<p class="jg-nota">¿Cómo te fue?</p><div class="jg-auto"><button class="jg-op" data-r="bien">Lo sabía</button><button class="jg-op" data-r="costo">Me costó</button><button class="jg-op" data-r="no">No lo sabía</button></div>`;
    document.querySelectorAll(".jg-auto [data-r]").forEach(b => b.addEventListener("click", () => {
      if (sesion.respondido) return;
      sesion.respondido = true;
      document.querySelectorAll(".jg-auto button").forEach(z => z.disabled = true);
      b.classList.add(b.dataset.r === "no" ? "mal" : "bien");
      const r = b.dataset.r;
      cerrarVerso(r !== "no", r === "bien" ? 1 : 3, r === "bien" ? 3 : r === "costo" ? 1 : 0, r === "bien" ? "¡Muy bien!" : r === "costo" ? "Vas bien, sigue practicando" : "Ya lo vas a lograr");
    }));
  });
}

// 4) ¿Dónde está?: el versículo y cuatro citas
function jDonde(x, tx) {
  $("jg-pistas").innerHTML = `<div class="jg-verso-cab"><b>¿Dónde está este versículo?</b><small>${esc(tx.ver)}</small></div><div class="jg-verso-final"><p>${esc(tx.t)}</p></div>`;
  const otros = mezclar(Juegos.versiculos().filter(v => v.ref !== x.ref)).slice(0, 3).map(v => v.ref);
  // si tienes pocos versículos, se inventan citas cercanas
  const p = window.Refs && Refs.parse(x.ref);
  const r0 = p && p.refs && p.refs[0];
  let intento = 0;
  while (otros.length < 3 && r0 && intento++ < 30) {
    const c = Math.max(1, r0.c1 + Math.round((Math.random() - .5) * 8)), v = Math.max(1, r0.v1 + Math.round((Math.random() - .5) * 12));
    const ref = Refs.formato({ b: r0.b, c1: c, v1: v, c2: c, v2: v });
    if (ref !== x.ref && !otros.includes(ref)) otros.push(ref);
  }
  $("jg-resp").innerHTML = '<div class="jg-ops una" id="jg-ops"></div>';
  mezclar(otros.concat([x.ref])).forEach(o => {
    const b = document.createElement("button");
    b.className = "jg-op"; b.textContent = o;
    b.addEventListener("click", () => {
      if (sesion.respondido) return;
      if (o === x.ref) {
        sesion.respondido = true;
        b.classList.add("bien"); document.querySelectorAll("#jg-ops .jg-op").forEach(z => z.disabled = true);
        const e = sesion.errores;
        terminarTurno(e === 0, e === 0 ? 1 : 3, e === 0 ? 3 : 1, e === 0 ? `¡Correcto! <b>${esc(x.ref)}</b>` : `Era <b>${esc(x.ref)}</b>`, botonYa(x));
        conectarYa(x);
      } else { sesion.errores++; b.classList.add("mal"); b.disabled = true; }
    });
    $("jg-ops").appendChild(b);
  });
}

// 5) De memoria: solo la cita; escribes el versículo
function jMemoria(x, tx) {
  cabecera(x, tx, true);
  $("jg-resp").innerHTML = `<textarea id="jg-memo" class="jg-campo jg-memo" rows="5" placeholder="Escribe el versículo de memoria…"></textarea><div class="jg-res-acc"><button class="jg-link" id="jg-nose">No me acuerdo</button><button class="jg-btn" id="jg-ok">Revisar</button></div>`;
  $("jg-nose").addEventListener("click", () => revisar(""));
  $("jg-ok").addEventListener("click", () => { const t = $("jg-memo").value.trim(); if (!t) { aviso("Escribe el versículo o toca «No me acuerdo»"); return; } revisar(t); });
  function revisar(escrito) {
    if (sesion.respondido) return;
    sesion.respondido = true;
    const orig = palabras(tx.t), a = orig.map(limpia).filter(Boolean), b = palabras(escrito).map(limpia).filter(Boolean);
    // palabras en el orden correcto (subsecuencia común más larga)
    const m = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
    for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) m[i][j] = a[i] === b[j] ? m[i + 1][j + 1] + 1 : Math.max(m[i + 1][j], m[i][j + 1]);
    const ok = new Set(); let i = 0, j = 0;
    while (i < a.length && j < b.length) { if (a[i] === b[j]) { ok.add(i); i++; j++; } else if (m[i + 1][j] >= m[i][j + 1]) i++; else j++; }
    const sim = a.length ? m[0][0] / Math.max(a.length, b.length) : 0;
    let k = -1;
    const marcado = orig.map(p => { if (limpia(p)) k++; return ok.has(k) || !limpia(p) ? esc(p) : `<mark class="falta">${esc(p)}</mark>`; }).join(" ");
    $("jg-memo").disabled = true;
    $("jg-resp").querySelector(".jg-res-acc").remove();
    $("jg-resp").insertAdjacentHTML("beforeend", `<div class="jg-verso-final"><p>${marcado}</p><a href="biblia.html#${esc(x.pid.split("-")[0])}">${esc(x.ref)} · ${esc(tx.ver)}</a></div><p class="jg-nota">Acertaste el ${Math.round(sim * 100)}% de las palabras${sim < 1 && escrito ? " (marcadas: las que faltaron o cambiaron)" : ""}.</p>`);
    terminarTurno(sim >= .75, sim >= .9 ? 1 : 3, sim >= .9 ? 3 : sim >= .75 ? 2 : 0, sim >= .9 ? "¡Excelente!" : sim >= .75 ? "¡Casi perfecto!" : "Sigue practicando", botonYa(x));
    conectarYa(x);
  }
}

// ======================= Mis versículos =======================
const ORIGEN = { dest: "Destacado", apu: "De un apunte", dia: "Versículo del día", cita: "Escrito por ti", biblia: "Desde la Biblia" };
// Buscador: por cita («Sal 23», «jn 3:16») o por parte del nombre («corin»)
const sinTildes = (t) => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
function coincide(v, q) {
  if (!q) return true;
  const r = (Refs.parse(q).refs || [])[0];
  if (r) {
    const [b, c, n] = v.pid.split(".");
    return b === r.b && (+c >= r.c1 && +c <= (r.c2 || r.c1)) && (r.v1 == null || (+n >= r.v1 && +n <= (r.v2 || r.v1)));
  }
  if (!/\d\s*$/.test(q) || /^[123]\s*$/.test(q)) {   // solo el libro, abreviado: «jn», «1 co», «fil»
    const l = (Refs.parse(q + " 1").refs || [])[0];
    if (l && v.pid.split(".")[0] === l.b) return true;
  }
  return sinTildes(v.ref).replace(/\s+/g, " ").includes(sinTildes(q).replace(/\s+/g, " ").trim());
}
function pintarVersos() {
  const aj = Juegos.ajustes();
  $("auto-dest").checked = aj.dest; $("auto-apu").checked = aj.apu; $("auto-dia").checked = aj.dia;
  const todos = Juegos.versiculos(), q = $("versos-buscar").value.trim();
  $("versos-buscar").hidden = todos.length + Juegos.versiculos(true).length < 6;
  const l = todos.filter(v => coincide(v, q));
  $("versos-lista").innerHTML = l.length ? `<p class="jg-grupo">${q ? `${l.length} de ${todos.length}` : `${l.length} para practicar`}</p>` + l.map(v => `<div class="jg-pers"><button class="jg-pers-n jg-ver-cap" data-pid="${esc(v.pid)}" title="Ver el capítulo">${esc(v.ref)}</button><small>${esc(ORIGEN[v.o] || "")}${v.f ? " · " + esc(v.f.split("-").reverse().join("/")) : ""}</small><span class="jg-pers-et">${Juegos.etapa(v.id) === "nuevo" ? "" : ETAPA[Juegos.etapa(v.id)]}<button class="jg-ya" data-pid="${esc(v.pid)}" aria-label="Ya lo memoricé" title="Ya lo memoricé">✓</button><button class="jg-quitar" data-pid="${esc(v.pid)}" aria-label="Quitar">×</button></span></div>`).join("")
    : q ? '<p class="jg-nota">Ningún versículo para practicar coincide con la búsqueda.</p>'
    : '<p class="jg-nota">Todavía no tienes versículos. Activa «Agregar solos», agrégalos a mano, o toca «🧩 Memorizar» en un versículo de la Biblia.</p>';
  $("versos-lista").querySelectorAll(".jg-quitar").forEach(b => b.addEventListener("click", () => {
    if (!confirm("¿Quitar este versículo de tus juegos? No volverá a agregarse solo.")) return;
    Juegos.quitarVersiculo(b.dataset.pid); pintarVersos();
  }));
  $("versos-lista").querySelectorAll(".jg-ya").forEach(b => b.addEventListener("click", () => {
    Juegos.memorizado(b.dataset.pid, true); aviso("¡Bien! Lo pasé a Memorizados 🌳"); pintarVersos();
  }));
  const m = Juegos.versiculos(true).filter(v => coincide(v, q));
  $("versos-mem").hidden = !m.length;
  if (q && m.length) $("versos-mem").open = true;
  $("versos-mem-tit").textContent = `Memorizados (${m.length})`;
  $("versos-mem-lista").innerHTML = m.map(v => `<div class="jg-pers"><button class="jg-pers-n jg-ver-cap" data-pid="${esc(v.pid)}" title="Ver el capítulo">${esc(v.ref)}</button><small>${esc(ORIGEN[v.o] || "")}</small><span class="jg-pers-et"><button class="jg-olvide" data-pid="${esc(v.pid)}">Lo olvidé</button></span></div>`).join("");
  $("versos-mem-lista").querySelectorAll(".jg-olvide").forEach(b => b.addEventListener("click", () => {
    Juegos.memorizado(b.dataset.pid, false); aviso("Volvió a tus juegos"); pintarVersos();
  }));
}
["dest", "apu", "dia"].forEach(k => $("auto-" + k).addEventListener("change", async () => {
  const aj = Juegos.ajustes(); aj[k] = $("auto-" + k).checked;
  Juegos.ponerAjustes(aj);
  if (aj[k]) { const n = await agregarSolos(); aviso(n ? `Se agregaron ${n} versículo${n === 1 ? "" : "s"}` : "Listo: se irán sumando solos"); }
  pintarVersos();
}));
$("versos-agregar").addEventListener("click", abrirAgregar);
$("versos-buscar").addEventListener("input", pintarVersos);
document.addEventListener("click", (e) => { const b = e.target.closest(".jg-ver-cap"); if (b) verCapitulo(b.dataset.pid); });

// ---------- Vista previa del capítulo: se ven tus versículos marcados y se pueden quitar ahí mismo ----------
const capitulos = {};   // "JHN.3" → { v: [[n, texto]], ver }
async function textoCapitulo(bc) {
  if (capitulos[bc]) return capitulos[bc];
  if (typeof Nube !== "undefined" && Nube.activa && Nube.activa() && navigator.onLine) {
    try {
      const d = await Nube.llamar("biblia.pasaje", { v: "ntv", ids: [bc] });
      contarLectura(d.fums);
      const v = d.partes.map(p => [+p[1], String(p[2]).replace(/\s+/g, " ").trim()]).filter(x => x[0] && x[1]);
      if (v.length) return (capitulos[bc] = { v, ver: "NTV" });
    } catch (e) {}
  }
  if (!rv) rv = await dbLeer("rv1909-v1");
  const [b, c] = bc.split("."), cap = rv && rv[b] && rv[b][+c];
  if (!cap) return null;
  const v = Object.keys(cap).map(Number).filter(n => n && cap[n]).sort((a, b2) => a - b2).map(n => [n, cap[n]]);
  return (capitulos[bc] = { v, ver: "RV 1909" });
}
let capAbierto = null, capFoco = null;
async function verCapitulo(pid, sinMover) {
  const [b, c] = pid.split("."), bc = `${b}.${c}`;
  capAbierto = bc; if (!sinMover) capFoco = pid;
  $("cap-tit").textContent = Refs.formato({ b, c1: +c, v1: null, c2: +c });
  $("cap-biblia").href = `biblia.html#${pid}`;
  $("velo").hidden = false; $("hoja-cap").hidden = false;
  if (!sinMover) { $("cap-texto").innerHTML = '<p class="jg-nota">Cargando el capítulo…</p>'; $("cap-nota").textContent = ""; }
  const d = await textoCapitulo(bc);
  if (capAbierto !== bc) return;
  if (!d) { $("cap-texto").innerHTML = '<p class="jg-nota">No pude cargar el capítulo. Con internet se ve en NTV; sin internet, descarga la RV 1909 en la Biblia.</p>'; return; }
  const practica = new Set(Juegos.versiculos().map(v => v.pid)), memo = new Set(Juegos.versiculos(true).map(v => v.pid));
  const n = [...practica, ...memo].filter(p => p.startsWith(bc + ".")).length;
  $("cap-nota").textContent = `${d.ver} · ${n ? `${n} versículo${n === 1 ? "" : "s"} de este capítulo en tus juegos` : "Ningún versículo de este capítulo en tus juegos"}`;
  $("cap-texto").innerHTML = d.v.map(([num, t]) => {
    const p = `${bc}.${num}`, en = practica.has(p), mm = memo.has(p);
    return `<p class="jg-cap-v${en ? " en" : ""}${mm ? " memo" : ""}" data-pid="${p}"><sup>${num}</sup> ${esc(t)}${en || mm ? `<span class="jg-cap-acc">${mm ? "<small>🌳 Memorizado</small>" : ""}<button class="jg-cap-quitar" data-pid="${p}">Quitar</button></span>` : ""}</p>`;
  }).join("");
  $("cap-texto").querySelectorAll(".jg-cap-quitar").forEach(bt => bt.addEventListener("click", () => {
    Juegos.quitarVersiculo(bt.dataset.pid);
    aviso("Quitado de tus juegos");
    verCapitulo(bt.dataset.pid, true);
    pintarVersos();
  }));
  if (!sinMover && capFoco) { const f = $("cap-texto").querySelector(`[data-pid="${capFoco}"]`); if (f) setTimeout(() => f.scrollIntoView({ block: "center" }), 60); }
}

// Cita → versículos sueltos (de a uno). Si la cita abarca más de «max» versículos
// (o pasa a otro capítulo) se toma como pasaje de estudio y no se agrega.
const MAX_MANO = 10;
function versosDe(r, max) {
  if (!r || r.v1 == null) return [];
  if (r.c2 && r.c2 !== r.c1) return [];
  const v2 = r.v2 || r.v1;
  if (v2 - r.v1 + 1 > max) return [];
  const l = [];
  for (let v = r.v1; v <= v2; v++) l.push({ pid: `${r.b}.${r.c1}.${v}`, ref: Refs.formato({ b: r.b, c1: r.c1, v1: v, c2: r.c1, v2: v }) });
  return l;
}
// ---------- De dónde salen los versículos ----------
// Solo los versículos pintados (los comentarios de estudio y las notas no cuentan).
// Los pintados seguidos del mismo color forman un pasaje: cada versículo va por separado y salen juntos.
function candidatosDest() {
  const marcas = leerLS("miDiario.biblia.marcas", {}), nombres = leerLS("miDiario.biblia.categorias", null);
  const NOMBRES = ["Amarillo", "Rosa", "Azul", "Verde", "Rhema", "Morado"];
  const ks = Object.entries(marcas).filter(([, m]) => m && !m.borrado && m.c != null).map(([k]) => k)
    .sort((a, b) => ordenBiblico(a) - ordenBiblico(b));
  const l = ks.map(k => { const [b, c, v] = k.split("."), m = marcas[k]; return { b, c, v: +v, col: m.c, pid: `${b}.${c}.${v}`, ref: Refs.formato({ b, c1: +c, v1: +v, c2: +c, v2: +v }), sub: (nombres && nombres[m.c]) || NOMBRES[m.c] || "" }; });
  // tramos de versículos seguidos con el mismo color
  for (let i = 0; i < l.length;) {
    let j = i;
    while (j + 1 < l.length && l[j + 1].b === l[i].b && l[j + 1].c === l[i].c && l[j + 1].v === l[j].v + 1 && l[j + 1].col === l[i].col) j++;
    if (j > i) for (let k = i; k <= j; k++) l[k].sub += ` · pasaje ${l[i].ref.split(":").pop()}-${l[j].v}`;
    i = j + 1;
  }
  return l;
}
// ¿Este versículo agregado solo ya no corresponde? (solo si su marca está en este celular)
function sobraDest(pid, r) {
  if (r.o !== "dest") return false;
  const m = leerLS("miDiario.biblia.marcas", {})[pid];
  if (!m) return false;                 // la marca no está aquí (otro dispositivo): no tocar
  return !!(m.borrado || m.c == null);   // solo comentario o nota
}
async function candidatosApu() {
  const indice = leerLS("miDiario.apuntes.indice", {}), grupos = [];
  for (const [id, a] of Object.entries(indice)) {
    if (!a || a.borrado) continue;
    const c = await dbLeer("apunte:" + id);
    const refs = [];
    const buscar = (x) => { if (Array.isArray(x)) { if (x[1] === "c" && typeof x[0] === "string") refs.push(x[0]); else x.forEach(buscar); } else if (x && typeof x === "object") Object.values(x).forEach(buscar); };
    if (c && c.b) buscar(c.b);
    const vistos = new Set(), l = [];
    refs.forEach(t => (Refs.parse(t).refs || []).forEach(r => versosDe(r, MAX_MANO).forEach(x => { if (!vistos.has(x.pid)) { vistos.add(x.pid); l.push(x); } })));
    if (l.length) grupos.push({ ti: a.ti || "Sin título", l });
  }
  return grupos;
}
function candidatosDia(dias) {
  const l = [];
  for (let i = 0; i < dias; i++) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const vd = versiculoDelDia(d), r = vd && Refs.parse(vd.cita).refs[0];
    const sub = i === 0 ? "Hoy" : i === 1 ? "Ayer" : d.toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "short" });
    versosDe(r, MAX_MANO).forEach(x => { if (!l.some(y => y.pid === x.pid)) l.push(Object.assign(x, { sub })); });
  }
  return l;
}
// Agregar solos: según los interruptores; nunca vuelve a agregar lo que quitaste
async function agregarSolos() {
  const aj = Juegos.ajustes();
  let n = 0;
  if (aj.dest) candidatosDest().forEach(x => { if (Juegos.agregarSiFalta(x.pid, x.ref, "dest")) n++; });
  if (aj.dia) candidatosDia(1).forEach(x => { if (Juegos.agregarSiFalta(x.pid, x.ref, "dia")) n++; });
  if (aj.apu) (await candidatosApu()).forEach(g => g.l.forEach(x => { if (Juegos.agregarSiFalta(x.pid, x.ref, "apu")) n++; }));
  return n;
}

let elegidos = new Map(), fuente = "cita";
function abrirAgregar() {
  elegidos = new Map();
  $("velo").hidden = false; $("hoja-agregar").hidden = false;
  ponerFuente("cita");
}
document.querySelectorAll("#ag-fuente button").forEach(b => b.addEventListener("click", () => ponerFuente(b.dataset.f)));
function contar() { $("ag-cuenta").textContent = elegidos.size ? `${elegidos.size} elegido${elegidos.size === 1 ? "" : "s"}` : ""; }
function filaElegible(pid, ref, sub, origen) {
  const ya = Juegos.tieneVersiculo(pid);
  return `<label class="jg-elegir${ya ? " ya" : ""}"><input type="checkbox" data-pid="${esc(pid)}" data-ref="${esc(ref)}" data-o="${origen}"${ya ? " disabled checked" : elegidos.has(pid) ? " checked" : ""}><span><b>${esc(ref)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}${ya ? "<small>Ya está en tus juegos</small>" : ""}</span></label>`;
}
function conectarChecks() {
  const t = $("ag-todos");
  if (t) t.addEventListener("click", () => {
    const cs = [...$("ag-cuerpo").querySelectorAll("input[data-pid]:not(:disabled)")];
    const todos = cs.every(c => c.checked);
    cs.forEach(c => { c.checked = !todos; if (c.checked) elegidos.set(c.dataset.pid, [c.dataset.ref, c.dataset.o]); else elegidos.delete(c.dataset.pid); });
    t.textContent = todos ? "Elegir todos" : "Quitar todos";
    contar();
  });
  $("ag-cuerpo").querySelectorAll("input[data-pid]").forEach(c => c.addEventListener("change", () => {
    if (c.checked) elegidos.set(c.dataset.pid, [c.dataset.ref, c.dataset.o]); else elegidos.delete(c.dataset.pid);
    contar();
  }));
}
async function ponerFuente(f) {
  fuente = f;
  document.querySelectorAll("#ag-fuente button").forEach(b => b.classList.toggle("activo", b.dataset.f === f));
  const cuerpo = $("ag-cuerpo");
  contar();
  if (f === "cita") {
    cuerpo.innerHTML = `<label class="jg-etq">Escribe una o más citas<input id="ag-cita" class="jg-campo" placeholder="Ej.: Jn 3:16; Sal 23:1-3; Fil 4:13"></label><p id="ag-ok" class="jg-nota"></p><p class="jg-nota">Cada versículo queda por separado (hasta ${MAX_MANO} por cita).</p>`;
    $("ag-cita").addEventListener("input", () => {
      elegidos = new Map();
      const p = Refs.parse($("ag-cita").value);
      let largo = false;
      (p.refs || []).forEach(r => { const vs = versosDe(r, MAX_MANO); if (!vs.length) largo = true; vs.forEach(x => { if (!Juegos.tieneVersiculo(x.pid)) elegidos.set(x.pid, [x.ref, "cita"]); }); });
      $("ag-ok").textContent = elegidos.size ? "✓ " + [...elegidos.values()].map(x => x[0]).join(" · ") : ($("ag-cita").value.trim() ? (largo ? `Elige hasta ${MAX_MANO} versículos del mismo capítulo` : "Escribe la cita así: Jn 3:16 o Salmos 23:1-3") : "");
      contar();
    });
    setTimeout(() => { const c = $("ag-cita"); if (c) c.focus(); }, 120);
  } else if (f === "dest") {
    const l = candidatosDest();
    cuerpo.innerHTML = l.length ? botonTodos() + `<div class="jg-elegibles">${l.map(x => filaElegible(x.pid, x.ref, x.sub, "dest")).join("")}</div>`
      : '<p class="jg-nota">No tienes versículos destacados todavía.</p>';
    conectarChecks();
  } else if (f === "apu") {
    cuerpo.innerHTML = '<p class="jg-nota">Buscando citas en tus apuntes…</p>';
    const grupos = await candidatosApu();
    if (fuente !== "apu") return;
    cuerpo.innerHTML = grupos.length ? botonTodos() + `<div class="jg-elegibles">${grupos.map(g => `<p class="jg-grupo">${esc(g.ti)}</p>` + g.l.map(x => filaElegible(x.pid, x.ref, "", "apu")).join("")).join("")}</div>`
      : '<p class="jg-nota">No encontré citas bíblicas en tus apuntes de este dispositivo.</p>';
    conectarChecks();
  } else if (f === "dia") {
    cuerpo.innerHTML = botonTodos() + `<div class="jg-elegibles">${candidatosDia(14).map(x => filaElegible(x.pid, x.ref, x.sub, "dia")).join("")}</div>`;
    conectarChecks();
  }
}
function botonTodos() { return '<button class="jg-link jg-todos" id="ag-todos">Elegir todos</button>'; }
function versiculoDelDia(fecha) {   // el mismo cálculo que el inicio
  const lista = window.VERSICULOS || [];
  if (!lista.length) return null;
  const dia = Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate()) / 86400000;
  return lista[(dia * 7919) % lista.length];
}
const ORDEN_LIBROS = "GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV".split(" ");
function ordenBiblico(k) { const [b, c, v] = k.split("."); return ORDEN_LIBROS.indexOf(b) * 1e6 + (+c) * 1e3 + (+v); }
function leerLS(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
$("ag-listo").addEventListener("click", () => {
  if (!elegidos.size) { aviso("Elige al menos un versículo"); return; }
  elegidos.forEach(([ref, o], pid) => Juegos.agregarVersiculo(pid, ref, o));
  aviso(`${elegidos.size} versículo${elegidos.size === 1 ? "" : "s"} agregado${elegidos.size === 1 ? "" : "s"}`);
  cerrarHojas();
  if (vista === "versos") pintarVersos(); else pintarMenu();
});

// ======================= Personajes: ver, corregir y agregar =======================
function pintarMis() {
  const q = norm($("mis-buscar").value);
  const l = Juegos.personajes().filter(p => !q || norm(p.n + " " + (p.a || []).join(" ")).includes(q))
    .sort((a, b) => (a.t === b.t ? 0 : a.t === "AT" ? -1 : 1));
  $("mis-lista").innerHTML = l.map(p => `<button class="jg-pers" data-id="${esc(p.id)}"><span class="jg-pers-n">${esc(p.n)}${p.propio ? ' <em>tuyo</em>' : p.corregido ? ' <em>corregido</em>' : ""}</span><small>${p.t === "AT" ? "Antiguo" : "Nuevo"} Testamento · ${p.p.length} pistas</small><span class="jg-pers-et">${Juegos.etapa(p.id) === "nuevo" ? "" : ETAPA[Juegos.etapa(p.id)]}</span></button>`).join("") ||
    '<p class="jg-nota">No encontré ese personaje. Puedes agregarlo.</p>';
  $("mis-lista").querySelectorAll(".jg-pers").forEach(b => b.addEventListener("click", () => abrirEditor(Juegos.personajes().find(p => p.id === b.dataset.id))));
}
$("mis-buscar").addEventListener("input", pintarMis);
$("mis-nuevo").addEventListener("click", () => abrirEditor(null));

let editando = null;
function abrirEditor(p) {
  editando = p;
  $("hp-tit").textContent = !p ? "Nuevo personaje" : p.propio ? "Tu personaje" : "Corregir personaje";
  $("hp-n").value = p ? p.n : "";
  $("hp-a").value = p && p.a ? p.a.join(", ") : "";
  $("hp-g").value = p ? p.g : "m";
  $("hp-t").value = p ? p.t : "AT";
  const pistas = (p ? p.p : []).concat([["", ""], ["", ""], ["", ""], ["", ""], ["", ""]]).slice(0, Math.max(5, p ? p.p.length : 0));
  $("hp-pistas").innerHTML = pistas.map((x, i) => `<div class="jg-hp-pista"><span class="num">${i + 1}</span><input class="jg-campo pista" maxlength="180" placeholder="Pista en primera persona" value="${esc(x[0])}"><input class="jg-campo cita" maxlength="40" placeholder="Cita" value="${esc(x[1])}"></div>`).join("");
  $("hp-borrar").hidden = !p || !(p.propio || p.corregido);
  $("hp-borrar").textContent = p && p.corregido ? "Volver al original" : "Eliminar";
  $("hp-error").hidden = true;
  $("velo").hidden = false; $("hoja-pers").hidden = false;
}
function cerrarHojas() { $("velo").hidden = true; $("hoja-pers").hidden = true; $("hoja-agregar").hidden = true; $("hoja-cap").hidden = true; capAbierto = null; }
$("velo").addEventListener("click", cerrarHojas);
$("hp-guardar").addEventListener("click", () => {
  const n = $("hp-n").value.trim();
  const pistas = [...document.querySelectorAll(".jg-hp-pista")].map(f => [f.querySelector(".pista").value.trim(), f.querySelector(".cita").value.trim()]).filter(x => x[0]);
  const err = (t) => { $("hp-error").textContent = t; $("hp-error").hidden = false; };
  if (!n) return err("Escribe el nombre.");
  if (pistas.length < 2) return err("Agrega al menos dos pistas.");
  const datos = { n, a: $("hp-a").value.split(",").map(x => x.trim()).filter(Boolean), g: $("hp-g").value, t: $("hp-t").value, p: pistas };
  const id = editando ? editando.id : "u" + Date.now().toString(36);
  Juegos.guardarPersonaje(id, datos);
  cerrarHojas();
  aviso(editando ? "Personaje guardado" : "Personaje agregado");
  if (sesion && actual() && actual().id === id) sesion.lista[sesion.i] = Juegos.personajes().find(p => p.id === id);
  if (vista === "mis") pintarMis();
});
$("hp-borrar").addEventListener("click", () => {
  if (!editando) return;
  if (!confirm(editando.corregido ? "¿Volver a las pistas originales?" : "¿Eliminar este personaje?")) return;
  Juegos.quitarPersonaje(editando.id);
  cerrarHojas();
  if (vista === "mis") pintarMis();
});

// ---------- Inicio ----------
document.addEventListener("juegos-sincronizados", () => { if (vista === "menu") pintarMenu(); else if (vista === "mis") pintarMis(); else if (vista === "versos") pintarVersos(); });
history.replaceState({ v: "menu" }, "", "#menu");
mostrar("menu");
Juegos.sincronizar();
// cuando llegan los datos de la nube (o de inmediato si no hay), se suman los versículos nuevos
let yaAgregue = false;
async function agregarAlAbrir() { if (yaAgregue) return; yaAgregue = true; const n = Juegos.separarYLimpiar(sobraDest) + await agregarSolos(); if (n && vista === "menu") pintarMenu(); if (n && vista === "versos") pintarVersos(); }
document.addEventListener("juegos-sincronizados", agregarAlAbrir, { once: true });
setTimeout(agregarAlAbrir, 4000);
