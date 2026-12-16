// ===== Mi Diario — Trabajo: horario fijo y turnos, pendientes, reuniones y entregas, sueldo =====
const $ = (id) => document.getElementById(id);
try {
  const ses = JSON.parse(localStorage.getItem("miDiario.sesion"));
  if (!ses || (Nube.activa() && !ses.clave)) location.replace("index.html");
} catch (e) {}

const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const DIAS_C = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
const MESES_C = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const ORDEN_SEMANA = [1, 2, 3, 4, 5, 6, 0];
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
const guardarLS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const iso = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const hoy0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const sumarDias = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const aMin = (h) => { const [a, b] = String(h || "0:0").split(":").map(Number); return a * 60 + (b || 0); };
const miles = (n) => String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const aNumero = (s) => Number(String(s || "").replace(/[^\d]/g, "")) || 0;
const nuevoId = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const ahoraT = (prev) => Math.max(Date.now(), ((prev && prev.t) || 0) + 1);
const fechaCorta = (f) => { const d = new Date(f + "T12:00:00"); return DIAS_C[d.getDay()] + " " + d.getDate() + " " + MESES_C[d.getMonth()]; };
const horaDe = (ms) => { const d = new Date(ms); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
let tAviso;
function aviso(t, ms) { const el = $("toast"); el.textContent = t; el.classList.add("show"); clearTimeout(tAviso); tAviso = setTimeout(() => el.classList.remove("show"), ms || 2200); }

// ==========================================================
//  DATOS: «fijo:…» (bloques semanales), «turno:…», «pend:…», «ajustes» (sueldo)
// ==========================================================
let regs = leer("miDiario.trabajo.regs", {});
let pend = leer("miDiario.trabajo.pend", []);
let eventos = leer("miDiario.trabajo.eventos", []);
function guardarTodo() { guardarLS("miDiario.trabajo.regs", regs); guardarLS("miDiario.trabajo.pend", pend); }
function cambiar(id, datos) {
  regs[id] = datos ? Object.assign({}, datos, { t: ahoraT(regs[id]) }) : { borrado: true, t: ahoraT(regs[id]) };
  if (!pend.includes(id)) pend.push(id);
  guardarTodo();
  programarSync();
}
const vivos = (pre) => Object.entries(regs).filter(([k, r]) => k.startsWith(pre) && r && !r.borrado).map(([k, r]) => Object.assign({ id: k }, r));
const ajustes = () => (regs.ajustes && !regs.ajustes.borrado ? regs.ajustes : {});
const esTrabajo = (e) => e && (e.tipo === "reunion" || e.tipo === "entrega");

// Lo que te toca un día: el horario fijo de ese día de la semana y los turnos de esa fecha
function horarioDel(d) {
  const f = iso(d);
  const fijos = vivos("fijo:").filter(b => (b.dias || []).includes(d.getDay())).map(b => ({ tipo: "fijo", ini: b.ini, fin: b.fin, nota: b.nota, id: b.id }));
  const turnos = vivos("turno:").filter(t => t.f === f).map(t => ({ tipo: "turno", ini: t.ini, fin: t.fin, nota: t.nota, id: t.id }));
  return fijos.concat(turnos).sort((a, b) => aMin(a.ini) - aMin(b.ini));
}
const eventosDel = (d) => { const a = d.getTime(), b = sumarDias(d, 1).getTime(); return eventos.filter(e => esTrabajo(e) && e.ini < b && e.fin > a).sort((x, y) => x.ini - y.ini); };
const pendientesDel = (f) => vivos("pend:").filter(p => !p.hecho && p.f === f);

// ==========================================================
//  NAVEGACIÓN
// ==========================================================
let vista = "inicio", diaSel = hoy0(), modoHor = "fijo", verHechos = false, subCuaderno = null;
function ruta() {
  const h = location.hash.slice(1);
  subCuaderno = h.startsWith("cuadernos=") ? h.split("=")[1] : null;
  vista = h.startsWith("cuadernos") ? "cuadernos" : ["horario", "pend"].includes(h) ? h : "inicio";
  document.querySelectorAll(".vista").forEach(v => v.hidden = v.id !== "v-" + vista);
  document.querySelectorAll(".tabbar button").forEach(b => b.classList.toggle("activo", b.dataset.v === vista));
  pintar();
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", ruta);
document.querySelectorAll(".tabbar button").forEach(b => b.addEventListener("click", () => { location.hash = b.dataset.v === "inicio" ? "" : b.dataset.v; if (b.dataset.v === "inicio") ruta(); }));
function pintar() {
  if (vista === "inicio") pintarInicio();
  else if (vista === "horario") pintarHorario();
  else if (vista === "cuadernos") Cuadernos.mostrar($("v-cuadernos"), { sec: "trabajo", ruta: "cuadernos", conRamos: false, grupos: () => [], titulo: () => "" }, subCuaderno);
  else pintarPendientes();
}

// ==========================================================
//  INICIO
// ==========================================================
function itemHorario(b) {
  return `<div class="item"><span class="hora">${esc(b.ini)}<br>${esc(b.fin)}</span><span class="barra" style="background:var(--c-polar, #bed1e3)"></span>` +
    `<span><b>${b.tipo === "turno" ? "Turno" : "Jornada"}</b><small>${esc(b.nota || (b.tipo === "turno" ? "Turno de este día" : "Horario fijo"))}</small></span></div>`;
}
function itemEvento(e, conFecha) {
  const ent = e.tipo === "entrega";
  const cuando = (conFecha ? fechaCorta(iso(new Date(e.ini))) + " · " : "") + (e.todo ? "todo el día" : horaDe(e.ini));
  return `<a class="item ${ent ? "ent" : "reu"}" href="calendario.html"><span class="hora">${e.todo ? "" : horaDe(e.ini)}</span><span class="barra" style="background:${ent ? "var(--c-mauve, #f3a0ad)" : "var(--c-denim, #92a1c3)"}"></span>` +
    `<span><b>${esc(e.ti || (ent ? "Entrega" : "Reunión"))}</b><small>${ent ? "📌 Entrega" : "👥 Reunión"} · ${esc(cuando)}${e.lugar ? " · " + esc(e.lugar) : ""}</small></span></a>`;
}
function itemPend(p) {
  return `<div class="item"><span class="hora">📋</span><span class="barra" style="background:var(--c-lilac, #cca1c9)"></span><span><b>${esc(p.n)}</b><small>Pendiente${p.proy ? " · " + esc(p.proy) : ""}</small></span></div>`;
}
function pintarInicio() {
  const hoy = hoy0();
  // semana: hoy y los 6 días siguientes
  const sem = $("semana");
  sem.innerHTML = "";
  for (let i = 0; i < 7; i++) {
    const d = sumarDias(hoy, i), f = iso(d);
    const p = [];
    if (horarioDel(d).length) p.push("var(--c-polar, #bed1e3)");
    if (eventosDel(d).length) p.push("var(--c-mauve, #f3a0ad)");
    if (pendientesDel(f).length) p.push("var(--c-lilac, #cca1c9)");
    const b = document.createElement("button");
    b.className = (i === 0 ? "hoy" : "") + (d.getTime() === diaSel.getTime() ? " sel" : "");
    b.innerHTML = `<small>${DIAS_C[d.getDay()]}</small><b>${d.getDate()}</b><span class="puntos">${p.map(c => `<i style="background:${c}"></i>`).join("")}</span>`;
    b.addEventListener("click", () => { diaSel = d; pintarInicio(); });
    sem.appendChild(b);
  }
  // tarjetas
  const hh = horarioDel(hoy);
  $("t-hoy-n").textContent = hh.length ? hh[0].ini + "–" + hh[hh.length - 1].fin : "Libre";
  $("t-hoy-s").textContent = hh.length ? (hh.length > 1 ? hh.length + " bloques" : hh[0].nota || (hh[0].tipo === "turno" ? "Turno" : "Horario fijo")) : "Ver horario ›";
  const pendientes = vivos("pend:").filter(p => !p.hecho), hoyS = iso(hoy);
  const vencidos = pendientes.filter(p => p.f && p.f <= hoyS).length;
  $("t-pend-n").textContent = pendientes.length;
  $("t-pend-s").textContent = vencidos ? vencidos + (vencidos === 1 ? " para hoy o atrasado" : " para hoy o atrasados") : "Ver todos ›";
  const lim = sumarDias(hoy, 7).getTime();
  const proximos = eventos.filter(e => esTrabajo(e) && e.fin >= Date.now()).sort((a, b) => a.ini - b.ini);
  $("t-reu-n").textContent = proximos.filter(e => e.ini < lim).length;
  const a = ajustes();
  $("t-sue-n").textContent = a.sueldo ? "$ " + miles(a.sueldo) : "—";
  $("t-sue-s").textContent = a.sueldo ? "Día " + a.dia + " de cada mes" : "Cargar sueldo ›";
  // el día elegido
  const f = iso(diaSel);
  $("dia-tit").textContent = diaSel.getTime() === hoy.getTime() ? "Hoy" : DIAS[diaSel.getDay()] + " " + diaSel.getDate();
  const html = horarioDel(diaSel).map(itemHorario).join("") + eventosDel(diaSel).map(e => itemEvento(e, false)).join("") + pendientesDel(f).map(itemPend).join("");
  $("lista-dia").innerHTML = html || `<p class="vacio">${vivos("fijo:").length || vivos("turno:").length ? "Día libre" : "Todavía no tienes horario. Agrégalo en Horario."}</p>`;
  $("lista-reu").innerHTML = proximos.slice(0, 6).map(e => itemEvento(e, true)).join("") ||
    '<p class="vacio">Sin reuniones ni entregas. En el Calendario, al crear un evento, márcalo como «Reunión» o «Entrega».</p>';
}
$("t-hoy").addEventListener("click", () => { location.hash = "horario"; });
$("t-pend").addEventListener("click", () => { location.hash = "pend"; });
$("t-reu").addEventListener("click", () => { location.href = "calendario.html"; });
$("t-sueldo").addEventListener("click", abrirSueldo);
$("btn-sueldo").addEventListener("click", abrirSueldo);

// ==========================================================
//  HORARIO
// ==========================================================
document.querySelectorAll("#hor-modo button").forEach(b => b.addEventListener("click", () => { modoHor = b.dataset.m; pintarHorario(); }));
function pintarHorario() {
  document.querySelectorAll("#hor-modo button").forEach(b => b.classList.toggle("activo", b.dataset.m === modoHor));
  $("hor-fijo").hidden = modoHor !== "fijo";
  $("hor-turnos").hidden = modoHor !== "turnos";
  // fijo: por día de la semana
  const bloques = vivos("fijo:");
  $("lista-fijo").innerHTML = bloques.length ? ORDEN_SEMANA.map(d => {
    const del = bloques.filter(b => (b.dias || []).includes(d)).sort((a, b) => aMin(a.ini) - aMin(b.ini));
    return `<div class="dia-bloques"><p class="h-dia">${DIAS[d]}</p>` + (del.length ? del.map(b =>
      `<button class="item" data-fijo="${esc(b.id)}"><span class="hora">${esc(b.ini)}<br>${esc(b.fin)}</span><span class="barra" style="background:var(--c-polar, #bed1e3)"></span><span><b>Jornada</b><small>${esc(b.nota || "Horario fijo")}</small></span></button>`).join("")
      : '<div class="item libre"><span><small>Libre</small></span></div>') + "</div>";
  }).join("") : '<p class="vacio">Sin horario fijo todavía.</p>';
  $("lista-fijo").querySelectorAll("[data-fijo]").forEach(b => b.addEventListener("click", () => abrirBloque(b.dataset.fijo)));
  // turnos: de la semana pasada en adelante
  const desde = iso(sumarDias(hoy0(), -7));
  const turnos = vivos("turno:").filter(t => t.f >= desde).sort((a, b) => a.f.localeCompare(b.f) || aMin(a.ini) - aMin(b.ini));
  $("lista-turnos").innerHTML = turnos.map(t =>
    `<button class="item${t.f < iso(hoy0()) ? " libre" : ""}" data-turno="${esc(t.id)}"><span class="hora">${esc(t.ini)}<br>${esc(t.fin)}</span><span class="barra" style="background:var(--c-denim, #92a1c3)"></span><span><b>${esc(fechaCorta(t.f))}</b><small>${esc(t.nota || "Turno")}</small></span></button>`).join("") ||
    '<p class="vacio">Sin turnos próximos.</p>';
  $("lista-turnos").querySelectorAll("[data-turno]").forEach(b => b.addEventListener("click", () => abrirTurno(b.dataset.turno)));
}

// ---------- Hojas ----------
let hojaAbierta = null;
function abrirHoja(id) { if (hojaAbierta) $(hojaAbierta).hidden = true; hojaAbierta = id; $("velo").hidden = false; $(id).hidden = false; }
function cerrarHoja() { if (hojaAbierta) $(hojaAbierta).hidden = true; hojaAbierta = null; $("velo").hidden = true; pintar(); }
$("velo").addEventListener("click", cerrarHoja);

let bloqueSel = null, diasSel = [];
function pintarDiasSel() { document.querySelectorAll("#hb-dias button").forEach(b => b.classList.toggle("activo", diasSel.includes(Number(b.dataset.d)))); }
document.querySelectorAll("#hb-dias button").forEach(b => b.addEventListener("click", () => {
  const d = Number(b.dataset.d);
  diasSel = diasSel.includes(d) ? diasSel.filter(x => x !== d) : diasSel.concat(d);
  pintarDiasSel();
}));
function abrirBloque(id) {
  bloqueSel = id;
  const b = id ? regs[id] : { dias: [1, 2, 3, 4, 5], ini: "09:00", fin: "18:00", nota: "" };
  diasSel = (b.dias || []).slice();
  $("hb-tit").textContent = id ? "Editar horario" : "Nuevo horario fijo";
  $("hb-ini").value = b.ini; $("hb-fin").value = b.fin; $("hb-nota").value = b.nota || "";
  $("hb-borrar").style.visibility = id ? "visible" : "hidden";
  pintarDiasSel();
  abrirHoja("hoja-bloque");
}
$("btn-bloque").addEventListener("click", () => abrirBloque(null));
$("hb-cancelar").addEventListener("click", cerrarHoja);
$("hb-guardar").addEventListener("click", () => {
  if (!diasSel.length) { aviso("Elige al menos un día"); return; }
  if (!$("hb-ini").value || !$("hb-fin").value) { aviso("Pon la hora de inicio y de término"); return; }
  cambiar(bloqueSel || nuevoId("fijo:"), { dias: diasSel.slice().sort(), ini: $("hb-ini").value, fin: $("hb-fin").value, nota: $("hb-nota").value.trim() });
  cerrarHoja();
});
$("hb-borrar").addEventListener("click", () => { if (bloqueSel && confirm("¿Eliminar este horario?")) { cambiar(bloqueSel, null); cerrarHoja(); } });

let turnoSel = null;
function abrirTurno(id) {
  turnoSel = id;
  const t = id ? regs[id] : { f: iso(hoy0()), ini: "08:00", fin: "20:00", nota: "" };
  $("ht-tit").textContent = id ? "Editar turno" : "Nuevo turno";
  $("ht-fecha").value = t.f; $("ht-ini").value = t.ini; $("ht-fin").value = t.fin; $("ht-nota").value = t.nota || "";
  $("ht-borrar").style.visibility = id ? "visible" : "hidden";
  abrirHoja("hoja-turno");
}
$("btn-turno").addEventListener("click", () => abrirTurno(null));
$("ht-cancelar").addEventListener("click", cerrarHoja);
$("ht-guardar").addEventListener("click", () => {
  if (!$("ht-fecha").value || !$("ht-ini").value || !$("ht-fin").value) { aviso("Completa la fecha y las horas"); return; }
  cambiar(turnoSel || nuevoId("turno:"), { f: $("ht-fecha").value, ini: $("ht-ini").value, fin: $("ht-fin").value, nota: $("ht-nota").value.trim() });
  if (!turnoSel) aviso("Turno agregado");
  cerrarHoja();
});
$("ht-borrar").addEventListener("click", () => { if (turnoSel && confirm("¿Eliminar este turno?")) { cambiar(turnoSel, null); cerrarHoja(); } });

// ==========================================================
//  PENDIENTES
// ==========================================================
function pintarPendientes() {
  const hoyS = iso(hoy0()), semana = iso(sumarDias(hoy0(), -7));
  const todos = vivos("pend:").filter(p => !p.hecho || verHechos || p.hecho >= semana);
  const grupos = {};
  todos.forEach(p => { (grupos[p.proy || ""] = grupos[p.proy || ""] || []).push(p); });
  const nombres = Object.keys(grupos).sort((a, b) => (a === "") - (b === "") || a.localeCompare(b, "es"));
  const cont = $("lista-pend");
  cont.innerHTML = "";
  nombres.forEach(n => {
    const lista = grupos[n].sort((a, b) => (!!a.hecho - !!b.hecho) || (a.f || "9999").localeCompare(b.f || "9999") || (a.t || 0) - (b.t || 0));
    const h = document.createElement("p");
    h.className = "proy";
    h.innerHTML = `<span>${esc(n || "General")}</span><span>${lista.filter(p => !p.hecho).length}</span>`;
    cont.appendChild(h);
    lista.forEach(p => {
      const el = document.createElement("div");
      el.className = "pe" + (p.hecho ? " hecho" : "");
      let sub = "", venc = false;
      if (p.hecho) sub = "Hecho el " + fechaCorta(p.hecho);
      else if (p.f) { venc = p.f <= hoyS; sub = p.f < hoyS ? "Atrasado · era para el " + fechaCorta(p.f) : p.f === hoyS ? "Para hoy" : "Para el " + fechaCorta(p.f); }
      el.innerHTML = `<button class="ck${p.hecho ? " on" : ""}" aria-label="${p.hecho ? "Marcar como pendiente" : "Marcar como hecho"}">${p.hecho ? "✓" : ""}</button><button class="tx"><b></b>${sub ? `<small${venc ? ' class="venc"' : ""}></small>` : ""}</button>`;
      el.querySelector("b").textContent = p.n;
      if (sub) el.querySelector("small").textContent = sub;
      el.querySelector(".ck").addEventListener("click", () => {
        const r = Object.assign({}, regs[p.id]);
        delete r.t;
        r.hecho = p.hecho ? "" : hoyS;
        cambiar(p.id, r);
        if (!p.hecho) aviso("¡Listo!");
        pintarPendientes();
      });
      el.querySelector(".tx").addEventListener("click", () => abrirPend(p.id));
      cont.appendChild(el);
    });
  });
  if (!nombres.length) cont.innerHTML = '<p class="vacio">Nada pendiente. Agrega tareas con fecha y, si quieres, sepáralas por proyecto.</p>';
  const nHechos = vivos("pend:").filter(p => p.hecho && p.hecho < semana).length;
  $("btn-hechos").hidden = !nHechos && !verHechos;
  $("btn-hechos").textContent = verHechos ? "Esconder los hechos antiguos" : "Ver hechos antiguos (" + nHechos + ")";
}
$("btn-hechos").addEventListener("click", () => { verHechos = !verHechos; pintarPendientes(); });

let pendSel = null;
function abrirPend(id) {
  pendSel = id;
  const p = id ? regs[id] : { n: "", proy: "", f: "" };
  $("hp-tit").textContent = id ? "Editar pendiente" : "Nuevo pendiente";
  $("hp-n").value = p.n || ""; $("hp-proy").value = p.proy || ""; $("hp-fecha").value = p.f || "";
  $("proyectos").innerHTML = [...new Set(vivos("pend:").map(x => x.proy).filter(Boolean))].map(x => `<option value="${esc(x)}">`).join("");
  $("hp-borrar").style.visibility = id ? "visible" : "hidden";
  abrirHoja("hoja-pend");
  if (!id) setTimeout(() => $("hp-n").focus(), 200);
}
$("btn-pend").addEventListener("click", () => abrirPend(null));
$("hp-cancelar").addEventListener("click", cerrarHoja);
$("hp-guardar").addEventListener("click", () => {
  const n = $("hp-n").value.trim();
  if (!n) { aviso("Escribe qué hay que hacer"); return; }
  const prev = pendSel ? regs[pendSel] : {};
  cambiar(pendSel || nuevoId("pend:"), { n, proy: $("hp-proy").value.trim(), f: $("hp-fecha").value || "", hecho: prev.hecho || "" });
  cerrarHoja();
});
$("hp-borrar").addEventListener("click", () => { if (pendSel && confirm("¿Eliminar este pendiente?")) { cambiar(pendSel, null); cerrarHoja(); } });

// ==========================================================
//  SUELDO → ingreso fijo en Finanzas
// ==========================================================
function abrirSueldo() {
  const a = ajustes();
  $("hs-monto").value = a.sueldo ? miles(a.sueldo) : "";
  $("hs-dia").value = a.dia || "";
  $("hs-quitar").style.visibility = a.sueldo ? "visible" : "hidden";
  abrirHoja("hoja-sueldo");
}
$("hs-monto").addEventListener("input", () => { const n = aNumero($("hs-monto").value); $("hs-monto").value = n ? miles(n) : ""; });
// Finanzas guarda sus ingresos fijos como «fijo:…» en su configuración; el del sueldo es «fijo:sueldo»
function fijoEnFinanzas(datos) {
  const config = leer("miDiario.fin.config", {}), pendFin = leer("miDiario.fin.pend", { movs: [], config: [] });
  const prev = config["fijo:sueldo"];
  const t = Math.max(Date.now(), ((prev && prev.t) || 0) + 1);
  config["fijo:sueldo"] = datos ? Object.assign({}, datos, { t }) : { borrado: true, t };
  if (!pendFin.config.includes("fijo:sueldo")) pendFin.config.push("fijo:sueldo");
  guardarLS("miDiario.fin.config", config);
  guardarLS("miDiario.fin.pend", pendFin);
}
$("hs-cancelar").addEventListener("click", cerrarHoja);
$("hs-guardar").addEventListener("click", () => {
  const monto = aNumero($("hs-monto").value), dia = Math.min(31, Math.max(1, Number($("hs-dia").value) || 0));
  if (!monto) { aviso("Escribe el monto del sueldo"); return; }
  if (!Number($("hs-dia").value)) { aviso("Escribe el día de pago"); return; }
  const a = ajustes();
  cambiar("ajustes", Object.assign({}, a, { sueldo: monto, dia }));
  const ya = leer("miDiario.fin.config", {})["fijo:sueldo"];
  fijoEnFinanzas({ tipo: "ingreso", monto, desc: "Sueldo", cat: "trabajo", cuenta: "banco", hacia: "", sinDA: false, dia,
    desde: ya && !ya.borrado && ya.desde ? ya.desde : iso(hoy0()).slice(0, 7) });
  aviso("Listo: se anotará en Finanzas cada día " + dia);
  cerrarHoja();
});
$("hs-quitar").addEventListener("click", () => {
  if (!confirm("¿Quitar el sueldo? Los meses ya anotados en Finanzas se mantienen.")) return;
  const a = Object.assign({}, ajustes());
  delete a.sueldo; delete a.dia; delete a.t;
  cambiar("ajustes", a);
  fijoEnFinanzas(null);
  cerrarHoja();
});

// ==========================================================
//  SINCRONIZAR
// ==========================================================
let tSync = null, enCurso = false;
function programarSync(ms) { $("estado-sync").className = "estado-sync pendiente"; if (!Nube.activa()) return; clearTimeout(tSync); tSync = setTimeout(sincronizar, ms == null ? 1200 : ms); }
async function sincronizar() {
  if (!Nube.activa() || !Nube.claveGuardada() || enCurso) return;
  enCurso = true;
  const env = {};
  pend.forEach(id => { if (regs[id]) env[id] = regs[id]; });
  const enviados = JSON.stringify(env);
  try {
    const r = await Nube.llamar("trabajo.sincronizar", { regs: env });
    const out = Object.assign({}, r.regs || {});
    Object.keys(regs).forEach(id => { if (!out[id] || (regs[id].t || 0) > (out[id].t || 0)) out[id] = regs[id]; });
    regs = out;
    const e0 = JSON.parse(enviados);
    pend = pend.filter(id => !e0[id] || (regs[id] && regs[id].t !== e0[id].t));
    guardarTodo();
    if (!pend.length) $("estado-sync").className = "estado-sync";
    if (!hojaAbierta) pintar();
  } catch (e) {
    if (e && /desconocida/i.test(e.message)) aviso("Falta actualizar el script de Google", 4000);
  } finally {
    enCurso = false;
    if (pend.length) programarSync(4000);
  }
}
// reuniones y entregas: eventos del calendario marcados como tales
async function traerEventos() {
  if (!Nube.activa() || !Nube.claveGuardada()) return;
  try {
    const desde = sumarDias(hoy0(), -1).getTime(), hasta = sumarDias(hoy0(), 60).getTime();
    const r = await Nube.llamar("calendario.eventos", { desde, hasta, calendarios: [] });
    eventos = (r.eventos || []).filter(esTrabajo);
    guardarLS("miDiario.trabajo.eventos", eventos);
    if (!hojaAbierta) pintar();
  } catch (e) {}
}
// lo que el Calendario ya conoce en este celular
leer("miDiario.cal.eventos", []).filter(esTrabajo).forEach(e => { if (!eventos.some(x => x.id === e.id && x.ini === e.ini)) eventos.push(e); });
document.addEventListener("visibilitychange", () => { if (document.hidden) sincronizar(); });

if (pend.length) $("estado-sync").className = "estado-sync pendiente";
ruta();
sincronizar();
traerEventos();
