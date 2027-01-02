// ===== Bambú — planes de estudio en el celular =====
const $ = (id) => document.getElementById(id);
const NOMBRE = Refs.NOMBRE;

// ---------- Sesión ----------
try {
  const ses = JSON.parse(localStorage.getItem("miDiario.sesion"));
  if (!ses || (Nube.activa() && !ses.clave)) location.replace("index.html");
} catch (e) {}

// ---------- IndexedDB (la misma base que usa el lector) ----------
function abrirDB() {
  return new Promise((ok, mal) => {
    const r = indexedDB.open("miDiario", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("datos");
    r.onsuccess = () => ok(r.result);
    r.onerror = () => mal(r.error);
  });
}
async function dbLeer(k) {
  const db = await abrirDB();
  return new Promise((ok, mal) => { const r = db.transaction("datos").objectStore("datos").get(k); r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error); });
}
async function dbGuardar(k, v) {
  const db = await abrirDB();
  return new Promise((ok, mal) => { const t = db.transaction("datos", "readwrite"); t.objectStore("datos").put(v, k); t.oncomplete = () => ok(); t.onerror = () => mal(t.error); });
}

// ---------- Aviso ----------
let tAviso;
function aviso(t) {
  const el = $("toast"); el.textContent = t; el.classList.add("show");
  clearTimeout(tAviso); tAviso = setTimeout(() => el.classList.remove("show"), 1800);
}

// ---------- Datos ----------
const CLAVE_INDICE = "miDiario.planes.indice";
let indice = leerLS(CLAVE_INDICE, []);         // [{ id, nombre, mensajes, dias, actualizado }]
const planes = {};                              // id -> plan completo (en memoria)
let biblia = null;                              // texto bíblico guardado por el lector (si existe)

