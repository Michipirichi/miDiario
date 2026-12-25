// ===== Juegos: «¿Quién soy?» =====
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ETAPA = { nuevo: "Nuevo", semilla: "🌱", planta: "🌿", arbol: "🌳" };
function aviso(t) { const a = $("aviso"); a.textContent = t; a.classList.add("ver"); clearTimeout(a._t); a._t = setTimeout(() => a.classList.remove("ver"), 2500); }

// ---------- Navegación (el atrás del celular funciona) ----------
let vista = "menu";
function ir(v, reemplazar) {
  if (reemplazar) history.replaceState({ v }, "", "#" + v); else history.pushState({ v }, "", "#" + v);
  mostrar(v);
}
function mostrar(v) {
  vista = v;
  document.querySelectorAll(".vista").forEach(s => s.hidden = s.id !== "v-" + v);
  $("titulo").textContent = { menu: "Juegos", juego: "¿Quién soy?", fin: "¿Quién soy?", mis: "Personajes" }[v] || "Juegos";
  if (v === "menu") pintarMenu();
  if (v === "mis") pintarMis();
  window.scrollTo(0, 0);
}
window.addEventListener("popstate", (e) => {
  const v = (e.state && e.state.v) || "menu";
  if (vista === "juego" && v !== "juego" && sesion && sesion.i < sesion.lista.length && !confirm("¿Salir del juego? Lo que ya respondiste queda guardado.")) { history.pushState({ v: "juego" }, "", "#juego"); return; }
  mostrar(v === "juego" && !sesion ? "menu" : v);
});
$("btn-atras").addEventListener("click", () => { if (vista === "menu") location.href = "index.html"; else history.back(); });

// ---------- Menú ----------
function pintarMenu() {
  const rep = Juegos.repasoDeHoy();
  const nuevos = rep.filter(p => !Juegos.estado(p.id)).length, toca = rep.length - nuevos;
  $("repaso-sub").textContent = rep.length
    ? [toca ? `${toca} para repasar` : "", nuevos ? `${nuevos} nuevo${nuevos === 1 ? "" : "s"}` : ""].filter(Boolean).join(" · ") + " · la app elige el juego"
    : "¡Al día! Vuelve mañana para seguir repasando.";
  $("repaso").classList.toggle("listo", !rep.length);
  const cuenta = { nuevo: 0, semilla: 0, planta: 0, arbol: 0 };
  Juegos.personajes().forEach(p => cuenta[Juegos.etapa(p.id)]++);
  $("quien-stats").textContent = `Personajes bíblicos · 🌱 ${cuenta.semilla} · 🌿 ${cuenta.planta} · 🌳 ${cuenta.arbol} · ${cuenta.nuevo} por conocer`;
}
$("repaso").addEventListener("click", () => {
  const rep = Juegos.repasoDeHoy();
  if (!rep.length) { aviso("Por hoy no te toca repasar nada 🌳"); return; }
  empezar(rep, null);
});
document.querySelectorAll("[data-libre]").forEach(b => b.addEventListener("click", () => {
  const l = Juegos.personajes().slice().sort(() => Math.random() - .5).slice(0, 8);
  empezar(l, b.dataset.libre);
}));
$("btn-mis").addEventListener("click", () => ir("mis"));