function leerLS(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
function guardarLS(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

async function actualizarIndice() {
  if (!Nube.activa()) return;
  try {
    indice = (await Nube.llamar("planes.listar")).filter(pl => pl.publicado !== false);   // los borradores no se ven aquí
    guardarLS(CLAVE_INDICE, indice);
  } catch (e) {
    if (!indice.length) throw e;
    aviso(e.sinConexion ? "Sin conexión: mostrando lo guardado" : e.message);
  }
}

async function cargarPlan(id) {
  if (planes[id]) return planes[id];
  const meta = indice.find(p => p.id === id);
  let plan = null;
  try { plan = await dbLeer("plan:" + id); } catch (e) {}
  if (!plan || (meta && meta.actualizado > (plan.actualizado || 0))) {
    mostrarCarga("Descargando el plan…");
    try {
      plan = await Nube.llamar("planes.obtener", { id });
      try { await dbGuardar("plan:" + id, plan); } catch (e) {}
    } catch (e) {
      if (!plan) throw e;
      aviso("Sin conexión: usando la versión guardada");
    }
  }
  planes[id] = plan;
  return plan;
}

// ---------- Avance ----------
// miDiario.progreso.<plan> = { "dXXX|lec": { h: true, t: fecha }, ... }
const claveProg = (id) => "miDiario.progreso." + id;
const progresos = {};
function prog(id) { return progresos[id] || (progresos[id] = leerLS(claveProg(id), {})); }
const hecho = (id, k) => !!(prog(id)[k] && prog(id)[k].h);
function marcar(id, k, valor) {
  prog(id)[k] = { h: valor, t: Date.now() };
  guardarLS(claveProg(id), prog(id));
  programarSync(id);
}
function estadoDia(plan, g, d) {
  const partes = Planes.partesDia(plan, g, d);
  const listas = partes.filter(k => hecho(plan.id, k)).length;
  return { partes, listas, completo: partes.length > 0 && listas === partes.length };
}
function avancePlan(plan) {
  let total = 0, completos = 0;
  plan.grupos.forEach(g => g.dias.forEach(d => { total++; if (estadoDia(plan, g, d).completo) completos++; }));
  return { total, completos };
}

// ---------- Dónde quedaste en el estudio ----------
// Se guarda como «pos|<día>|<párrafo>.<frase>» dentro del avance (así viaja entre el celular y la tablet).
// Vale la más reciente; las anteriores se borran (también en la planilla).
function marcaLectura(id) {
  let mejor = null;
  Object.entries(prog(id)).forEach(([k, v]) => {
    if (!k.startsWith("pos|") || !v.h) return;
    if (!mejor || (v.t || 0) > mejor.t) { const [, d, bf] = k.split("|"); mejor = { k, d, bf, t: v.t || 0 }; }
  });
  return mejor;
}
function guardarMarca(id, diaId, bf) {
  const k = `pos|${diaId}|${bf}`, p = prog(id);
  if (p[k] && p[k].h) { const m = marcaLectura(id); if (m && m.k === k) return; }
  const t = Date.now();
  Object.keys(p).forEach(x => { if (x.startsWith("pos|") && x !== k) delete p[x]; });
  p[k] = { h: true, t };
  guardarLS(claveProg(id), p);
  programarSync(id);
}

const syncs = {};
function programarSync(id) {
  if (!Nube.activa()) return;
  clearTimeout(syncs[id]);
  syncs[id] = setTimeout(() => sincronizar(id), 1500);
}
let avisoSync = false;
async function sincronizar(id) {
  if (!Nube.activa()) return;
  try {
    const r = await Nube.llamar("progreso.sincronizar", { plan: id, progreso: prog(id) });
    const local = prog(id), nuevo = r.progreso || {};
    Object.keys(local).forEach(k => { if (!nuevo[k] || (local[k].t || 0) > (nuevo[k].t || 0)) nuevo[k] = local[k]; });
    const cambio = JSON.stringify(nuevo) !== JSON.stringify(local);
    progresos[id] = nuevo;
    guardarLS(claveProg(id), nuevo);
    if (cambio) render();
    avisoSync = false;
  } catch (e) {
    if (!avisoSync) { aviso(e.sinConexion ? "Sin conexión: tu avance se respaldará después" : "No se pudo respaldar el avance"); avisoSync = true; }
  }
}
window.addEventListener("online", () => Object.keys(progresos).forEach(programarSync));

// ---------- Navegación (#p=plan&d=dia&t=pestaña) ----------
function ruta() {
  const p = new URLSearchParams(location.hash.slice(1));
  return { plan: p.get("p"), dia: p.get("d"), tab: p.get("t"), frase: p.get("f") };
}
function ir(params, reemplazar) {
  const h = "#" + new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();
  if (reemplazar) history.replaceState(null, "", h); else location.hash = h;
  if (reemplazar) render();
}
window.addEventListener("hashchange", () => { anotarLectura(); lectura = null; render(); });
$("btn-atras").addEventListener("click", () => {
  const r = ruta();
  if (r.dia) ir({ p: r.plan });
  else if (r.plan) ir({});
  else location.href = "apuntes.html";
});

function mostrarCarga(t) { $("estado").hidden = false; $("estado-texto").textContent = t; ["v-lista", "v-plan", "v-dia"].forEach(v => $(v).hidden = true); }
function ocultarCarga() { $("estado").hidden = true; }
function mostrarVista(v) { ocultarCarga(); ["v-lista", "v-plan", "v-dia"].forEach(x => $(x).hidden = x !== v); }

let renderando = 0;
async function render() {
  const r = ruta();
  const yo = ++renderando;
  try {
    if (!r.plan) return pintarLista();
    const plan = await cargarPlan(r.plan);
    if (yo !== renderando) return;
    if (!r.dia) return pintarPlan(plan);
    pintarDia(plan, r.dia, r.tab, r.frase);
  } catch (e) {
    mostrarVista("v-lista");
    $("v-lista").innerHTML = '<p class="vacio"></p>';
    $("v-lista").firstChild.textContent = e.message;
  }
}

// ---------- Vista: lista de planes ----------
function pintarLista() {
  $("titulo-barra").textContent = "";
  mostrarVista("v-lista");
  const v = $("v-lista");
  v.innerHTML = '<h1 class="titulo-script">Planes de estudio</h1>';
  if (!indice.length) {
    const p = document.createElement("p");
    p.className = "vacio";
    p.innerHTML = 'Todavía no tienes planes. Créalos desde el computador en el <a href="editor.html">editor de planes</a>.';
    v.appendChild(p);
    return;
  }
  indice.slice().sort((a, b) => b.actualizado - a.actualizado).forEach(meta => {
    const b = document.createElement("button");
    b.className = "plan-tarjeta";
    b.innerHTML = '<h2></h2><div class="datos"></div><div class="barra-prog"><div></div></div>';
    b.querySelector("h2").textContent = meta.nombre;
    const p = prog(meta.id);
    const dc = new Set(Object.keys(p).filter(k => p[k].h).map(k => k.split("|")[0]));   // días con algo marcado (aprox.)
    const plan = planes[meta.id];
    let txt = `${meta.mensajes} mensajes · ${meta.dias} días`;
    let pct = 0;
    if (plan) { const a = avancePlan(plan); pct = a.completos / a.total; txt += ` · ${a.completos} completados`; }
    else if (dc.size) txt += " · en curso";
    b.querySelector(".datos").textContent = txt;
    b.querySelector(".barra-prog div").style.width = (pct * 100) + "%";
    b.addEventListener("click", () => ir({ p: meta.id }));
    v.appendChild(b);
  });
}

// ---------- Vista: un plan ----------
let gruposAbiertos = {};
function siguienteDia(plan) {
  for (const g of plan.grupos) for (const d of g.dias) if (!estadoDia(plan, g, d).completo) return [g, d];
  return null;
}
function pintarPlan(plan) {
  $("titulo-barra").textContent = "";
  mostrarVista("v-plan");
  const v = $("v-plan");
  const a = avancePlan(plan);
  v.innerHTML = `<div class="plan-cab"><h1></h1><p class="datos"></p><div class="barra-prog"><div></div></div></div>`;
  v.querySelector("h1").textContent = plan.nombre;
  v.querySelector(".datos").textContent = `${a.completos} de ${a.total} días completados`;
  v.querySelector(".barra-prog div").style.width = (a.total ? a.completos / a.total * 100 : 0) + "%";

  let sig = siguienteDia(plan), enMarca = false;
  const m = marcaLectura(plan.id);
  if (m) {
    const u = ubicarDia(plan, m.d);
    if (u.i >= 0 && !estadoDia(plan, u.todos[u.i][0], u.todos[u.i][1]).completo) { sig = u.todos[u.i]; enMarca = true; }
  }
  if (sig) {
    const [g, d] = sig;
    const b = document.createElement("button");
    b.className = "btn-continuar";
    b.innerHTML = `<span><small></small><span class="t"></span></span><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>`;
    b.querySelector("small").textContent = (enMarca ? "Seguir donde quedaste · " : a.completos ? "Continuar · " : "Empezar · ") + g.titulo;
    b.querySelector(".t").textContent = d.titulo;
    b.addEventListener("click", () => ir(enMarca ? { p: plan.id, d: d.id, t: "est" } : { p: plan.id, d: d.id }));
    v.appendChild(b);
    if (!(plan.id in gruposAbiertos)) gruposAbiertos[plan.id] = g.id;
  }

  let n = 0;
  plan.grupos.forEach(g => {
    const el = document.createElement("div");
    el.className = "grupo-plan" + (gruposAbiertos[plan.id] === g.id ? " abierto" : "");
    const hechos = g.dias.filter(d => estadoDia(plan, g, d).completo).length;
    el.innerHTML = `<button><span class="g-titulo"></span><span class="g-cuenta"></span><svg class="g-flecha" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button><div class="g-dias"></div>`;
    el.querySelector(".g-titulo").textContent = g.titulo;
    el.querySelector(".g-cuenta").textContent = `${hechos}/${g.dias.length}`;
    el.querySelector("button").addEventListener("click", () => {
      const abrir = !el.classList.contains("abierto");
      v.querySelectorAll(".grupo-plan").forEach(x => x.classList.remove("abierto"));
      if (abrir) el.classList.add("abierto");
      gruposAbiertos[plan.id] = abrir ? g.id : null;
    });
    const lista = el.querySelector(".g-dias");
    g.dias.forEach(d => {
      n++;
      const e = estadoDia(plan, g, d);
      const f = document.createElement("button");
      f.className = "fila-dia" + (e.completo ? " hecho" : e.listas ? " parcial" : "");
      f.innerHTML = `<span class="marca"></span><span class="d-txt"><div class="d-titulo"></div><div class="d-sec"></div></span><span class="d-min"></span>`;
      f.querySelector(".marca").textContent = e.completo ? "✓" : n;
      f.querySelector(".d-titulo").textContent = d.titulo;
      f.querySelector(".d-sec").textContent = d.seccion && d.seccion !== d.titulo ? d.seccion : "";
      f.querySelector(".d-min").textContent = (m && m.d === d.id && !e.completo ? "🔖 " : "") + `${Planes.minutos(d.bloques)} min`;
      f.addEventListener("click", () => ir({ p: plan.id, d: d.id }));
      lista.appendChild(f);
    });
    v.appendChild(el);
  });
}

// ---------- Vista: un día ----------
function ubicarDia(plan, id) {
  const todos = [];
  plan.grupos.forEach(g => g.dias.forEach(d => todos.push([g, d])));
  const i = todos.findIndex(([, d]) => d.id === id);
  return { i, todos };
}

async function pintarDia(plan, diaId, tab, fraseBuscada) {
  const { i, todos } = ubicarDia(plan, diaId);
  if (i < 0) return ir({ p: plan.id }, true);
  const [g, d] = todos[i];
  $("titulo-barra").textContent = plan.nombre;
  mostrarVista("v-dia");
  $("dia-grupo").textContent = g.titulo;
  $("dia-titulo").textContent = d.titulo;
  $("dia-ant").disabled = i === 0;
  $("dia-sig").disabled = i === todos.length - 1;
  $("dia-ant").onclick = () => ir({ p: plan.id, d: todos[i - 1][1].id });
  $("dia-sig").onclick = () => ir({ p: plan.id, d: todos[i + 1][1].id });

  const lect = d.lecturas || g.lecturas || "";
  const refs = Refs.parse(lect).refs;
  const tieneEst = d.bloques.some(([n]) => n === 0);
  const pestañas = [];
  if (refs.length) pestañas.push(["lec", "Lectura"]);
  if (tieneEst) pestañas.push(["est", "Estudio"]);
  if ((d.tareas || []).length) pestañas.push(["tar", "Tareas"]);
  if (!pestañas.length) pestañas.push(["est", "Estudio"]);
  if (!pestañas.some(([k]) => k === tab)) tab = pestañas[0][0];

  const pintarCabecera = () => {
    const e = estadoDia(plan, g, d);
    $("dia-prog").style.width = (e.partes.length ? e.listas / e.partes.length * 100 : 0) + "%";
    const tabs = $("dia-tabs");
    tabs.innerHTML = "";
    pestañas.forEach(([k, nombre]) => {
      const b = document.createElement("button");
      b.className = "tab" + (k === tab ? " activo" : "");
      const completa = k === "tar"
        ? d.tareas.every((_, j) => hecho(plan.id, `${d.id}|t${j}`))
        : hecho(plan.id, `${d.id}|${k}`);
      b.innerHTML = `<span></span>` + (completa ? '<span class="ok">✓</span>' : "");
      b.firstChild.textContent = nombre;
      b.addEventListener("click", () => { anotarLectura(); tab = k; history.replaceState(null, "", "#" + new URLSearchParams({ p: plan.id, d: d.id, t: k })); pintarCabecera(); pintarTab(); window.scrollTo(0, 0); });
      tabs.appendChild(b);
    });
  };

  const botonMarcar = (k, textoNo, textoSi) => {
    const b = document.createElement("button");
    const pintar = () => {
      const h = hecho(plan.id, `${d.id}|${k}`);
      b.className = "btn-marcar" + (h ? " hecho" : "");
      b.textContent = h ? textoSi : textoNo;
    };
    pintar();
    b.addEventListener("click", () => {
      const nuevo = !hecho(plan.id, `${d.id}|${k}`);
      marcar(plan.id, `${d.id}|${k}`, nuevo);
      pintar(); pintarCabecera(); revisarFin();
    });
    return b;
  };

  let finMostrado = false;
  const revisarFin = () => {
    const e = estadoDia(plan, g, d);
    if (e.completo && !finMostrado) {
      finMostrado = true;
      aviso("¡Día completado!");
    }
  };

  const pintarTab = async () => {
    ["lec", "est", "tar"].forEach(k => $("tab-" + k).hidden = k !== tab);
    const sec = $("tab-" + tab);
    sec.innerHTML = "";
    if (tab === "lec") {
      if (!biblia) { try { biblia = await dbLeer("rv1909-v1"); } catch (e) {} }
      refs.forEach(r => sec.appendChild(tarjetaLectura(r)));
      if (!biblia) {
        const p = document.createElement("p");
        p.className = "aviso-biblia";
        p.innerHTML = 'Para ver el texto aquí, abre la <a href="biblia.html">Biblia</a> una vez con internet. Mientras tanto puedes leer cada pasaje con «Abrir».';
        sec.appendChild(p);
      }
      sec.appendChild(botonMarcar("lec", "Marcar lectura como hecha", "Lectura hecha ✓ (tocar para desmarcar)"));
    } else if (tab === "est") {
      const art = document.createElement("article");
      art.className = "estudio";
      d.bloques.forEach(([nivel, t], bi) => {
        const e = document.createElement(nivel === 2 ? "h2" : nivel === 3 ? "h3" : "p");
        if (nivel !== 0) { e.textContent = t; art.appendChild(e); return; }
        // cada frase se puede tocar para destacarla y comentarla
        const partes = Frases.dividir(t);
        reubicarFrases(`${plan.id}|${d.id}|${bi}|`, partes);
        const estadoCitas = { libro: null };
        partes.forEach((frase, fi) => {
          const sp = document.createElement("span");
          sp.className = "fr";
          sp.dataset.k = `${plan.id}|${d.id}|${bi}|${fi}`;
          textoConCitas(sp, frase, estadoCitas);
          e.appendChild(sp);
          decorarFrase(sp);
        });
        art.appendChild(e);
      });
      art.addEventListener("click", (ev) => {
        const cita = ev.target.closest(".cita-v");
        if (cita) { ev.preventDefault(); ev.stopPropagation(); abrirCita(cita.dataset); return; }
        const globo = ev.target.closest(".globo");
        if (globo) {
          const com = globo.nextElementSibling;
          com.hidden = !com.hidden;
          globo.classList.toggle("abierto", !com.hidden);
          return;
        }
        if (ev.target.closest(".comentario")) return;
        const sp = ev.target.closest(".fr");
        if (!sp || String(window.getSelection && window.getSelection()).length) return;
        abrirHojaFrase(sp, {
          p: plan.id, pn: plan.nombre, d: d.id, dn: i + 1, dt: d.titulo, x: sp.textContent.trim(),
          doc: (plan.origen && plan.origen.doc) || undefined
        });
      });
      sec.appendChild(art);
      const mk = marcaLectura(plan.id);
      let aMarca = null;
      if (mk && mk.d === d.id) {
        const [bi, fi] = mk.bf.split(".");
        aMarca = art.querySelector(`.fr[data-k="${CSS.escape(`${plan.id}|${d.id}|${bi}|${fi}`)}"]`);
        if (aMarca && aMarca === art.querySelector(".fr")) aMarca = null;   // estaba al comienzo: nada que recordar
        if (aMarca) {
          const cinta = document.createElement("span");
          cinta.className = "quedaste"; cinta.textContent = "🔖 Quedaste aquí";
          aMarca.before(cinta);
        }
      }
      if (aMarca && !fraseBuscada) {
        setTimeout(() => {
          window.scrollTo(0, window.scrollY + aMarca.getBoundingClientRect().top - altoCabecera() - 24);
          aviso("Seguiste donde quedaste 🔖");
        }, 80);
        saltoHecho = true;
      }
      vigilarLectura(plan.id, d.id, art);
      if (fraseBuscada) {
        const obj = art.querySelector(`.fr[data-k="${CSS.escape(fraseBuscada)}"]`);
        if (obj) setTimeout(() => {
          obj.scrollIntoView({ block: "center" });
          obj.classList.add("destello");
          setTimeout(() => obj.classList.remove("destello"), 1600);
        }, 60);
        fraseBuscada = null;
      }
      if (tieneEst) sec.appendChild(botonMarcar("est", "Marcar estudio como leído", "Estudio leído ✓ (tocar para desmarcar)"));
    } else {
      d.tareas.forEach((t, j) => {
        const k = `${d.id}|t${j}`;
        const b = document.createElement("button");
        const pintar = () => { b.className = "tarea" + (hecho(plan.id, k) ? " hecha" : ""); };
        b.innerHTML = '<span class="caja">✓</span><span></span>';
        b.lastChild.textContent = t;
        pintar();
        b.addEventListener("click", () => { marcar(plan.id, k, !hecho(plan.id, k)); pintar(); pintarCabecera(); revisarFin(); });
        sec.appendChild(b);
      });
    }
    // al final de cada pestaña, si el día está completo, ofrecer el siguiente
    if (estadoDia(plan, g, d).completo && i < todos.length - 1) {
      const fin = document.createElement("div");
      fin.className = "dia-fin";
      fin.innerHTML = '<div>Día completado ✓</div><button class="btn">Ir al siguiente día</button>';
      fin.querySelector("button").addEventListener("click", () => ir({ p: plan.id, d: todos[i + 1][1].id }));
      sec.appendChild(fin);
      finMostrado = true;
    }
  };

  pintarCabecera();
  const irAFrase = !!fraseBuscada;
  saltoHecho = false;
  await pintarTab();
  if (!irAFrase && !saltoHecho) window.scrollTo(0, 0);
}
let saltoHecho = false;
function altoCabecera() {
  const c = document.querySelector(".dia-cab");
  return c ? c.getBoundingClientRect().bottom : 120;
}
// Mientras lees, anota la primera frase visible bajo la cabecera (un momento después de dejar de desplazarte)
let lectura = null, tLectura;
function vigilarLectura(planId, diaId, art) { lectura = { planId, diaId, art, listo: false }; setTimeout(() => { if (lectura && lectura.art === art) lectura.listo = true; }, 700); }
function anotarLectura() {
  const L = lectura;
  if (!L || !L.listo || !document.body.contains(L.art) || $("tab-est").hidden) return;
  const tope = altoCabecera() + 8;
  const frs = L.art.querySelectorAll(".fr");
  if (!frs.length) return;
  let vista = null;
  for (const f of frs) { const r = f.getBoundingClientRect(); if (r.bottom > tope) { vista = f; break; } }
  if (!vista) return;   // pasó el final: se queda la última marca
  const [, , bi, fi] = vista.dataset.k.split("|");
  if (vista === frs[0] && window.scrollY < 40) return;   // arriba del todo: no cambia la marca
  guardarMarca(L.planId, L.diaId, `${bi}.${fi}`);
}
window.addEventListener("scroll", () => { clearTimeout(tLectura); tLectura = setTimeout(anotarLectura, 1200); }, { passive: true });
document.addEventListener("visibilitychange", () => { if (document.hidden) anotarLectura(); });
window.addEventListener("pagehide", anotarLectura);
// ---------- Frases: destacar y comentar ----------
// Si cambió la forma de dividir un párrafo, mueve cada frase guardada a la frase que coincide con su texto
function reubicarFrases(prefijo, partes) {
  const textos = partes.map(x => x.trim());
  Frases.lista().filter(f => f.k.startsWith(prefijo)).forEach(f => {
    const fi = +f.k.slice(prefijo.length);
    if (textos[fi] === (f.x || "").trim()) return;
    let j = textos.indexOf((f.x || "").trim());
    if (j < 0) j = textos.findIndex(x => x && (f.x || "").startsWith(x));
    if (j >= 0 && j !== fi) { Frases.mover(f.k, prefijo + j); Frases.poner(prefijo + j, { x: textos[j] }); }
    else if (j === fi) Frases.poner(f.k, { x: textos[j] });
  });
}
const ICONO_GLOBO = '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4V5z"/></svg>';

// Pinta el destacado de una frase y, si tiene comentario, su globito y el comentario (cerrado)
function decorarFrase(sp) {
  const k = sp.dataset.k;
  const f = Frases.obtener(k);
  sp.classList.toggle("marcada", !!f);
  let sig = sp.nextElementSibling;
  const abierto = !!(sig && sig.classList.contains("globo") && sig.classList.contains("abierto"));
  while (sig && (sig.classList.contains("globo") || sig.classList.contains("comentario")) && sig.dataset.de === k) {
    const x = sig.nextElementSibling; sig.remove(); sig = x;
  }
  if (f && f.n) {
    const g = document.createElement("button");
    g.className = "globo" + (abierto ? " abierto" : "");
    g.dataset.de = k;
    g.setAttribute("aria-label", "Ver comentario");
    g.innerHTML = ICONO_GLOBO;
    const c = document.createElement("span");
    c.className = "comentario";
    c.dataset.de = k;
    c.textContent = f.n;
    c.hidden = !abierto;
    sp.after(g, c);
  }
}

let fraseSel = null;   // { sp, info }
function abrirHojaFrase(sp, info) {
  if (fraseSel && fraseSel.sp !== sp) guardarNotaFrase();
  if (fraseSel) fraseSel.sp.classList.remove("elegida");
  const k = sp.dataset.k;
  if (!Frases.viva(k)) Frases.poner(k, info);       // tocar una frase la destaca
  decorarFrase(sp);
  fraseSel = { sp, info };
  sp.classList.add("elegida");
  const f = Frases.obtener(k) || {};
  $("frase-ref").textContent = `Día ${info.dn} · ${info.dt}`;
  $("frase-nota").value = f.n || "";
  $("frase-nota").hidden = !f.n;
  $("frase-cuenta").hidden = !f.n;
  $("frase-cuenta").textContent = `${(f.n || "").length}/280`;
  $("frase-comentar").textContent = f.n ? "Editar" : "Comentar";
  $("panel-frase").hidden = false;
  const tope = $("panel-frase").getBoundingClientRect().top;
  const abajo = sp.getBoundingClientRect().bottom;
  if (abajo > tope - 12) window.scrollBy({ top: abajo - tope + 40, behavior: "smooth" });
}
function guardarNotaFrase() {
  if (!fraseSel) return;
  const k = fraseSel.sp.dataset.k;
  const f = Frases.obtener(k);
  if (!f) return;
  const nota = $("frase-nota").value.trim();
  if (nota !== (f.n || "")) { Frases.poner(k, { n: nota || undefined }); decorarFrase(fraseSel.sp); }
}
function cerrarHojaFrase(guardar) {
  if (!fraseSel) { $("panel-frase").hidden = true; return; }
  if (guardar !== false) guardarNotaFrase();
  fraseSel.sp.classList.remove("elegida");
  fraseSel = null;
  $("panel-frase").hidden = true;
}
$("frase-nota").addEventListener("input", () => { $("frase-cuenta").textContent = `${$("frase-nota").value.length}/280`; });
$("frase-comentar").addEventListener("click", () => {
  $("frase-nota").hidden = false; $("frase-cuenta").hidden = false; $("frase-nota").focus();
});
$("frase-quitar").addEventListener("click", () => {
  if (!fraseSel) return;
  const k = fraseSel.sp.dataset.k;
  const f = Frases.obtener(k);
  if (f && f.n && !confirm("Esta frase tiene un comentario. ¿Quitar el destacado y el comentario?")) return;
  Frases.quitar(k);
  const sp = fraseSel.sp;
  cerrarHojaFrase(false);
  decorarFrase(sp);
});
$("frase-listo").addEventListener("click", () => cerrarHojaFrase());
window.addEventListener("hashchange", () => cerrarHojaFrase());

Frases.alCambiar(() => document.querySelectorAll(".fr").forEach(decorarFrase));

function tarjetaLectura(r) {
  const div = document.createElement("div");
  div.className = "tarjeta-lec";
  div.innerHTML = '<div class="ref"><span></span><a>Abrir ›</a></div><div class="texto"></div>';
  div.querySelector(".ref span").textContent = Refs.formato(r);
  div.querySelector("a").href = `biblia.html#${r.b}.${r.c1}.${r.v1 || 1}`;
  const cont = div.querySelector(".texto");
  if (biblia && biblia[r.b]) {
    const libro = biblia[r.b];
    const c2 = r.c2 || r.c1;
    for (let c = r.c1; c <= c2; c++) {
      const versos = libro[c];
      if (!versos) continue;
      if (c2 > r.c1) {
        const s = document.createElement("span"); s.className = "cap-sep"; s.textContent = `Capítulo ${c}`; cont.appendChild(s);
      }
      const desde = c === r.c1 && r.v1 ? r.v1 : 1;
      const hasta = c === c2 && r.v2 ? r.v2 : versos.length - 1;
      for (let v = desde; v <= hasta; v++) {
        if (!versos[v]) continue;
        const sup = document.createElement("sup"); sup.textContent = v;
        cont.appendChild(sup);
        cont.appendChild(document.createTextNode(versos[v] + " "));
      }
    }
  } else {
    cont.hidden = true;
  }
  return div;
}

// ---------- Inicio ----------
(async function () {
  if (!indice.length) mostrarCarga("Buscando tus planes…");
  else render();
  try { await actualizarIndice(); } catch (e) {
    mostrarVista("v-lista");
    $("v-lista").innerHTML = '<p class="vacio"></p>';
    $("v-lista").firstChild.textContent = e.message;
    return;
  }
  await render();
  Frases.sincronizar(aviso);
  const r = ruta();
  if (r.plan) { sincronizados.add(r.plan); sincronizar(r.plan); }
})();
// sincroniza el avance una vez por plan abierto
const sincronizados = new Set();
window.addEventListener("hashchange", () => { const r = ruta(); if (r.plan && !sincronizados.has(r.plan)) { sincronizados.add(r.plan); sincronizar(r.plan); } });

// ---------- Citas dentro del estudio: «Jn 3:16», «Romanos 8», «Mt 5:3-10; 6:33» ----------
// Tocarlas abre el capítulo encima del estudio, con los versículos citados elegidos para destacarlos.
const RE_CITA = /((?:\b[123]\s*)?\b[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]{2,}\.?\s*\d{1,3}(?:\s*:\s*\d{1,3}(?:\s*[-–—]\s*\d{1,3}(?!\s*:))?)?)|((?<=[;,]\s{0,2})\d{1,3}:\d{1,3}(?:\s*[-–—]\s*\d{1,3}(?!\s*:))?)/g;
function textoConCitas(el, txt, estado) {
  el.textContent = "";
  let pos = 0, m;
  RE_CITA.lastIndex = 0;
  while ((m = RE_CITA.exec(txt))) {
    let r = null, t = m[0];
    if (m[1]) {
      const x = (Refs.parse(m[1]).refs || [])[0];
      const soloCap = !/:/.test(m[1]);
      // sin versículo («Romanos 8») solo si el libro va con mayúscula, para no confundir palabras comunes
      if (x && (!soloCap || /^(?:[123]\s*)?[A-ZÁÉÍÓÚÑ]/.test(m[1].trim()))) { r = x; estado.libro = x.b; }
    } else if (m[2] && estado.libro) {
      const x = (Refs.parse(`${NOMBRE[estado.libro]} ${m[2]}`).refs || [])[0];
      if (x) r = x;
    }
    if (!r || r.c1 > 150) continue;
    if (m.index > pos) el.appendChild(document.createTextNode(txt.slice(pos, m.index)));
    const a = document.createElement("a");
    a.className = "cita-v";
    a.dataset.b = r.b; a.dataset.c = r.c1; a.dataset.v1 = r.v1 || ""; a.dataset.v2 = r.c2 === r.c1 ? (r.v2 || r.v1 || "") : "";
    a.textContent = t;
    el.appendChild(a);
    pos = m.index + t.length;
  }
  if (pos < txt.length) el.appendChild(document.createTextNode(txt.slice(pos)));
}

// Texto de un capítulo: en la versión que usas en la Biblia (NTV, NBLA o WEB con internet) o la RV 1909 guardada
const VERSIONES = { rv: "RV 1909", ntv: "NTV", nbla: "NBLA", web: "WEB" };
const capitulos = {};
async function textoCapitulo(b, c) {
  const pref = localStorage.getItem("miDiario.biblia.version") || "rv";
  const clave = `${pref}|${b}.${c}`;
  if (capitulos[clave]) return capitulos[clave];
  if (pref !== "rv" && Nube.activa() && navigator.onLine) {
    try {
      const d = await Nube.llamar("biblia.pasaje", { v: pref, ids: [`${b}.${c}`] });
      if (d.fums && d.fums.length) contarLectura(d.fums);
      const v = d.partes.filter(p => +p[0] === +c).map(p => [+p[1], String(p[2]).replace(/\s+/g, " ").trim()]).filter(x => x[0] && x[1]);
      if (v.length) return (capitulos[clave] = { v, ver: VERSIONES[pref] || pref.toUpperCase() });
    } catch (e) {}
  }
  if (!biblia) { try { biblia = await dbLeer("rv1909-v1"); } catch (e) {} }
  const cap = biblia && biblia[b] && biblia[b][c];
  if (!cap) return null;
  const v = [];
  for (let n = 1; n < cap.length; n++) if (cap[n]) v.push([n, cap[n]]);
  return (capitulos[clave] = { v, ver: "RV 1909" });
}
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

// Destacados de la Biblia (los mismos de biblia.html, con sus colores y su respaldo)
const CLAVE_MARCAS = "miDiario.biblia.marcas";
const NOMBRES_COLORES = ["Promesas", "Oración", "Enseñanza", "Me encanta", "Rhema"];
function marcasBiblia() { return leerLS(CLAVE_MARCAS, {}); }
function nombresColores() { const l = leerLS("miDiario.biblia.categorias", null) || []; return NOMBRES_COLORES.map((n, i) => l[i] || n); }
function pintarVersos(b, c, vs, color) {
  const ms = marcasBiblia(), t = Date.now();
  vs.forEach(v => {
    const k = `${b}.${c}.${v}`;
    const m = Object.assign({}, ms[k], { c: color, t });
    if (m.c == null && !m.n && !(m.e || m.e2 || m.e3)) ms[k] = { borrado: true, t };
    else { delete m.borrado; ms[k] = m; }
  });
  guardarLS(CLAVE_MARCAS, ms);
  programarSyncMarcas();
}
let tMarcas = null, avisoMarcas = false;
function programarSyncMarcas() {
  if (!Nube.activa()) return;
  clearTimeout(tMarcas);
  tMarcas = setTimeout(async () => {
    try {
      const antes = marcasBiblia();
      const r = await Nube.llamar("marcas.sincronizar", { marcas: antes });
      const nuevo = r.marcas || {}, ahora = marcasBiblia();   // lo que pintaste mientras tanto se mantiene
      Object.keys(ahora).forEach(k => { if (!nuevo[k] || (ahora[k].t || 0) > (nuevo[k].t || 0)) nuevo[k] = ahora[k]; });
      guardarLS(CLAVE_MARCAS, nuevo);
      avisoMarcas = false;
    } catch (e) {
      if (!avisoMarcas) { aviso(e.sinConexion ? "Sin conexión: el destacado se respaldará después" : "No se pudo respaldar el destacado"); avisoMarcas = true; }
    }
  }, 1500);
}
window.addEventListener("online", () => { if (Object.keys(marcasBiblia()).length) programarSyncMarcas(); });

let citaAbierta = null;   // { b, c, elegidos:Set }
async function abrirCita(ds) {
  const b = ds.b, c = +ds.c, v1 = +ds.v1 || 0, v2 = +ds.v2 || v1;
  cerrarHojaFrase();
  const elegidos = new Set();
  for (let v = v1; v && v <= v2 && v - v1 < 60; v++) elegidos.add(v);
  citaAbierta = { b, c, elegidos };
  $("cita-titulo").textContent = Refs.formato({ b, c1: c, v1: v1 || null, c2: c, v2: v1 ? v2 : null });
  $("cita-biblia").href = `biblia.html#${b}.${c}.${v1 || 1}`;
  $("cita-texto").innerHTML = '<p class="cita-nota">Cargando…</p>';
  $("cita-nota").textContent = "";
  $("velo-cita").hidden = false; $("panel-cita").hidden = false;
  $("panel-cita").scrollTop = 0;
  const d = await textoCapitulo(b, c);
  if (!citaAbierta || citaAbierta.b !== b || citaAbierta.c !== c) return;
  if (!d) { $("cita-texto").innerHTML = '<p class="cita-nota">No pude cargar el capítulo. Con internet se ve en tu versión; sin internet, abre la Biblia una vez para guardar la RV 1909.</p>'; pintarBarraColores(); return; }
  $("cita-nota").textContent = `${NOMBRE[b]} ${c} · ${d.ver}`;
  $("cita-texto").innerHTML = "";
  d.v.forEach(([n, t]) => {
    const s = document.createElement("span");
    s.className = "cv";
    s.dataset.v = n;
    s.innerHTML = `<sup>${n}</sup>`;
    s.appendChild(document.createTextNode(t + " "));
    s.addEventListener("click", () => {
      if (elegidos.has(n)) elegidos.delete(n); else elegidos.add(n);
      pintarVersosCita();
    });
    $("cita-texto").appendChild(s);
  });
  pintarVersosCita();
  const primero = $("cita-texto").querySelector(".cv.elegido");
  if (primero) setTimeout(() => {
    const h = $("panel-cita"), rp = h.getBoundingClientRect(), r = primero.getBoundingClientRect();
    h.scrollTop += r.top - rp.top - 90;
  }, 40);
}
function pintarVersosCita() {
  if (!citaAbierta) return;
  const { b, c, elegidos } = citaAbierta, ms = marcasBiblia();
  $("cita-texto").querySelectorAll(".cv").forEach(s => {
    const m = ms[`${b}.${c}.${s.dataset.v}`];
    s.className = "cv" + (m && !m.borrado && m.c != null ? " m" + m.c : "") + (elegidos.has(+s.dataset.v) ? " elegido" : "");
  });
  pintarBarraColores();
}
function pintarBarraColores() {
  const cont = $("cita-colores"), ms = marcasBiblia();
  const { b, c, elegidos } = citaAbierta;
  const vs = [...elegidos];
  const colores = vs.map(v => { const m = ms[`${b}.${c}.${v}`]; return m && !m.borrado && m.c != null ? m.c : null; });
  const activo = vs.length && colores.every(x => x === colores[0]) ? colores[0] : null;
  $("cita-pista").textContent = vs.length ? `${vs.length === 1 ? "1 versículo elegido" : vs.length + " versículos elegidos"} · toca un color para destacar` : "Toca los versículos que quieres destacar";
  cont.innerHTML = "";
  nombresColores().forEach((nombre, i) => {
    const btn = document.createElement("button");
    btn.className = "color" + (activo === i ? " activo" : "");
    btn.disabled = !vs.length;
    btn.innerHTML = `<i style="background:var(--m${i})"></i><span></span>`;
    btn.querySelector("span").textContent = nombre;
    btn.addEventListener("click", () => {
      const todos = colores.every(x => x === i);   // si ya tenían ese color, tocarlo lo quita
      pintarVersos(b, c, vs, todos ? null : i);
      aviso(todos ? "Destacado quitado" : `Destacado en «${nombre}»`);
      pintarVersosCita();
    });
    cont.appendChild(btn);
  });
  const q = document.createElement("button");
  q.className = "color quitar";
  q.disabled = !vs.length || colores.every(x => x == null);
  q.innerHTML = '<i><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></i><span>Quitar</span>';
  q.addEventListener("click", () => { pintarVersos(b, c, vs, null); aviso("Destacado quitado"); pintarVersosCita(); });
  cont.appendChild(q);
}
function cerrarCita() { citaAbierta = null; $("panel-cita").hidden = true; $("velo-cita").hidden = true; }
$("velo-cita").addEventListener("click", cerrarCita);
$("cita-cerrar").addEventListener("click", cerrarCita);
window.addEventListener("hashchange", cerrarCita);