// ---------- Juego ----------
let sesion = null;   // { lista, i, modo (null = según nivel), puntos, aciertos, repaso, pistas, respondido, cambios }
function empezar(lista, modo) {
  sesion = { lista, i: 0, modo, puntos: 0, aciertos: 0, repaso: !modo, cambios: [] };
  ir("juego");
  turno();
}
const actual = () => sesion.lista[sesion.i];
const modoDe = (p) => sesion.modo || (Juegos.nivel(p.id) >= 2 ? "esc" : "alt");   // nuevos: alternativas; los que ya sabes: escribiendo
const valor = () => Math.max(1, 4 - sesion.pistas);
function turno() {
  const p = actual();
  sesion.pistas = 1; sesion.respondido = false;
  $("jg-cuenta").textContent = `Personaje ${sesion.i + 1} de ${sesion.lista.length}`;
  $("jg-barra").style.width = (sesion.i / sesion.lista.length * 100) + "%";
  $("jg-resultado").hidden = true;
  pintarPistas();
  const r = $("jg-resp");
  if (modoDe(p) === "alt") {
    r.innerHTML = '<div class="jg-ops"></div>';
    opciones(p).forEach(o => {
      const b = document.createElement("button");
      b.className = "jg-op"; b.textContent = o.n;
      b.addEventListener("click", () => responder(o.id === p.id || o.n === p.n, b));
      r.firstChild.appendChild(b);
    });
  } else {
    r.innerHTML = `<div class="jg-escribir"><input id="jg-txt" class="jg-campo" placeholder="¿Quién soy?" autocomplete="off" autocapitalize="words" enterkeyhint="done"><button id="jg-ok" class="jg-btn">Responder</button></div><button id="jg-nose" class="jg-link">No sé</button>`;
    $("jg-ok").addEventListener("click", () => { const t = $("jg-txt").value.trim(); if (!t) { aviso("Escribe un nombre o toca «No sé»"); return; } responder(acierta(p, t)); });
    $("jg-txt").addEventListener("keydown", (e) => { if (e.key === "Enter") $("jg-ok").click(); });
    $("jg-nose").addEventListener("click", () => responder(false));
  }
}
function pintarPistas() {
  const p = actual();
  $("jg-pistas").innerHTML = p.p.slice(0, sesion.pistas).map((x, i) => `<div class="jg-pista"><span class="num">${i + 1}</span><span>${esc(x[0])}</span></div>`).join("");
  $("jg-otra").hidden = sesion.respondido || sesion.pistas >= p.p.length;
  $("jg-vale").textContent = sesion.respondido ? "" : `Vale ${valor()} punto${valor() === 1 ? "" : "s"}`;
}
$("jg-otra").addEventListener("click", () => { if (sesion.respondido) return; sesion.pistas++; pintarPistas(); });

// Alternativas: tres personajes del mismo género (y, si se puede, del mismo testamento)
function opciones(p) {
  const todos = Juegos.personajes().filter(x => x.n !== p.n && x.g === p.g);
  const mismo = todos.filter(x => x.t === p.t).sort(() => Math.random() - .5);
  const otros = todos.filter(x => x.t !== p.t).sort(() => Math.random() - .5);
  const elegidos = [], nombres = new Set([p.n]);
  mismo.concat(otros).forEach(x => { if (elegidos.length < 3 && !nombres.has(x.n)) { elegidos.push(x); nombres.add(x.n); } });
  return elegidos.concat([p]).sort(() => Math.random() - .5);
}
// Al escribir: sin importar tildes ni mayúsculas, y perdona un error de tipeo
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

function responder(acerto, boton) {
  if (sesion.respondido) return;
  sesion.respondido = true;
  const p = actual(), puntos = acerto ? valor() : 0;
  sesion.puntos += puntos;
  if (acerto) sesion.aciertos++;
  if (boton) {
    document.querySelectorAll(".jg-op").forEach(b => { b.disabled = true; if (b.textContent === p.n) b.classList.add("bien"); });
    if (!acerto) boton.classList.add("mal");
  } else { const i = $("jg-txt"); if (i) i.disabled = true; const ok = $("jg-ok"); if (ok) ok.disabled = true; }
  let cambio = "";
  if (sesion.repaso) {
    const antes = Juegos.etapa(p.id);
    Juegos.registrar(p.id, acerto, sesion.pistas);
    const despues = Juegos.etapa(p.id);
    if (antes !== despues) { cambio = `${ETAPA[antes]} → ${ETAPA[despues]}`; sesion.cambios.push([p.n, despues]); }
  }
  // todas las pistas, con sus citas (tocar una abre la Biblia)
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
  const r = $("jg-resultado");
  r.hidden = false;
  r.className = "jg-resultado " + (acerto ? "bien" : "mal");
  r.innerHTML = `<p class="jg-res-tit">${acerto ? "¡Correcto!" : "Era…"} <b>${esc(p.n)}</b></p>` +
    `<p class="jg-res-sub">${acerto ? `+${puntos} punto${puntos === 1 ? "" : "s"}` : "Sin puntos esta vez"}${cambio ? " · " + cambio : ""}</p>` +
    `<div class="jg-res-acc"><button class="jg-link" id="jg-corregir">Corregir este personaje</button><button class="jg-btn" id="jg-sig">${sesion.i + 1 < sesion.lista.length ? "Siguiente" : "Ver resultado"}</button></div>`;
  $("jg-sig").addEventListener("click", siguiente);
  $("jg-corregir").addEventListener("click", () => abrirEditor(p));
  $("jg-sig").focus();
}
function destino(ref) {
  try {
    const r = window.Refs && Refs.parse(ref.split(";")[0]);
    const x = r && r.refs && r.refs[0];
    return x ? `${x.b}.${x.c1}.${x.v1 || 1}` : null;
  } catch (e) { return null; }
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
      <p class="jg-fin-emoji">${s.aciertos === total ? "🏆" : s.aciertos >= total / 2 ? "🌿" : "🌱"}</p>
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

// ---------- Personajes: ver, corregir y agregar ----------
function pintarMis() {
  const q = norm($("mis-buscar").value);
  const l = Juegos.personajes().filter(p => !q || norm(p.n + " " + (p.a || []).join(" ")).includes(q))
    .sort((a, b) => (a.t === b.t ? 0 : a.t === "AT" ? -1 : 1));
  $("mis-lista").innerHTML = l.map(p => `<button class="jg-pers" data-id="${esc(p.id)}"><span class="jg-pers-n">${esc(p.n)}${p.propio ? ' <em>tuyo</em>' : p.corregido ? ' <em>corregido</em>' : ""}</span><small>${p.t === "AT" ? "Antiguo" : "Nuevo"} Testamento · ${p.p.length} pistas</small><span class="jg-pers-et">${ETAPA[Juegos.etapa(p.id)] === "Nuevo" ? "" : ETAPA[Juegos.etapa(p.id)]}</span></button>`).join("") ||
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
function cerrarEditor() { $("velo").hidden = true; $("hoja-pers").hidden = true; }
$("velo").addEventListener("click", cerrarEditor);
$("hp-guardar").addEventListener("click", () => {
  const n = $("hp-n").value.trim();
  const pistas = [...document.querySelectorAll(".jg-hp-pista")].map(f => [f.querySelector(".pista").value.trim(), f.querySelector(".cita").value.trim()]).filter(x => x[0]);
  const err = (t) => { $("hp-error").textContent = t; $("hp-error").hidden = false; };
  if (!n) return err("Escribe el nombre.");
  if (pistas.length < 2) return err("Agrega al menos dos pistas.");
  const datos = { n, a: $("hp-a").value.split(",").map(x => x.trim()).filter(Boolean), g: $("hp-g").value, t: $("hp-t").value, p: pistas };
  const id = editando ? editando.id : "u" + Date.now().toString(36);
  Juegos.guardarPersonaje(id, datos);
  cerrarEditor();
  aviso(editando ? "Personaje guardado" : "Personaje agregado");
  // si se corrigió durante el juego, se ve la versión nueva
  if (sesion && actual() && actual().id === id) sesion.lista[sesion.i] = Juegos.personajes().find(p => p.id === id);
  if (vista === "mis") pintarMis();
});
$("hp-borrar").addEventListener("click", () => {
  if (!editando) return;
  if (!confirm(editando.corregido ? "¿Volver a las pistas originales?" : "¿Eliminar este personaje?")) return;
  Juegos.quitarPersonaje(editando.id);
  cerrarEditor();
  if (vista === "mis") pintarMis();
});

// ---------- Inicio ----------
document.addEventListener("juegos-sincronizados", () => { if (vista === "menu") pintarMenu(); else if (vista === "mis") pintarMis(); });
history.replaceState({ v: "menu" }, "", "#menu");
mostrar("menu");
Juegos.sincronizar();
