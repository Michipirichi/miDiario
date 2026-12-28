// ===== Bambú — Lector de la Biblia (Reina-Valera 1909) =====

// Texto de dominio público, del repositorio open-bibles (formato USFX).
const FUENTES = [
  "https://cdn.jsdelivr.net/gh/seven1m/open-bibles@master/spa-rv1909.usfx.xml",
  "https://raw.githubusercontent.com/seven1m/open-bibles/master/spa-rv1909.usfx.xml"
];
const VERSION_DATOS = "rv1909-v1";
const MIN_PALABRAS = 3;           // mínimo de palabras para buscar
const MAX_RESULTADOS = 150;       // cuántos resultados se muestran
const CLAVE_AJUSTES = "miDiario.lector.ajustes";
const CLAVE_POSICION = "miDiario.lector.posicion";

const LIBROS = [
  ["GEN","Génesis"],["EXO","Éxodo"],["LEV","Levítico"],["NUM","Números"],["DEU","Deuteronomio"],
  ["JOS","Josué"],["JDG","Jueces"],["RUT","Rut"],["1SA","1 Samuel"],["2SA","2 Samuel"],
  ["1KI","1 Reyes"],["2KI","2 Reyes"],["1CH","1 Crónicas"],["2CH","2 Crónicas"],["EZR","Esdras"],
  ["NEH","Nehemías"],["EST","Ester"],["JOB","Job"],["PSA","Salmos"],["PRO","Proverbios"],
  ["ECC","Eclesiastés"],["SNG","Cantares"],["ISA","Isaías"],["JER","Jeremías"],["LAM","Lamentaciones"],
  ["EZK","Ezequiel"],["DAN","Daniel"],["HOS","Oseas"],["JOL","Joel"],["AMO","Amós"],
  ["OBA","Abdías"],["JON","Jonás"],["MIC","Miqueas"],["NAM","Nahúm"],["HAB","Habacuc"],
  ["ZEP","Sofonías"],["HAG","Hageo"],["ZEC","Zacarías"],["MAL","Malaquías"],
  ["MAT","Mateo"],["MRK","Marcos"],["LUK","Lucas"],["JHN","Juan"],["ACT","Hechos"],
  ["ROM","Romanos"],["1CO","1 Corintios"],["2CO","2 Corintios"],["GAL","Gálatas"],["EPH","Efesios"],
  ["PHP","Filipenses"],["COL","Colosenses"],["1TH","1 Tesalonicenses"],["2TH","2 Tesalonicenses"],
  ["1TI","1 Timoteo"],["2TI","2 Timoteo"],["TIT","Tito"],["PHM","Filemón"],["HEB","Hebreos"],
  ["JAS","Santiago"],["1PE","1 Pedro"],["2PE","2 Pedro"],["1JN","1 Juan"],["2JN","2 Juan"],
  ["3JN","3 Juan"],["JUD","Judas"],["REV","Apocalipsis"]
];
const PRIMER_NT = "MAT";
// Códigos alternativos que algunos archivos usan
const ALIAS = { EZE:"EZK", JOE:"JOL", NAH:"NAM", SOL:"SNG", SON:"SNG", PHI:"PHP", JAM:"JAS", JOH:"JHN", MAR:"MRK", JDE:"JUD", PSM:"PSA" };

const $ = (id) => document.getElementById(id);
const NOMBRE = Object.fromEntries(LIBROS);

let biblia = null;      // { GEN: [ , [ , "v1", "v2" ...], ... ], ... }  (RV 1909, guardada en el celular)

// ---------- Versiones en línea (NTV, NBLA) vía tu script de Google y API.Bible ----------
const VERSIONES = { rv: "RV 1909", ntv: "NTV", nbla: "NBLA" };
const CORTO = { rv: "RV", ntv: "NTV", nbla: "NBLA" };
let version = localStorage.getItem("miDiario.biblia.version") || "rv";
if (!VERSIONES[version]) version = "rv";
const capsEnLinea = {};   // "ntv:JHN.3" → { vs, copyright } (solo mientras la página está abierta)
function capEnLinea(ver, b, c) {
  const k = ver + ":" + b + "." + c;
  if (!capsEnLinea[k]) {
    capsEnLinea[k] = Nube.llamar("biblia.capitulo", { v: ver, cap: b + "." + c })
      .then(d => { contarLectura(d.fums); return d; })
      .catch(e => { delete capsEnLinea[k]; throw e; });
  }
  return capsEnLinea[k];
}
// Fair Use de API.Bible: avisa qué se leyó (lo piden para informar a las editoriales)
let fumsListo = false;
function contarLectura(token) {
  if (!token) return;
  if (!fumsListo) {
    fumsListo = true;
    window.fums = window.fums || function () { (window.fums.q = window.fums.q || []).push(arguments); };
    const sc = document.createElement("script");
    sc.src = "https://pkg.api.bible/fumsV3.min.js"; sc.async = true;
    document.body.appendChild(sc);
  }
  try { window.fums("trackView", token); } catch (e) {}
}
// Texto de un versículo en la versión que estás leyendo
function textoVerso(b, c, v) {
  if (version === "rv") return (biblia[b] && biblia[b][c] && biblia[b][c][v]) || "";
  const d = capsEnLinea[version + ":" + b + "." + c + ":datos"];
  return d && d.vs[v] || "";
}
let orden = [];         // ids de libros presentes, en orden

// ---------- Sesión: si no hay sesión en este dispositivo, volver al inicio ----------
try {
  const ses = JSON.parse(localStorage.getItem("miDiario.sesion"));
  if (!ses || (Nube.activa() && !ses.clave)) location.replace("index.html");
} catch (e) {}

// ---------- Almacenamiento local (IndexedDB) para no descargar cada vez ----------
function abrirDB() {
  return new Promise((ok, mal) => {
    const r = indexedDB.open("miDiario", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("datos");
    r.onsuccess = () => ok(r.result);
    r.onerror = () => mal(r.error);
  });
}
async function dbLeer(clave) {
  const db = await abrirDB();
  return new Promise((ok, mal) => {
    const r = db.transaction("datos").objectStore("datos").get(clave);
    r.onsuccess = () => ok(r.result);
    r.onerror = () => mal(r.error);
  });
}
async function dbGuardar(clave, valor) {
  const db = await abrirDB();
  return new Promise((ok, mal) => {
    const t = db.transaction("datos", "readwrite");
    t.objectStore("datos").put(valor, clave);
    t.oncomplete = () => ok();
    t.onerror = () => mal(t.error);
  });
}

// ---------- Lectura del archivo USFX ----------
const IGNORAR = new Set(["id","h","toc","f","fe","x","rem","ide","languageCode","s","ms","mt","d","periph","toc1","toc2","toc3"]);

// strong (opcional): objeto donde se anotan las palabras con número Strong de cada versículo,
// como "inicio,fin,H7225;..." (posiciones dentro del texto ya limpio)
function parsearUSFX(xml, strong) {
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  if (doc.getElementsByTagName("parsererror").length) throw new Error("No se pudo leer el archivo");
  const libros = {};
  let libro = null, cap = null, vers = null, buf = "";

  let idLibro = null;
  function cerrar() {
    if (libro && cap && vers) {
      if (strong) {
        const [t, sp] = limpiarConStrong(buf);
        if (t) {
          (libro[cap] || (libro[cap] = []))[vers] = t;
          if (sp) { const sb = strong[idLibro] || (strong[idLibro] = []); (sb[cap] || (sb[cap] = []))[vers] = sp; }
        }
      } else {
        const t = buf.replace(/\s+/g, " ").trim();
        if (t) (libro[cap] || (libro[cap] = []))[vers] = t;
      }
    }
    vers = null; buf = "";
  }
  function recorrer(nodo) {
    for (let n = nodo.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) { if (vers) buf += n.nodeValue; continue; }
      if (n.nodeType !== 1) continue;
      const tag = n.localName;
      if (tag === "book") {
        cerrar();
        let id = (n.getAttribute("id") || "").toUpperCase();
        id = ALIAS[id] || id;
        libro = NOMBRE[id] ? (libros[id] = []) : null;
        idLibro = id;
        cap = null;
        if (libro) recorrer(n);
        cerrar(); libro = null;
        continue;
      }
      if (tag === "c") { cerrar(); cap = parseInt(n.getAttribute("id"), 10) || null; continue; }
      if (tag === "v") { cerrar(); vers = parseInt(n.getAttribute("id"), 10) || null; continue; }
      if (tag === "ve") { cerrar(); continue; }
      if (IGNORAR.has(tag)) continue;
      if (tag === "w" && strong && vers && n.getAttribute("s")) {
        buf += "\u0001"; recorrer(n); buf += "\u0002" + n.getAttribute("s") + "\u0003";
        continue;
      }
      if (tag === "p" && vers) buf += " ";
      recorrer(n);
    }
  }
  recorrer(doc.documentElement);
  return libros;
}

// Limpia los espacios igual que siempre (un solo espacio, sin bordes) y anota dónde quedó cada palabra marcada
function limpiarConStrong(raw) {
  let out = "", esp = false;
  const abiertos = [], spans = [];
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch === "\u0001") { abiertos.push(-1); continue; }
    if (ch === "\u0002") {
      const j = raw.indexOf("\u0003", i);
      const num = raw.slice(i + 1, j).trim();
      i = j;
      const ini = abiertos.pop();
      if (ini != null && ini >= 0 && out.length > ini && num) spans.push([ini, out.length, num]);
      continue;
    }
    if (/\s/.test(ch)) { if (out) esp = true; continue; }
    if (esp) { out += " "; esp = false; }
    for (let a = 0; a < abiertos.length; a++) if (abiertos[a] < 0) abiertos[a] = out.length;
    out += ch;
  }
  spans.sort((a, b) => a[0] - b[0]);
  return [out, spans.map(x => x.join(",")).join(";")];
}

async function descargar() {
  let ultimoError;
  for (const url of FUENTES) {
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error("HTTP " + r.status);
      return await r.text();
    } catch (e) { ultimoError = e; }
  }
  throw ultimoError;
}

async function cargarBiblia() {
  $("estado").hidden = false;
  $("btn-reintentar").hidden = true;
  try {
    let datos = null;
    try { datos = await dbLeer(VERSION_DATOS); } catch (e) {}
    if (!datos) {
      $("estado-texto").textContent = "Descargando la Biblia por primera vez (unos 2 MB)…";
      const xml = await descargar();
      $("estado-texto").textContent = "Ordenando libros y capítulos…";
      await new Promise(r => setTimeout(r, 30));
      datos = parsearUSFX(xml);
      if (!Object.keys(datos).length) throw new Error("Archivo vacío");
      try { await dbGuardar(VERSION_DATOS, datos); } catch (e) {}
    }
    biblia = datos;
    orden = LIBROS.map(l => l[0]).filter(id => biblia[id] && biblia[id].length);
    if (strongOn) {   // los números Strong ya descargados se leen antes de pintar
      try { await cargarStrong(false); } catch (e) {}
      if (!strongs || !dicStrong) cargarStrong(true).then(aplicarStrong).catch(() => {});
    }
    $("estado").hidden = true;
    iniciarLectura();
  } catch (e) {
    $("estado-texto").textContent = "No se pudo cargar la Biblia. Revisa tu conexión a internet.";
    $("btn-reintentar").hidden = false;
    document.querySelector(".spinner").hidden = true;
  }
}
$("btn-reintentar").addEventListener("click", () => {
  document.querySelector(".spinner").hidden = false;
  cargarBiblia();
});

// ---------- Navegación entre capítulos ----------
function numCaps(b) { return biblia[b].length - 1; }
function siguiente(b, c) {
  if (c < numCaps(b)) return [b, c + 1];
  const i = orden.indexOf(b);
  return i < orden.length - 1 ? [orden[i + 1], 1] : null;
}
function anterior(b, c) {
  if (c > 1) return [b, c - 1];
  const i = orden.indexOf(b);
  return i > 0 ? [orden[i - 1], numCaps(orden[i - 1])] : null;
}

// ---------- Pintar capítulos (lectura en cascada) ----------
const lector = $("lector");
let primero = null, ultimo = null;   // primer y último capítulo en pantalla
let centArriba, centAbajo, observador;

function crearCapitulo(b, c) {
  const sec = document.createElement("section");
  sec.className = "capitulo";
  sec.dataset.b = b; sec.dataset.c = c;

  const titulo = document.createElement("div");
  titulo.className = "cap-libro" + (c === 1 ? " nuevo-libro" : "");
  titulo.textContent = NOMBRE[b];
  sec.appendChild(titulo);

  const p = document.createElement("p");
  const num = document.createElement("span");
  num.className = "cap-num";
  num.textContent = c;
  p.appendChild(num);
  sec.appendChild(p);

  if (version === "rv") {
    llenarVersos(p, b, c, (biblia[b][c] || []).map((t, v) => [v, t]).filter(x => x[1]));
    return sec;
  }
  // NTV o NBLA: se trae del script
  const ver = version;
  sec.classList.add("cargando");   // alto de reserva: así la página no salta cuando llega el texto
  const carga = document.createElement("span");
  carga.className = "cargando-cap";
  carga.textContent = "Cargando " + VERSIONES[ver] + "…";
  p.appendChild(carga);
  capEnLinea(ver, b, c).then(d => {
    if (ver !== version || !sec.isConnected) return;
    capsEnLinea[ver + ":" + b + "." + c + ":datos"] = d;
    const arriba = sec.getBoundingClientRect().top < 0, alto = sec.offsetHeight;
    carga.remove();
    sec.classList.remove("cargando");
    const lista = Object.keys(d.vs).filter(k => /^\d+$/.test(k)).map(Number).sort((x, y) => x - y).map(v => [v, d.vs[v], d.vs[v + "-"]]);
    llenarVersos(p, b, c, lista);
    if (d.copyright) {
      const cp = document.createElement("p");
      cp.className = "cap-copy";
      cp.textContent = d.copyright;
      sec.appendChild(cp);
    }
    if (arriba) window.scrollBy(0, sec.offsetHeight - alto);   // que no salte lo que estás leyendo
    if (destinoPendiente && destinoPendiente[0] === b && destinoPendiente[1] === c) {
      const v = destinoPendiente[2]; destinoPendiente = null;
      irAlVerso(b, c, v);
    }
  }).catch(e => {
    if (!sec.isConnected) return;
    const msg = String(e && e.message || e);
    if (/clave|plan|consultas/i.test(msg) || !Nube.activa()) {
      mostrarAviso(!Nube.activa() ? "Para la NTV y la NBLA hace falta tu script de Google" : msg, 4000);
      cambiarVersion("rv", true);
      return;
    }
    if (!navigator.onLine) { mostrarAviso("Sin internet: te muestro la RV 1909", 3000); cambiarVersion("rv", false); return; }
    carga.className = "cap-error";
    carga.textContent = "No se pudo cargar este capítulo.";
    const r = document.createElement("button");
    r.textContent = "Reintentar";
    r.addEventListener("click", () => sec.replaceWith(crearCapitulo(b, c)));
    carga.appendChild(r);
  });
  return sec;
}
function llenarVersos(p, b, c, lista) {
  lista.forEach(([v, t, hasta]) => {
    const s = document.createElement("span");
    s.className = "vs";
    s.id = `v-${b}-${c}-${v}`;
    s.dataset.b = b; s.dataset.c = c; s.dataset.v = v;
    if (hasta) s.dataset.hasta = hasta;
    construirVerso(s);
    p.appendChild(s);
  });
}
let destinoPendiente = null;
function irAlVerso(b, c, v) {
  const destino = document.getElementById(`v-${b}-${c}-${v}`) ||
    [...document.querySelectorAll(`.vs[data-b="${b}"][data-c="${c}"][data-hasta]`)].find(x => +x.dataset.v <= v && +x.dataset.hasta >= v);
  if (!destino) return false;
  destino.scrollIntoView({ block: "start" });
  destino.classList.add("destello");
  setTimeout(() => destino.classList.remove("destello"), 1600);
  return true;
}
function cambiarVersion(v, guardar) {
  version = v;
  if (guardar) try { localStorage.setItem("miDiario.biblia.version", v); } catch (e) {}
  $("btn-version").textContent = CORTO[v];
  document.querySelectorAll("[data-ver]").forEach(x => x.classList.toggle("activo", x.dataset.ver === v));
  document.body.classList.toggle("con-strong", strongOn && v === "rv");
  if (v !== "rv") $("panel-strong").hidden = true;
  // vuelve a abrir donde estabas
  const vis = versiculoVisible();
  const sec = vis ? vis[0] : null;
  if (sec) irA(sec.dataset.b, +sec.dataset.c, +sec.dataset.v);
  else if (primero) irA(primero[0], primero[1]);
}
if (!Nube.activa() && version !== "rv") version = "rv";
$("btn-version").textContent = CORTO[version];
$("btn-version").addEventListener("click", () => {
  document.querySelectorAll("[data-ver]").forEach(x => x.classList.toggle("activo", x.dataset.ver === version));
  $("velo").hidden = false; $("panel-version").hidden = false;
});
document.querySelectorAll("[data-ver]").forEach(x => x.addEventListener("click", () => {
  cerrarPaneles();
  if (x.dataset.ver !== version) cambiarVersion(x.dataset.ver, true);
}));

function irA(b, c, v) {
  if (!biblia[b] || !biblia[b][c]) return;
  if (observador) observador.disconnect();
  lector.innerHTML = "";
  centArriba = document.createElement("div"); centArriba.className = "centinela";
  centAbajo = document.createElement("div"); centAbajo.className = "centinela";
  lector.appendChild(centArriba);
  lector.appendChild(crearCapitulo(b, c));
  lector.appendChild(centAbajo);
  primero = [b, c]; ultimo = [b, c];

  // agrega el siguiente capítulo para que se pueda seguir leyendo de inmediato
  agregarAbajo();

  destinoPendiente = null;
  if (!(v && v > 1 && irAlVerso(b, c, v))) {
    window.scrollTo(0, 0);
    if (v && v > 1 && version !== "rv") destinoPendiente = [b, c, v];   // se va ahí cuando llegue el texto
  }
  actualizarReferencia(b, c);

  observador = new IntersectionObserver((entradas) => {
    entradas.forEach(e => {
      if (!e.isIntersecting) return;
      if (e.target === centAbajo) agregarAbajo();
      if (e.target === centArriba) agregarArriba();
    });
  }, { rootMargin: "600px 0px" });
  // espera un momento antes de cargar hacia arriba, para no mover el texto al llegar
  setTimeout(() => { observador.observe(centAbajo); observador.observe(centArriba); }, 400);
  if (estudioAbierto) { capEstudio = ""; setTimeout(seguirLectura, 60); }
}

function agregarAbajo() {
  const s = siguiente(ultimo[0], ultimo[1]);
  if (!s) {
    if (!lector.querySelector(".fin")) {
      const f = document.createElement("div");
      f.className = "fin"; f.textContent = "Fin de la Biblia";
      lector.appendChild(f);
    }
    return;
  }
  lector.insertBefore(crearCapitulo(s[0], s[1]), centAbajo);
  ultimo = s;
}

function agregarArriba() {
  const a = anterior(primero[0], primero[1]);
  if (!a) return;
  const alto = document.documentElement.scrollHeight;
  lector.insertBefore(crearCapitulo(a[0], a[1]), centArriba.nextSibling);
  window.scrollBy(0, document.documentElement.scrollHeight - alto);
  primero = a;
}

// ---------- Referencia actual en la barra superior ----------
let refActual = null;
function actualizarReferencia(b, c) {
  const clave = b + c;
  if (clave === refActual) return;
  refActual = clave;
  $("ref-texto").textContent = `${NOMBRE[b]} ${c}`;
  try { localStorage.setItem(CLAVE_POSICION, JSON.stringify({ b, c })); } catch (e) {}
}
let pendiente = false;
window.addEventListener("scroll", () => {
  if (pendiente || !biblia) return;
  pendiente = true;
  requestAnimationFrame(() => {
    pendiente = false;
    const limite = 90;
    let actual = null;
    for (const sec of lector.querySelectorAll(".capitulo")) {
      if (sec.getBoundingClientRect().top <= limite) actual = sec; else break;
    }
    actual = actual || lector.querySelector(".capitulo");
    if (actual) actualizarReferencia(actual.dataset.b, +actual.dataset.c);
    if (estudioAbierto) seguirLectura();
  });
}, { passive: true });

// ---------- Destacados y comentarios (guardados en este dispositivo) ----------
const CLAVE_MARCAS = "miDiario.biblia.marcas";
const CLAVE_CATEGORIAS = "miDiario.biblia.categorias";
// tres estudios: "e" (el primero; ahí quedaron los comentarios de estudio de antes), "e2" y "e3"
const EST_K = ["e", "e2", "e3"];
const EST_COLOR = ["#e38bab", "#4fbf98", "#6fa7e3"];
const CLAVE_ESTUDIOS = "miDiario.biblia.estudios";
var estudios = leerJSON(CLAVE_ESTUDIOS, { nombres: ["Estudio 1", "Estudio 2", "Estudio 3"], t: 0 });
function nombreEst(k) { const i = EST_K.indexOf(k); return (estudios.nombres && estudios.nombres[i]) || "Estudio " + (i + 1); }
const hayEstudio = (m) => !!(m && (m.e || m.e2 || m.e3));
const NOMBRES_INICIALES = ["Promesas", "Oración", "Enseñanza", "Me encanta", "Rhema"];
const ICONO_GLOBO = '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4V5z"/></svg>';
const ICONO_ESTUDIO = '<svg viewBox="0 0 24 24"><path d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5V19c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5z"/><path d="M12 6v13.5"/></svg>';

function leerJSON(clave, defecto) {
  try { return JSON.parse(localStorage.getItem(clave)) || defecto; } catch (e) { return defecto; }
}
// { "JHN.1.4": { c: 1, n: "comentario", t: fecha } }   — un borrado queda como { borrado: true, t }
let marcas = leerJSON(CLAVE_MARCAS, {});
let categorias = leerJSON(CLAVE_CATEGORIAS, NOMBRES_INICIALES.slice());
let categoriasT = +(localStorage.getItem(CLAVE_CATEGORIAS + ".t") || 0);
// el quinto color (menta) llegó después: se completa la lista con su nombre inicial
function completarCategorias() { while (categorias.length < NOMBRES_INICIALES.length) categorias.push(NOMBRES_INICIALES[categorias.length]); }
completarCategorias();
// el color menta ahora se llama «Rhema» (si todavía tenía su nombre de fábrica)
if (categorias[4] === "Menta") {
  categorias[4] = "Rhema";
  categoriasT = Date.now();
  try { localStorage.setItem(CLAVE_CATEGORIAS, JSON.stringify(categorias)); localStorage.setItem(CLAVE_CATEGORIAS + ".t", String(categoriasT)); } catch (e) {}
}
function guardarMarcas(sinSubir) {
  try { localStorage.setItem(CLAVE_MARCAS, JSON.stringify(marcas)); } catch (e) {}
  if (estudioAbierto) { capEstudio = ""; seguirLectura(); }
  if (!sinSubir) programarSync();
}
function guardarCategorias(sinSubir) {
  if (!sinSubir) categoriasT = Date.now();
  try {
    localStorage.setItem(CLAVE_CATEGORIAS, JSON.stringify(categorias));
    localStorage.setItem(CLAVE_CATEGORIAS + ".t", String(categoriasT));
  } catch (e) {}
  if (!sinSubir) programarSync();
}
const marcaViva = (m) => m && !m.borrado;
// El cuarto color se llamaba "Preguntas"; ahora es "Me encanta"
if (categorias[3] === "Preguntas") { categorias[3] = "Me encanta"; guardarCategorias(true); categoriasT = Date.now(); try { localStorage.setItem(CLAVE_CATEGORIAS + ".t", String(categoriasT)); } catch (e) {} }
const claveVerso = (b, c, v) => `${b}.${c}.${v}`;

function construirVerso(s) {
  const { b, c, v } = s.dataset;
  const t = textoVerso(b, c, v);
  const m = marcas[claveVerso(b, c, v)];
  s.className = "vs" + (m && m.c != null ? " m" + m.c : "") + (s.classList.contains("elegido") ? " elegido" : "");
  s.textContent = "";
  if (+v !== 1) {   // el versículo 1 va junto al número grande del capítulo
    const sup = document.createElement("sup");
    sup.textContent = v + (s.dataset.hasta ? "-" + s.dataset.hasta : "");
    s.appendChild(sup);
  }
  const sp = version === "rv" && strongOn && strongs && strongs[b] && strongs[b][c] && strongs[b][c][v];
  if (sp) {   // cada palabra con número Strong se puede tocar
    let pos = 0;
    sp.split(";").forEach(x => {
      const [i, f, num] = x.split(",");
      if (+i < pos) return;
      if (+i > pos) s.appendChild(document.createTextNode(t.slice(pos, +i)));
      const w = document.createElement("span");
      w.className = "st";
      w.dataset.s = num;
      w.textContent = t.slice(+i, +f);
      s.appendChild(w);
      pos = +f;
    });
    s.appendChild(document.createTextNode(t.slice(pos) + " "));
  } else s.appendChild(document.createTextNode(t + " "));
  // comentario personal (globito) y de estudio (librito); cada uno se abre por separado
  const abiertoE = s.querySelector(".globo.estudio.abierto") !== null;
  const abiertoN = s.querySelector(".globo:not(.estudio).abierto") !== null;
  const tipos = [["n", ICONO_GLOBO, "Ver comentario", abiertoN], ["e", ICONO_ESTUDIO, "Ver comentarios de estudio", abiertoE]].filter(x => m && (x[0] === "n" ? m.n : hayEstudio(m)));
  tipos.forEach(([k, icono, etq, ab]) => {   // primero los íconos, juntos
    const g = document.createElement("button");
    g.className = "globo" + (k === "e" ? " estudio" : "") + (ab ? " abierto" : "");
    g.setAttribute("aria-label", etq);
    g.innerHTML = icono;
    s.appendChild(g);
  });
  tipos.forEach(([k, , , ab]) => {   // y después los comentarios
    const com = document.createElement("span");
    com.className = "comentario" + (k === "e" ? " estudio" : "");
    if (k === "n") textoConCitas(com, m.n, b, c);
    else EST_K.forEach((x, i) => {   // un solo librito con los estudios que tenga, cada uno con su nombre
      if (!m[x]) return;
      const bl = document.createElement("span");
      bl.className = "est-bloque";
      bl.dataset.k = x;
      const et = document.createElement("span");
      et.className = "est-et";
      et.innerHTML = `<i class="est-punto" style="background:${EST_COLOR[i]}"></i>`;
      et.appendChild(document.createTextNode(nombreEst(x)));
      const tx = document.createElement("span");
      tx.className = "est-txt";
      textoConCitas(tx, m[x], b, c);
      bl.append(et, tx);
      com.appendChild(bl);
    });
    com.hidden = !ab;
    s.appendChild(com);
  });
}
function refrescarVerso(b, c, v) {
  const s = document.getElementById(`v-${b}-${c}-${v}`);
  if (s) construirVerso(s);
}

// Tocar un versículo abre la hoja; tocar el globito abre/cierra el comentario
lector.addEventListener("click", (e) => {
  const globo = e.target.closest(".globo");
  if (globo) {
    e.stopPropagation();
    const com = globo.parentElement.querySelector(globo.classList.contains("estudio") ? ".comentario.estudio" : ".comentario:not(.estudio)");
    com.hidden = !com.hidden;
    globo.classList.toggle("abierto", !com.hidden);
    return;
  }
  const cita = e.target.closest(".cita-v");
  if (cita) { e.stopPropagation(); saltarCita(cita); return; }
  const comTocado = e.target.closest(".comentario");
  if (comTocado) {   // tocar un comentario abre la hoja para editarlo
    const vs = comTocado.closest(".vs");
    if (vs) editarComentario(vs.dataset.b, +vs.dataset.c, +vs.dataset.v, +vs.dataset.v, 0, comTocado.classList.contains("estudio") ? ((e.target.closest(".est-bloque") || {}).dataset || {}).k || "e" : "n");
    return;
  }
  if (window.getSelection && String(window.getSelection()).length) return;
  const w = strongOn && version === "rv" && e.target.closest(".st");
  if (w) { abrirStrong(w); return; }
  const cn = e.target.closest(".cap-num");   // el número grande elige el versículo 1
  if (cn) { const v1 = cn.parentElement.querySelector(".vs"); if (v1) tocarVerso(v1); return; }
  const s = e.target.closest(".vs");
  if (!s) return;
  tocarVerso(s);
});

// ---------- Selección de uno o varios versículos consecutivos ----------
// sel = { b, c, ancla, desde, hasta }  (siempre dentro de un mismo capítulo)
let sel = null;
function versosSel() {
  const r = [];
  if (!sel) return r;
  for (let v = sel.desde; v <= sel.hasta; v++) if (document.getElementById(`v-${sel.b}-${sel.c}-${v}`)) r.push(v);
  return r;
}
function marcarElegidos(activo) {
  versosSel().forEach(v => {
    const el = document.getElementById(`v-${sel.b}-${sel.c}-${v}`);
    if (el) el.classList.toggle("elegido", activo);
  });
}
function tocarVerso(s) {
  $("panel-strong").hidden = true;
  document.querySelectorAll(".st.tocada").forEach(x => x.classList.remove("tocada"));
  const b = s.dataset.b, c = +s.dataset.c, v = +s.dataset.v;
  if (sel && !$("panel-marca").hidden && sel.b === b && sel.c === c) {
    if (sel.desde === sel.hasta && v === sel.ancla) { cerrarPaneles(); return; }   // tocar de nuevo el mismo: cerrar
    guardarNotaPendiente();
    marcarElegidos(false);
    sel.desde = Math.min(sel.ancla, v);
    sel.hasta = Math.max(sel.ancla, v);
  } else {
    if (sel) { guardarNotaPendiente(); marcarElegidos(false); }
    sel = { b, c, ancla: v, desde: v, hasta: v };
    // si el versículo es parte de un tramo destacado que tiene comentario (se guarda en su último versículo),
    // se elige el tramo completo para poder ver y editar ese comentario
    const m0 = marcas[claveVerso(b, c, v)];
    if (m0 && m0.c != null && !m0.n && !hayEstudio(m0)) {
      let ini = v, fin = v;
      const mismo = (x) => { const m = marcas[claveVerso(b, c, x)]; return m && !m.borrado && m.c === m0.c; };
      while (mismo(ini - 1)) ini--;
      while (mismo(fin + 1)) fin++;
      const mf = marcas[claveVerso(b, c, fin)];
      if (fin > v && mf && (mf.n || hayEstudio(mf))) sel = { b, c, ancla: ini, desde: ini, hasta: fin };
    }
  }
  marcarElegidos(true);
  pintarHojaMarca();
  if ($("panel-marca").hidden) {
    $("panel-marca").hidden = false;
    // si el versículo queda tapado por la hoja, sube el texto
    const tope = $("panel-marca").getBoundingClientRect().top;
    const abajo = s.getBoundingClientRect().bottom;
    if (abajo > tope - 12) window.scrollBy({ top: abajo - tope + 40, behavior: "smooth" });
  }
}
function refSel() {
  return `${NOMBRE[sel.b]} ${sel.c}:${sel.desde}` + (sel.hasta > sel.desde ? `-${sel.hasta}` : "");
}
// el comentario de un tramo se guarda en su último versículo
const claveNota = () => claveVerso(sel.b, sel.c, versosSel().slice(-1)[0]);

function pintarHojaMarca() {
  const vs = versosSel();
  $("marca-ref").textContent = refSel();
  $("marca-pista").textContent = vs.length > 1
    ? `${vs.length} versículos seleccionados`
    : "Toca otro versículo para seleccionar varios";
  const colores = vs.map(v => { const m = marcas[claveVerso(sel.b, sel.c, v)]; return m && m.c != null ? m.c : null; });
  pintarColores(colores.every(x => x === colores[0]) ? colores[0] : null);
  const m = marcas[claveNota()] || {};
  borrador = { n: m.n || "", e: m.e || "", e2: m.e2 || "", e3: m.e3 || "" };
  tipoNota = m.n || !hayEstudio(m) ? "n" : EST_K.find(k => m[k]);
  $("marca-com").hidden = !(m.n || hayEstudio(m));
  pintarTipoNota();
  $("marca-comentar").textContent = m.n || hayEstudio(m) ? "Editar" : "Comentar";
}
// Comentario personal (sale en Mis destacados) o de uno de tus tres estudios (solo se ve en el versículo)
let borrador = { n: "", e: "", e2: "", e3: "" }, tipoNota = "n";
function pintarTipoNota() {
  const cont = $("marca-tipo");
  cont.innerHTML = "";
  ["n"].concat(EST_K).forEach(k => {
    const b = document.createElement("button");
    b.dataset.k = k;
    b.className = "chip-com" + (k === tipoNota ? " activo" : "") + (borrador[k] ? " hay" : "");
    if (k !== "n") { const d = document.createElement("i"); d.className = "est-punto"; d.style.background = EST_COLOR[EST_K.indexOf(k)]; b.appendChild(d); }
    b.appendChild(document.createTextNode(k === "n" ? "Personal" : nombreEst(k)));
    b.addEventListener("click", () => { tipoNota = k; pintarTipoNota(); $("marca-nota").focus(); });
    cont.appendChild(b);
  });
  $("marca-nota").value = borrador[tipoNota] || "";
  document.querySelector(".fmt-barra").hidden = tipoNota === "n";   // negrita y cursiva: en los estudios
  $("marca-nota").placeholder = tipoNota === "n" ? "Lo que este versículo te dice a ti" : `${nombreEst(tipoNota)}: contexto, palabras, referencias… (no sale en Mis destacados)`;
  actualizarCuenta();
}

function pintarColores(activo) {
  const cont = $("marca-colores");
  cont.innerHTML = "";
  categorias.forEach((nombre, i) => {
    const btn = document.createElement("button");
    btn.className = "color" + (activo === i ? " activo" : "");
    btn.innerHTML = `<i style="background:var(--m${i})"></i><span></span>`;
    btn.querySelector("span").textContent = nombre;
    btn.addEventListener("click", () => cambiarColor(i));
    cont.appendChild(btn);
  });
  const q = document.createElement("button");
  q.className = "color quitar";
  q.innerHTML = '<i><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></i><span>Quitar</span>';
  q.addEventListener("click", () => cambiarColor(null));
  cont.appendChild(q);
}

function actualizarMarca(k, cambios) {
  const m = Object.assign({}, marcas[k], cambios, { t: Date.now() });
  if (m.c == null && !m.n && !hayEstudio(m)) marcas[k] = { borrado: true, t: m.t };   // se recuerda el borrado para los demás dispositivos
  else { delete m.borrado; marcas[k] = m; }
  const [b, c, v] = k.split(".");
  refrescarVerso(b, c, v);
}
function cambiarColor(i) {
  if (!sel) return;
  const vs = versosSel();
  // si todo el tramo ya tiene ese color, tocarlo lo quita
  const todos = i != null && vs.every(v => { const m = marcas[claveVerso(sel.b, sel.c, v)]; return m && m.c === i; });
  const nuevo = todos ? null : i;
  vs.forEach(v => actualizarMarca(claveVerso(sel.b, sel.c, v), { c: nuevo }));
  guardarMarcas();
  pintarColores(nuevo);
}
// personal: hasta 500 caracteres; de estudio: hasta 20.000 (la hoja de Google aguanta 50.000 por celda)
const LIMITE_NOTA = { n: 500, e: 20000, e2: 20000, e3: 20000 };
function actualizarCuenta() {
  const t = $("marca-nota"), max = LIMITE_NOTA[tipoNota];
  t.maxLength = max;
  $("marca-cuenta").textContent = tipoNota !== "n" && t.value.length < 450 ? "" : `${t.value.length.toLocaleString("es-CL")}/${max.toLocaleString("es-CL")}`;
  // el cuadro crece con el texto (hasta media pantalla) para que los largos se puedan revisar
  t.style.height = "";
  t.style.height = Math.min(t.scrollHeight + 2, Math.round(innerHeight * 0.45)) + "px";
}
// Botones N y C: envuelven lo seleccionado con ** o * (si ya lo estaba, lo quitan)
function darFormato(marca) {
  const t = $("marca-nota");
  const ini = t.selectionStart, fin = t.selectionEnd, v = t.value, n = marca.length;
  let sel = v.slice(ini, fin);
  sel = sel.trimEnd();   // el doble toque suele tomar el espacio de después
  const antes = v.slice(Math.max(0, ini - n), ini), despues = v.slice(ini + sel.length, ini + sel.length + n);
  if (sel && antes === marca && despues === marca) {   // quitar
    t.value = v.slice(0, ini - n) + sel + v.slice(ini + sel.length + n);
    t.setSelectionRange(ini - n, ini - n + sel.length);
  } else if (sel.startsWith(marca) && sel.endsWith(marca) && sel.length > 2 * n) {
    const dentro = sel.slice(n, -n);
    t.value = v.slice(0, ini) + dentro + v.slice(ini + sel.length);
    t.setSelectionRange(ini, ini + dentro.length);
  } else {
    t.value = v.slice(0, ini) + marca + sel + marca + v.slice(ini + sel.length);
    if (sel) t.setSelectionRange(ini + n, ini + n + sel.length);
    else t.setSelectionRange(ini + n, ini + n);
  }
  t.focus();
  t.dispatchEvent(new Event("input"));
}
$("fmt-n").addEventListener("mousedown", (e) => e.preventDefault());   // que no se pierda la selección
$("fmt-c").addEventListener("mousedown", (e) => e.preventDefault());
$("fmt-n").addEventListener("click", () => darFormato("**"));
$("fmt-c").addEventListener("click", () => darFormato("*"));
$("marca-nota").addEventListener("input", () => {
  const habia = !!borrador[tipoNota];
  borrador[tipoNota] = $("marca-nota").value;
  actualizarCuenta();
  if (habia !== !!borrador[tipoNota]) pintarTipoNota();
});
$("marca-comentar").addEventListener("click", () => {
  $("marca-com").hidden = false;
  $("marca-nota").focus();
});
// 🧩 Memorizar: cada versículo elegido pasa a tus juegos por separado (hasta 10)
$("marca-memorizar").addEventListener("click", () => {
  if (!sel || typeof Juegos === "undefined") return;
  const hasta = Math.min(sel.hasta, sel.desde + 9);
  let n = 0;
  for (let v = sel.desde; v <= hasta; v++) {
    const pid = `${sel.b}.${sel.c}.${v}`;
    if (!Juegos.tieneVersiculo(pid)) { Juegos.agregarVersiculo(pid, NOMBRE[sel.b] + " " + sel.c + ":" + v, "biblia"); n++; }
  }
  const ref = NOMBRE[sel.b] + " " + sel.c + ":" + sel.desde + (hasta > sel.desde ? "-" + hasta : "");
  if (!n) { mostrarAviso(hasta > sel.desde ? "Esos versículos ya están en tus juegos 🧩" : "Ese versículo ya está en tus juegos 🧩", 2200); return; }
  mostrarAviso(hasta > sel.desde ? `Agregados a tus juegos, cada uno por separado: ${ref}${sel.hasta > hasta ? " (máximo 10)" : ""} 🧩` : `Agregado a tus juegos: ${ref} 🧩`, 2800);
});
$("marca-copiar").addEventListener("click", async () => {
  if (!sel) return;
  const vs = versosSel();
  const cuerpo = vs.length > 1
    ? vs.map(v => `${v} ${textoVerso(sel.b, sel.c, v)}`).join(" ")
    : textoVerso(sel.b, sel.c, vs[0]);
  const texto = `“${cuerpo}” ${refSel()} (${VERSIONES[version]})`;
  try { await navigator.clipboard.writeText(texto); mostrarAviso(vs.length > 1 ? "Versículos copiados" : "Versículo copiado"); }
  catch (e) { mostrarAviso("No se pudo copiar"); }
});
function guardarNotaPendiente() {
  if (!sel) return;
  const k = claveNota(), m = marcas[k] || {};
  const nuevo = {};
  let cambio = false;
  ["n"].concat(EST_K).forEach(x => {
    const t = (borrador[x] || "").trim();
    nuevo[x] = t || undefined;
    if (t !== (m[x] || "")) cambio = true;
  });
  if (cambio) { actualizarMarca(k, nuevo); guardarMarcas(); }
}
function cerrarHojaMarca() {
  if (!sel) return;
  guardarNotaPendiente();
  marcarElegidos(false);
  sel = null;
}
$("marca-listo").addEventListener("click", cerrarPaneles);

let temporizadorAviso;
function mostrarAviso(texto, ms) {
  const t = $("toast");
  t.textContent = texto;
  t.classList.add("show");
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(() => t.classList.remove("show"), ms || 1600);
}

// ---------- Respaldo en Google (si el script está configurado) ----------
let sincronizando = false, repetir = false, tSync = null, avisoMostrado = false;
function programarSync() {
  if (!Nube.activa()) return;
  clearTimeout(tSync);
  tSync = setTimeout(sincronizar, 1500);
}
async function sincronizar() {
  if (!Nube.activa() || !biblia) return;
  if (sincronizando) { repetir = true; return; }
  sincronizando = true;
  try {
    const r = await Nube.llamar("marcas.sincronizar", { marcas, categorias: { nombres: categorias, t: categoriasT }, estudios });
    const antes = marcas;
    const nuevo = r.marcas || {};
    // si cambiaste algo mientras se sincronizaba, tu cambio local se mantiene
    Object.keys(antes).forEach(k => { if (!nuevo[k] || (antes[k].t || 0) > (nuevo[k].t || 0)) nuevo[k] = antes[k]; });
    const cambiados = new Set([...Object.keys(antes), ...Object.keys(nuevo)]
      .filter(k => JSON.stringify(antes[k]) !== JSON.stringify(nuevo[k])));
    marcas = nuevo;
    guardarMarcas(true);
    if (r.categorias && (r.categorias.t || 0) > categoriasT) {
      categorias = r.categorias.nombres.slice();
      completarCategorias();
      categoriasT = r.categorias.t;
      guardarCategorias(true);
    }
    if (r.estudios && (r.estudios.t || 0) > (estudios.t || 0)) {
      estudios = { nombres: r.estudios.nombres.slice(0, 3), t: r.estudios.t };
      guardarEstudios();
    }
    cambiados.forEach(k => { const [b, c, v] = k.split("."); refrescarVerso(b, c, v); });
    if (!$("panel-marcas").hidden) { pintarFiltros(); pintarListaMarcas(); }
    avisoMostrado = false;
  } catch (e) {
    if (!avisoMostrado) {
      mostrarAviso(e.sinConexion ? "Sin conexión: se respaldará después" : "No se pudo respaldar: " + e.message);
      avisoMostrado = true;
    }
  } finally {
    sincronizando = false;
    if (repetir) { repetir = false; programarSync(); }
  }
}
window.addEventListener("online", programarSync);
document.addEventListener("visibilitychange", () => { if (!document.hidden) programarSync(); });

// ---------- Mis destacados ----------
let filtro = "todos";
function pintarFiltros() {
  const cont = $("marcas-filtros");
  cont.innerHTML = "";
  const opciones = [["todos", "Todos", null]].concat(categorias.map((n, i) => [i, n, `var(--m${i})`]), [["notas", "Con comentario", null]]);
  opciones.forEach(([valor, texto, color]) => {
    const b = document.createElement("button");
    b.className = "filtro" + (filtro === valor ? " activo" : "");
    b.innerHTML = (color ? `<span class="punto" style="background:${color}"></span>` : "") + "<span></span>";
    b.lastChild.textContent = texto;
    b.addEventListener("click", () => { filtro = valor; pintarFiltros(); pintarListaMarcas(); });
    cont.appendChild(b);
  });
}
let vistaMarcas = "versos";
function cambiarVistaMarcas(v) {
  vistaMarcas = v;
  $("seg-versos").classList.toggle("activo", v === "versos");
  $("seg-estudios").classList.toggle("activo", v === "estudios");
  $("marcas-filtros").hidden = v !== "versos";
  $("btn-editar-nombres").style.visibility = v === "versos" ? "visible" : "hidden";
  if (v !== "versos") $("marcas-nombres").hidden = true;
  pintarListaMarcas();
}
$("seg-versos").addEventListener("click", () => cambiarVistaMarcas("versos"));
$("seg-estudios").addEventListener("click", () => cambiarVistaMarcas("estudios"));

// Frases destacadas de los estudios: agrupadas por estudio, con el día anotado
function pintarFrases() {
  const lista = $("marcas-lista");
  lista.innerHTML = "";
  const frases = Frases.lista();
  if (!frases.length) {
    lista.innerHTML = '<p class="vacio">Todavía no tienes frases destacadas. En un plan de estudio, abre la pestaña Estudio y toca una frase para destacarla.</p>';
    return;
  }
  const porPlan = {};
  frases.forEach(f => (porPlan[f.p] = porPlan[f.p] || { nombre: f.pn, frases: [] }).frases.push(f));
  const orden = (k) => k.split("|").slice(2).map(Number);
  const frag = document.createDocumentFragment();
  Object.values(porPlan).sort((a, b) => String(a.nombre).localeCompare(String(b.nombre))).forEach(g => {
    const h = document.createElement("p");
    h.className = "estudio-grupo";
    h.innerHTML = '<span class="punto"></span><span></span><small></small>';
    h.children[1].textContent = g.nombre || "Estudio";
    h.children[2].textContent = `${g.frases.length} frase${g.frases.length > 1 ? "s" : ""}`;
    frag.appendChild(h);
    g.frases.sort((a, b) => (a.dn - b.dn) || (orden(a.k)[0] - orden(b.k)[0]) || (orden(a.k)[1] - orden(b.k)[1])).forEach(f => {
      const it = document.createElement("button");
      it.className = "item-marca item-frase";
      it.innerHTML = '<div class="dia-nota"></div><div class="txt"></div>';
      it.querySelector(".dia-nota").textContent = `Día ${f.dn} · ${f.dt}`;
      it.querySelector(".txt").textContent = f.x;
      if (f.n) {
        const com = document.createElement("div");
        com.className = "com";
        com.innerHTML = ICONO_GLOBO + "<span></span>";
        com.lastChild.textContent = f.n;
        it.appendChild(com);
      }
      it.addEventListener("click", () => {
        location.href = "planes.html#" + new URLSearchParams({ p: f.p, d: f.d, t: "est", f: f.k });
      });
      frag.appendChild(it);
    });
  });
  lista.appendChild(frag);
}
Frases.alCambiar(() => { if (!$("panel-marcas").hidden && vistaMarcas === "estudios") pintarFrases(); });

function pintarListaMarcas() {
  if (vistaMarcas === "estudios") return pintarFrases();
  const lista = $("marcas-lista");
  lista.innerHTML = "";
  const pos = (k) => { const [b, c, v] = k.split("."); return orden.indexOf(b) * 1e6 + (+c) * 1e3 + (+v); };
  const claves = Object.keys(marcas)
    .filter(k => marcaViva(marcas[k]) && (marcas[k].c != null || marcas[k].n))   // los de estudio se leen en el versículo
    .filter(k => { const [b, c, v] = k.split("."); return biblia[b] && biblia[b][c] && biblia[b][c][v]; })
    .filter(k => filtro === "todos" || (filtro === "notas" ? marcas[k].n : marcas[k].c === filtro))
    .sort((a, b) => pos(a) - pos(b));
  if (!claves.length) {
    lista.innerHTML = '<p class="vacio"></p>';
    lista.firstChild.textContent = Object.values(marcas).some(marcaViva)
      ? "No hay versículos en este filtro."
      : "Todavía no tienes destacados. Toca un versículo mientras lees para destacarlo o comentarlo.";
    return;
  }
  // Junta versículos seguidos del mismo color en un solo tramo (ej.: Juan 3:16-18).
  // Un comentario cierra el tramo, porque se guarda en su último versículo.
  const tramos = [];
  claves.forEach(k => {
    const [b, c, v] = k.split(".");
    const m = marcas[k];
    const ult = tramos[tramos.length - 1];
    if (ult && ult.b === b && ult.c === c && +v === ult.hasta + 1 && m.c != null && m.c === ult.color && !ult.nota) {
      ult.hasta = +v;
      if (m.n) ult.nota = m.n;
    } else {
      tramos.push({ b, c, desde: +v, hasta: +v, color: m.c, nota: m.n });
    }
  });

  const frag = document.createDocumentFragment();
  tramos.forEach(({ b, c, desde, hasta, color, nota }) => {
    const it = document.createElement("button");
    it.className = "item-marca";
    it.innerHTML = '<div class="cab"><span class="punto"></span><span class="ref"></span><span class="cat"></span></div><div class="txt"></div>';
    const punto = it.querySelector(".punto");
    if (color != null) punto.style.background = `var(--m${color})`; else punto.remove();
    it.querySelector(".ref").textContent = `${NOMBRE[b]} ${c}:${desde}` + (hasta > desde ? `-${hasta}` : "");
    it.querySelector(".cat").textContent = color != null ? "· " + categorias[color] : "";
    const txt = it.querySelector(".txt");
    for (let v = desde; v <= hasta; v++) {
      if (hasta > desde) { const sup = document.createElement("sup"); sup.textContent = v + " "; txt.appendChild(sup); }
      txt.appendChild(document.createTextNode((biblia[b][c][v] || "") + " "));
    }
    if (nota) {
      const com = document.createElement("div");
      com.className = "com";
      com.innerHTML = ICONO_GLOBO + "<span></span>";
      com.lastChild.textContent = nota;
      com.classList.add("editar");
      com.title = "Editar comentario";
      it.appendChild(com);
    }
    it.addEventListener("click", (ev) => {
      const editar = !!ev.target.closest(".com.editar");
      cerrarPaneles();
      irA(b, +c, desde);
      if (editar) editarComentario(b, +c, desde, hasta);
    });
    frag.appendChild(it);
  });
  lista.appendChild(frag);
}
// Abre la hoja del versículo con el comentario listo para editar (desde Mis destacados)
function editarComentario(b, c, desde, hasta, intentos, tipo) {
  const el = document.getElementById(`v-${b}-${c}-${hasta}`);
  if (!el) { if ((intentos || 0) < 20) setTimeout(() => editarComentario(b, c, desde, hasta, (intentos || 0) + 1, tipo), 150); return; }
  if (sel) { guardarNotaPendiente(); marcarElegidos(false); }
  sel = { b, c, ancla: desde, desde, hasta };
  marcarElegidos(true);
  pintarHojaMarca();
  tipoNota = tipo || "n"; pintarTipoNota();
  $("panel-marca").hidden = false;
  $("velo").hidden = true;
  $("marca-com").hidden = false;
  setTimeout(() => { el.scrollIntoView({ block: "center" }); $("marca-nota").focus(); }, 60);
}
function pintarEditorNombres() {
  const cont = $("marcas-nombres");
  cont.innerHTML = "";
  categorias.forEach((n, i) => {
    const l = document.createElement("label");
    l.innerHTML = `<span class="punto" style="background:var(--m${i});width:18px;height:18px"></span><input maxlength="20">`;
    const inp = l.querySelector("input");
    inp.value = n;
    inp.setAttribute("aria-label", `Nombre del color ${i + 1}`);
    inp.addEventListener("input", () => {
      categorias[i] = inp.value.trim() || NOMBRES_INICIALES[i];
      guardarCategorias(); pintarFiltros(); pintarListaMarcas();
    });
    cont.appendChild(l);
  });
}
$("btn-editar-nombres").addEventListener("click", () => {
  const ed = $("marcas-nombres");
  ed.hidden = !ed.hidden;
  if (!ed.hidden) pintarEditorNombres();
});
$("btn-marcas").addEventListener("click", () => {
  if (!biblia) return;
  $("marcas-nombres").hidden = true;
  abrirPanel("panel-marcas");
  Frases.sincronizar(mostrarAviso);
  pintarFiltros();
  pintarListaMarcas();
});

// ---------- Paneles ----------
function abrirPanel(id) { $(id).hidden = false; document.body.style.overflow = "hidden"; }
function cerrarPaneles() {
  cerrarHojaMarca();
  ["panel-selector", "panel-buscar", "panel-ajustes", "panel-version", "panel-marcas", "panel-marca", "panel-compartir", "panel-strong", "panel-estudios", "velo"].forEach(id => $(id).hidden = true);
  document.body.style.overflow = "";
}
document.querySelectorAll("[data-cerrar]").forEach(b => b.addEventListener("click", cerrarPaneles));
$("velo").addEventListener("click", cerrarPaneles);
document.addEventListener("keydown", e => { if (e.key === "Escape") cerrarPaneles(); });

// ---------- Selector libro → capítulo → versículo ----------
let selPaso = "libros", selLibro = null, selCap = null;

function botonera(clase, items, alElegir, actual) {
  const div = document.createElement("div");
  div.className = clase;
  items.forEach(([valor, texto]) => {
    const b = document.createElement("button");
    b.textContent = texto;
    if (valor === actual) b.classList.add("actual");
    b.addEventListener("click", () => alElegir(valor));
    div.appendChild(b);
  });
  return div;
}

function pintarSelector() {
  const cuerpo = $("sel-cuerpo");
  cuerpo.innerHTML = "";
  let pos = null;
  try { pos = JSON.parse(localStorage.getItem(CLAVE_POSICION)); } catch (e) {}
  const libroActual = pos ? pos.b : null, capActual = pos ? pos.c : null;
  $("sel-atras").style.visibility = selPaso === "libros" ? "hidden" : "visible";

  if (selPaso === "libros") {
    $("sel-titulo").textContent = "Libros";
    const iNT = orden.indexOf(PRIMER_NT);
    const grupos = [["Antiguo Testamento", orden.slice(0, iNT)], ["Nuevo Testamento", orden.slice(iNT)]];
    grupos.forEach(([nombre, ids]) => {
      if (!ids.length) return;
      const h = document.createElement("p"); h.className = "grupo"; h.textContent = nombre;
      cuerpo.appendChild(h);
      cuerpo.appendChild(botonera("libros", ids.map(id => [id, NOMBRE[id]]), (id) => {
        selLibro = id;
        if (numCaps(id) === 1) { selCap = 1; selPaso = "versiculos"; } else selPaso = "capitulos";
        pintarSelector();
      }, libroActual));
    });
    const marcado = cuerpo.querySelector(".actual");
    if (marcado) marcado.scrollIntoView({ block: "center" });
  } else if (selPaso === "capitulos") {
    $("sel-titulo").textContent = NOMBRE[selLibro];
    const caps = [];
    for (let c = 1; c <= numCaps(selLibro); c++) if (biblia[selLibro][c]) caps.push([c, c]);
    cuerpo.appendChild(botonera("numeros", caps, (c) => { selCap = c; selPaso = "versiculos"; pintarSelector(); },
      selLibro === libroActual ? capActual : null));
  } else {
    $("sel-titulo").textContent = `${NOMBRE[selLibro]} ${selCap}`;
    const vs = [];
    (biblia[selLibro][selCap] || []).forEach((t, v) => { if (t) vs.push([v, v]); });
    cuerpo.appendChild(botonera("numeros", vs, (v) => { cerrarPaneles(); irA(selLibro, selCap, v); }));
  }
  cuerpo.scrollTop = 0;
}
$("sel-atras").addEventListener("click", () => {
  if (selPaso === "versiculos") selPaso = numCaps(selLibro) === 1 ? "libros" : "capitulos";
  else selPaso = "libros";
  pintarSelector();
});
$("btn-ref").addEventListener("click", () => {
  if (!biblia) return;
  selPaso = "libros";
  abrirPanel("panel-selector");
  pintarSelector();
});

// ---------- Buscador (frases de 3 palabras o más) ----------
let indice = null;
function construirIndice() {
  indice = [];
  orden.forEach(b => biblia[b].forEach((vs, c) => {
    if (vs) vs.forEach((t, v) => { if (t) indice.push([b, c, v, t]); });
  }));
}
const VARIANTES = { a:"aáàäâ", e:"eéèëê", i:"iíìïî", o:"oóòöô", u:"uúùüû", n:"nñ", c:"cç" };
function quitarTildes(s) { return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
function regexDeFrase(palabras) {
  const partes = palabras.map(p => [...quitarTildes(p)].map(ch => {
    const v = VARIANTES[ch];
    if (v) return "[" + v + v.toUpperCase() + "]";
    return ch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }).join(""));
  return new RegExp("(?<![\\p{L}\\p{N}])" + partes.join("[^\\p{L}\\p{N}]+") + "(?![\\p{L}\\p{N}])", "giu");
}
function escaparHTML(s) { return s.replace(/[&<>"]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c])); }

function buscar() {
  const texto = $("buscar-input").value.trim();
  const palabras = texto.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const res = $("buscar-resultados");
  res.innerHTML = "";
  if (palabras.length < MIN_PALABRAS) {
    const faltan = MIN_PALABRAS - palabras.length;
    $("buscar-info").textContent = texto
      ? `Escribe ${faltan} palabra${faltan > 1 ? "s" : ""} más para buscar.`
      : "Busca una frase de 3 palabras o más, por ejemplo: «la luz de».";
    return;
  }
  if (!indice) construirIndice();
  const re = regexDeFrase(palabras);
  const hallados = [];
  for (const fila of indice) {
    re.lastIndex = 0;
    if (re.test(fila[3])) hallados.push(fila);
  }
  $("buscar-info").textContent = hallados.length
    ? `${hallados.length} resultado${hallados.length > 1 ? "s" : ""}` + (hallados.length > MAX_RESULTADOS ? ` · se muestran los primeros ${MAX_RESULTADOS}` : "")
    : "No hay versículos con esa frase.";
  const frag = document.createDocumentFragment();
  hallados.slice(0, MAX_RESULTADOS).forEach(([b, c, v, t]) => {
    const btn = document.createElement("button");
    btn.className = "resultado";
    re.lastIndex = 0;
    const marcado = escaparHTML(t).replace(re, m => `<mark>${m}</mark>`);
    btn.innerHTML = `<b>${NOMBRE[b]} ${c}:${v}</b><span>${marcado}</span>`;
    btn.addEventListener("click", () => { cerrarPaneles(); irA(b, c, v); });
    frag.appendChild(btn);
  });
  res.appendChild(frag);
}
let temporizador;
$("buscar-input").addEventListener("input", () => { clearTimeout(temporizador); temporizador = setTimeout(buscar, 350); });
$("buscar-input").addEventListener("keydown", e => { if (e.key === "Enter") { clearTimeout(temporizador); buscar(); e.target.blur(); } });
$("btn-buscar").addEventListener("click", () => {
  if (!biblia) return;
  abrirPanel("panel-buscar");
  $("buscar-input").focus();
});

// ---------- Ajustes: tamaño de letra y modo ----------
function leerAjustes() {
  try { return Object.assign({ tam: 18, modo: "claro" }, JSON.parse(localStorage.getItem(CLAVE_AJUSTES))); }
  catch (e) { return { tam: 18, modo: "claro" }; }
}
function aplicarAjustes(a) {
  try { localStorage.setItem(CLAVE_AJUSTES, JSON.stringify(a)); } catch (e) {}
  MiTema.aplicar();   // claro, oscuro o según el sistema (tema.js)
  $("tam").value = a.tam;
  document.querySelectorAll(".modo").forEach(b => b.classList.toggle("activo", b.dataset.modo === a.modo));
}
let ajustes = leerAjustes();
aplicarAjustes(ajustes);
// Al cambiar el tamaño, mantiene a la vista el versículo que estabas leyendo
// ---------- Pantalla dividida: comentarios de estudio del capítulo que lees ----------
const CLAVE_ESTUDIO = "miDiario.biblia.panelEstudio";
var estudioAbierto = false, capEstudio = "", versoEstudio = "";
const estudioAj = leerJSON(CLAVE_ESTUDIO, { alto: 0, personales: false, ver: "e" });
function altoEstudio() { return estudioAj.alto || Math.round(innerHeight * 0.4); }
function ponerEstudio(si) {
  estudioAbierto = si;
  $("panel-estudio").hidden = !si;
  document.body.classList.toggle("con-estudio", si);
  document.documentElement.style.setProperty("--pe-alto", altoEstudio() + "px");
  $("btn-estudio").setAttribute("aria-pressed", String(si));
  try { localStorage.setItem(CLAVE_ESTUDIO, JSON.stringify(Object.assign(estudioAj, { abierto: si }))); } catch (e) {}
  capEstudio = ""; versoEstudio = "";
  if (si) seguirLectura();
}
// el versículo que estás leyendo: el primero que se ve bajo la barra
function versoLeyendo() {
  for (const v of lector.querySelectorAll(".vs")) { if (v.getBoundingClientRect().bottom > 95) return v; }
  return null;
}
function pintarEstudio(b, c) {
  const pers = estudioAj.personales;
  const ver = verEstudios();
  const pre = b + "." + c + ".";
  const ajenos = (seguidos || []).filter(f => f.on !== false && f.com);
  const set = new Set(Object.keys(marcas).filter(k => k.startsWith(pre) && marcaViva(marcas[k]) && (ver.some(x => marcas[k][x]) || (pers && marcas[k].n))));
  ajenos.forEach(f => Object.keys(f.com).forEach(k => { if (k.startsWith(pre)) set.add(k); }));
  const vs = [...set].map(k => +k.split(".")[2]).sort((x, y) => x - y);
  pintarSelEstudio();
  $("pe-tit").textContent = " · " + NOMBRE[b] + " " + c;
  const lista = $("pe-lista");
  lista.innerHTML = "";
  vs.forEach(v => {
    const m = marcas[claveVerso(b, c, v)];
    const it = document.createElement("div");
    it.className = "pe-item";
    it.dataset.v = v;
    const ref = document.createElement("button");
    ref.className = "pe-ref";
    ref.textContent = NOMBRE[b] + " " + c + ":" + v;
    ref.addEventListener("click", () => irA(b, c, v));
    it.appendChild(ref);
    const etiqueta = (txt, color) => {
      const de = document.createElement("span");
      de.className = "pe-de";
      if (color) de.innerHTML = `<i class="est-punto" style="background:${color}"></i>`;
      de.appendChild(document.createTextNode(txt));
      it.appendChild(de);
    };
    ver.concat(pers ? ["n"] : []).forEach(k => {
      if (!m || m.borrado || !m[k]) return;
      if (k === "n") etiqueta("Personal");
      else if (ver.length > 1) etiqueta(nombreEst(k), EST_COLOR[EST_K.indexOf(k)]);
      const p = document.createElement("p");
      p.className = "pe-txt" + (k === "n" ? " personal" : "");
      textoConCitas(p, m[k], b, c);
      it.appendChild(p);
    });
    ajenos.forEach(f => {   // los de quienes sigues (sus tres estudios), con su nombre
      let x = f.com[claveVerso(b, c, v)];
      if (!x) return;
      if (typeof x === "string") x = [x];
      x.forEach((t, i) => {
        if (!t) return;
        const est = (f.est || [])[i];
        etiqueta((f.n || "Compartido") + (est ? " · " + est : ""));
        const p = document.createElement("p");
        p.className = "pe-txt ajeno";
        textoConCitas(p, t, b, c);
        it.appendChild(p);
      });
    });
    lista.appendChild(it);
  });
  if (!vs.length) lista.innerHTML = `<p class="pe-vacio">Sin comentarios ${ver.length > 1 ? "de estudio" : "de «" + nombreEst(ver[0]) + "»"} en ${NOMBRE[b]} ${c}.<br>Toca un versículo → Comentar → elige el estudio.</p>`;
}
// ---------- Citas dentro de los comentarios: tocar «Lc 1:17» lleva ahí, y «Volver» regresa ----------
// Reconoce "Lc 1:17", "Luc 1:8-13", "1 Co 13:4", "Juan 3:16", lo que sigue tras ; o , ("Mt 3:2; 4:17")
// y "v. 5" / "vv. 3-5" (del mismo capítulo del comentario).
const RE_CITA = /((?:\b[123]\s*)?\b[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]{2,}\.?\s*\d{1,3}\s*:\s*\d{1,3}(?:\s*[-–—]\s*\d{1,3})?)|(\bv{1,2}s?\.\s*\d{1,3}(?:\s*[-–—]\s*\d{1,3})?)|((?<=[;,]\s{0,2})\d{1,3}:\d{1,3}(?:\s*[-–—]\s*\d{1,3})?)/g;
// **negrita** y *cursiva* (como en WhatsApp): se guardan así y se muestran con formato
const RE_NEGRITA = /\*\*(?=\S)([\s\S]*?\S)\*\*/, RE_CURSIVA = /(?<!\*)\*(?=[^\s*])([^*]*?[^\s*])\*(?!\*)/;
function tramosConFormato(txt, estilo, out) {
  const mb = txt.match(RE_NEGRITA), mi = txt.match(RE_CURSIVA);
  const m = mb && (!mi || mb.index <= mi.index) ? [mb, "b"] : mi ? [mi, "i"] : null;
  if (!m) { if (txt) out.push([txt, estilo]); return out; }
  const [x, tipo] = m;
  if (x.index) out.push([txt.slice(0, x.index), estilo]);
  tramosConFormato(x[1], Object.assign({}, estilo, { [tipo]: true }), out);
  tramosConFormato(txt.slice(x.index + x[0].length), estilo, out);
  return out;
}
function textoConCitas(el, txt, b, c) {
  el.textContent = "";
  const estado = { libro: null };
  tramosConFormato(String(txt || ""), {}, []).forEach(([t, est]) => {
    let dest = el;
    if (est.b) { const x = document.createElement("strong"); dest.appendChild(x); dest = x; }
    if (est.i) { const x = document.createElement("em"); dest.appendChild(x); dest = x; }
    agregarCitas(dest, t, b, c, estado);
  });
}
function agregarCitas(el, txt, b, c, estado) {
  let pos = 0, libro = estado.libro, m;
  RE_CITA.lastIndex = 0;
  const enlace = (t, rb, rc, rv) => {
    const a = document.createElement("a");
    a.className = "cita-v";
    a.dataset.b = rb; a.dataset.c = rc; a.dataset.v = rv;
    a.textContent = t;
    return a;
  };
  while ((m = RE_CITA.exec(txt))) {
    let a = null;
    if (m[1]) {
      const r = window.Refs && Refs.parse(m[1]);
      const x = r && r.refs && r.refs[0];
      if (x && biblia[x.b] && biblia[x.b][x.c1]) { libro = x.b; a = enlace(m[1], x.b, x.c1, x.v1 || 1); }
    } else if (m[2]) {
      const v = +m[2].match(/\d+/)[0];
      if (biblia[b] && biblia[b][c] && biblia[b][c][v]) a = enlace(m[2], b, c, v);
    } else if (m[3] && libro) {
      const [cc, vv] = m[3].split(":").map(n => parseInt(n, 10));
      if (biblia[libro] && biblia[libro][cc]) a = enlace(m[3], libro, cc, vv);
    }
    if (!a) continue;
    if (m.index > pos) el.appendChild(document.createTextNode(txt.slice(pos, m.index)));
    el.appendChild(a);
    pos = m.index + m[0].length;
  }
  if (pos < txt.length) el.appendChild(document.createTextNode(txt.slice(pos)));
  estado.libro = libro;
}
const pilaCitas = [];   // dónde estabas antes de cada salto
try { history.scrollRestoration = "manual"; } catch (e) {}   // si no, el navegador mueve la pantalla al volver
function pintarVolver() {
  const btn = $("btn-volver-cita");
  const ult = pilaCitas[pilaCitas.length - 1];
  btn.hidden = !ult;
  if (ult) btn.textContent = `← Volver a ${NOMBRE[ult[0]]} ${ult[1]}:${ult[2]}`;
}
function saltarCita(a) {
  const vis = versoLeyendo() || (versiculoVisible() || [])[0];
  if (vis) {
    pilaCitas.push([vis.dataset.b, +vis.dataset.c, +vis.dataset.v]);
    try { history.pushState({ cita: pilaCitas.length }, ""); } catch (e) {}
  }
  irA(a.dataset.b, +a.dataset.c, +a.dataset.v);
  pintarVolver();
}
function volverCita() {
  const ult = pilaCitas.pop();
  if (ult) irA(ult[0], ult[1], ult[2]);
  pintarVolver();
}
$("btn-volver-cita").addEventListener("click", () => {
  // usa el historial para que el botón «atrás» del celular quede en orden
  if (history.state && history.state.cita) history.back(); else volverCita();
});
window.addEventListener("popstate", () => { if (pilaCitas.length) volverCita(); });
$("pe-lista").addEventListener("click", (e) => {
  const a = e.target.closest(".cita-v");
  if (a) { e.preventDefault(); saltarCita(a); }
});

function seguirLectura() {
  const v = versoLeyendo();
  if (!v) return;
  const b = v.dataset.b, c = +v.dataset.c, n = +v.dataset.v;
  const cap = b + "." + c;
  if (cap !== capEstudio) { capEstudio = cap; versoEstudio = ""; pintarEstudio(b, c); }
  // el comentario del versículo que lees (o el anterior más cercano)
  const items = [...$("pe-lista").querySelectorAll(".pe-item")];
  let actual = null;
  items.forEach(it => { if (+it.dataset.v <= n) actual = it; });
  if (!actual) actual = items[0];
  const clave = actual ? actual.dataset.v : "";
  if (clave === versoEstudio) return;
  versoEstudio = clave;
  items.forEach(it => it.classList.toggle("actual", it === actual));
  if (actual) $("pe-lista").scrollTo({ top: actual.offsetTop - $("pe-lista").offsetTop - 4, behavior: "smooth" });
}
$("btn-estudio").addEventListener("click", () => { ponerEstudio(!estudioAbierto); if (estudioAbierto) actualizarSeguidos(); });

// ---------- Tus tres estudios: nombres (editables), colores y qué se ve en la pantalla dividida ----------
function verEstudios() { return estudioAj.ver === "todos" ? EST_K.slice() : [EST_K.includes(estudioAj.ver) ? estudioAj.ver : "e"]; }
function pintarSelEstudio() {
  const v = estudioAj.ver || "e", i = EST_K.indexOf(v);
  $("pe-nom").textContent = v === "todos" ? "Todos" : nombreEst(v);
  $("pe-sel").querySelector(".pe-punto").style.background = i >= 0 ? EST_COLOR[i] : "transparent";
  $("pe-sel").querySelector(".pe-punto").style.display = i >= 0 ? "" : "none";
  const cont = $("pe-opciones");
  cont.innerHTML = "";
  EST_K.concat(["todos"]).forEach((k, j) => {
    const b = document.createElement("button");
    b.className = "pe-op" + (k === v ? " activo" : "");
    if (k !== "todos") b.innerHTML = `<i class="est-punto" style="background:${EST_COLOR[j]}"></i>`;
    b.appendChild(document.createTextNode(k === "todos" ? "Todos" : nombreEst(k)));
    b.addEventListener("click", () => {
      estudioAj.ver = k;
      try { localStorage.setItem(CLAVE_ESTUDIO, JSON.stringify(estudioAj)); } catch (e) {}
      abrirMenuEstudio(false);
      capEstudio = ""; seguirLectura();
    });
    cont.appendChild(b);
  });
}
function abrirMenuEstudio(si) {
  $("pe-menu").hidden = !si;
  $("pe-sel").setAttribute("aria-expanded", si ? "true" : "false");
  $("panel-estudio").classList.toggle("menu-abierto", si);
}
$("pe-sel").addEventListener("click", () => { pintarSelEstudio(); abrirMenuEstudio($("pe-menu").hidden); });
$("pe-nombres").addEventListener("click", () => {
  abrirMenuEstudio(false);
  const cont = $("est-nombres");
  cont.innerHTML = "";
  EST_K.forEach((k, i) => {
    const f = document.createElement("label");
    f.className = "est-fila";
    f.innerHTML = `<i class="est-punto" style="background:${EST_COLOR[i]}"></i><input maxlength="40">`;
    const inp = f.querySelector("input");
    inp.value = nombreEst(k);
    inp.placeholder = "Estudio " + (i + 1);
    inp.addEventListener("change", () => {
      estudios.nombres[i] = inp.value.trim() || "Estudio " + (i + 1);
      estudios.t = Date.now();
      guardarEstudios();
      programarSync();
    });
    cont.appendChild(f);
  });
  $("velo").hidden = false; $("panel-estudios").hidden = false;
});
$("est-listo").addEventListener("click", () => { document.activeElement && document.activeElement.blur(); cerrarPaneles(); });
function guardarEstudios() {
  try { localStorage.setItem(CLAVE_ESTUDIOS, JSON.stringify(estudios)); } catch (e) {}
  capEstudio = ""; if (estudioAbierto) seguirLectura();
  lector.querySelectorAll(".vs").forEach(s => { if (s.querySelector(".comentario.estudio")) construirVerso(s); });
}

// ---------- Compartir mis comentarios de estudio y seguir los de otras personas ----------
const CLAVE_SEGUIDOS = "miDiario.biblia.seguidos";
const CLAVE_COMPARTIR = "miDiario.biblia.compartir";
var seguidos = leerJSON(CLAVE_SEGUIDOS, []);   // [{ u: script, k: token, n: nombre, on, t, com: { "JHN.3.16": "texto" }, err }]
let compartir = leerJSON(CLAVE_COMPARTIR, { token: "", nombre: "" });
function guardarSeguidos() {
  try { localStorage.setItem(CLAVE_SEGUIDOS, JSON.stringify(seguidos)); }
  catch (e) { mostrarAviso("No queda espacio para guardar los comentarios que sigues", 3000); }
}
const b64url = (txt) => btoa(unescape(encodeURIComponent(txt))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
function enlaceCompartir() {
  const base = location.href.split("#")[0].split("?")[0].replace(/[^/]*$/, "");
  return base + "biblia.html#seguir=" + b64url(JSON.stringify({ u: Nube.url(), k: compartir.token, n: compartir.nombre || "" }));
}
function leerEnlace(txt) {
  const m = String(txt || "").match(/seguir=([A-Za-z0-9_-]+)/);
  if (!m) return null;
  try {
    let x = m[1].replace(/-/g, "+").replace(/_/g, "/");
    while (x.length % 4) x += "=";
    const d = JSON.parse(decodeURIComponent(escape(atob(x))));
    return d && d.u && d.k ? d : null;
  } catch (e) { return null; }
}
async function actualizarSeguido(f) {
  try {
    const d = await Nube.llamar("estudio.publico", { token: f.k }, "", f.u);
    f.com = d.comentarios || {};
    f.est = d.estudios || [];
    if (d.nombre) f.n = d.nombre;
    f.t = Date.now();
    delete f.err;
  } catch (e) {
    f.err = /desconocida/i.test(e.message) ? "Su script necesita actualizarse" : String(e.message || e);
    if (/ya no está compartido/.test(f.err)) f.com = {};   // dejó de compartir: se borran los que tenías
    f.t = Date.now();
  }
}
async function actualizarSeguidos(forzar) {
  const viejos = seguidos.filter(f => forzar || !f.t || Date.now() - f.t > 10 * 60 * 1000);
  if (!viejos.length || !navigator.onLine) return;
  await Promise.all(viejos.map(actualizarSeguido));
  guardarSeguidos();
  capEstudio = "";
  if (estudioAbierto) seguirLectura();
  if (!$("panel-compartir").hidden) pintarSeguidos();
}
async function seguirEnlace(txt) {
  const d = leerEnlace(txt);
  if (!d) { mostrarAviso("Ese enlace no parece un enlace de comentarios compartidos", 3000); return false; }
  if (d.u === Nube.url() && d.k === compartir.token) { mostrarAviso("Ese enlace es el tuyo", 2500); return false; }
  let f = seguidos.find(x => x.u === d.u);
  if (f) { f.k = d.k; f.on = true; }
  else { f = { u: d.u, k: d.k, n: d.n || "", on: true }; seguidos.push(f); }
  await actualizarSeguido(f);
  guardarSeguidos();
  if (f.err) mostrarAviso(f.err, 3500);
  else mostrarAviso(`Ahora ves los comentarios de ${f.n || "estudio compartidos"} (${Object.keys(f.com || {}).length})`, 3000);
  capEstudio = "";
  if (!estudioAbierto) ponerEstudio(true); else seguirLectura();
  if (!$("panel-compartir").hidden) pintarSeguidos();
  return !f.err;
}
function pintarCompartir() {
  $("comp-activo").checked = !!compartir.token;
  $("comp-detalle").hidden = !compartir.token;
  if (document.activeElement !== $("comp-nombre")) $("comp-nombre").value = compartir.nombre || "";
  $("comp-link").value = compartir.token ? enlaceCompartir() : "";
  $("comp-copiar").textContent = navigator.share ? "Enviar enlace" : "Copiar enlace";
}
function pintarSeguidos() {
  const caja = $("seg-lista");
  caja.innerHTML = "";
  if (!seguidos.length) { caja.innerHTML = '<p class="seg-vacio">Aún no sigues a nadie. Si una amiga te manda su enlace, ábrelo o pégalo aquí.</p>'; return; }
  seguidos.forEach((f, i) => {
    const it = document.createElement("div");
    it.className = "seg-item";
    it.innerHTML = '<input type="checkbox" aria-label="Mostrar"><span class="nom"><b></b><small></small></span><button class="quitar">Dejar de seguir</button>';
    const ch = it.querySelector("input");
    ch.checked = f.on !== false;
    ch.addEventListener("change", () => { f.on = ch.checked; guardarSeguidos(); capEstudio = ""; if (estudioAbierto) seguirLectura(); });
    it.querySelector("b").textContent = f.n || "Comentarios compartidos";
    const n = Object.keys(f.com || {}).length;
    it.querySelector("small").textContent = f.err ? f.err : `${n} comentario${n === 1 ? "" : "s"} de estudio`;
    it.querySelector(".quitar").addEventListener("click", () => {
      seguidos.splice(i, 1); guardarSeguidos(); pintarSeguidos(); capEstudio = ""; if (estudioAbierto) seguirLectura();
    });
    caja.appendChild(it);
  });
}
async function pedirCompartir(datos, silencioso) {
  if (!Nube.activa()) { if (!silencioso) mostrarAviso("Para compartir hace falta tu script de Google", 3000); pintarCompartir(); return; }
  try {
    const r = await Nube.llamar("estudio.compartir", datos);
    compartir = { token: r.token || "", nombre: r.nombre || "" };
    try { localStorage.setItem(CLAVE_COMPARTIR, JSON.stringify(compartir)); } catch (e) {}
  } catch (e) {
    if (!silencioso) mostrarAviso(/desconocida/i.test(e.message) ? "Primero actualiza tu script de Google (nueva versión)" : e.message, 3500);
  }
  pintarCompartir();
}
$("pe-compartir").addEventListener("click", () => {
  pintarCompartir(); pintarSeguidos();
  $("velo").hidden = false; $("panel-compartir").hidden = false;
  pedirCompartir({}, true);
  actualizarSeguidos(true);
});
$("comp-activo").addEventListener("change", (e) => {
  const si = e.target.checked;
  pedirCompartir(si ? { activar: true, nombre: $("comp-nombre").value } : { activar: false });
});
$("comp-nombre").addEventListener("change", () => pedirCompartir({ nombre: $("comp-nombre").value }));
$("comp-renovar").addEventListener("click", () => pedirCompartir({ activar: true, renovar: true }).then(() => mostrarAviso("Enlace nuevo listo; el anterior ya no funciona", 3000)));
$("comp-copiar").addEventListener("click", async () => {
  const url = $("comp-link").value;
  if (!url) return;
  if (navigator.share) { try { await navigator.share({ title: "Mis comentarios de estudio", text: "Mis comentarios de estudio de la Biblia para Bambú", url }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
  try { await navigator.clipboard.writeText(url); mostrarAviso("Enlace copiado", 1800); }
  catch (e) { $("comp-link").select(); mostrarAviso("Mantén presionado el enlace para copiarlo", 2500); }
});
$("seg-agregar").addEventListener("click", async () => {
  if (await seguirEnlace($("seg-link").value)) $("seg-link").value = "";
});
actualizarSeguidos();
if (estudioAj.abierto) ponerEstudio(true);   // queda como lo dejaste
$("pe-personales").checked = !!estudioAj.personales;
$("pe-personales").addEventListener("change", () => {
  estudioAj.personales = $("pe-personales").checked;
  try { localStorage.setItem(CLAVE_ESTUDIO, JSON.stringify(estudioAj)); } catch (e) {}
  capEstudio = ""; seguirLectura();
});
// la rayita de arriba cambia el tamaño del panel
(() => {
  let y0 = null, h0 = 0;
  const asa = $("pe-asa");
  asa.addEventListener("pointerdown", (e) => { y0 = e.clientY; h0 = $("panel-estudio").offsetHeight; asa.setPointerCapture(e.pointerId); });
  asa.addEventListener("pointermove", (e) => {
    if (y0 == null) return;
    estudioAj.alto = Math.round(Math.max(120, Math.min(innerHeight * 0.75, h0 - (e.clientY - y0))));
    document.documentElement.style.setProperty("--pe-alto", estudioAj.alto + "px");
  });
  const soltar = () => { if (y0 == null) return; y0 = null; try { localStorage.setItem(CLAVE_ESTUDIO, JSON.stringify(estudioAj)); } catch (e) {} };
  asa.addEventListener("pointerup", soltar);
  asa.addEventListener("pointercancel", soltar);
})();
function versiculoVisible() {
  for (const v of lector.querySelectorAll(".vs")) {
    const r = v.getBoundingClientRect();
    if (r.bottom > 80) return [v, r.top];
  }
  return null;
}
$("tam").addEventListener("input", (e) => {
  const ancla = versiculoVisible();
  ajustes.tam = +e.target.value;
  aplicarAjustes(ajustes);
  if (ancla) window.scrollBy(0, ancla[0].getBoundingClientRect().top - ancla[1]);
});
document.querySelectorAll(".modo").forEach(b => b.addEventListener("click", () => { ajustes.modo = b.dataset.modo; aplicarAjustes(ajustes); }));
$("btn-ajustes").addEventListener("click", () => { $("velo").hidden = false; $("panel-ajustes").hidden = false; });

// Si llegaste desde un plan de estudio o un apunte, la flecha atrás te devuelve ahí
(function () {
  const volver = document.querySelector('.rbar a[href="index.html"]');
  try {
    const ref = document.referrer ? new URL(document.referrer) : null;
    if (volver && ref && ref.origin === location.origin && /(planes|apuntes)\.html$/.test(ref.pathname)) {
      volver.addEventListener("click", (e) => { e.preventDefault(); history.back(); });
    }
  } catch (e) {}
})();

// ---------- Números Strong (opcional, solo RV 1909) ----------
// El texto de la RV 1909 trae el número Strong de cada palabra; el diccionario es el de Strong
// (1890 y 1894, dominio público) en el formato de Open Scriptures. Se descargan solo al encenderlo.
const CLAVE_STRONG = "miDiario.biblia.strong";
const DATOS_STRONG = "rv1909-strong-v1", DATOS_DIC = "strong-dic-v1";
const DIC_FUENTES = {
  H: ["https://cdn.jsdelivr.net/gh/openscriptures/strongs@master/hebrew/strongs-hebrew-dictionary.js",
      "https://raw.githubusercontent.com/openscriptures/strongs/master/hebrew/strongs-hebrew-dictionary.js"],
  G: ["https://cdn.jsdelivr.net/gh/openscriptures/strongs@master/greek/strongs-greek-dictionary.js",
      "https://raw.githubusercontent.com/openscriptures/strongs/master/greek/strongs-greek-dictionary.js"]
};
var strongOn = localStorage.getItem(CLAVE_STRONG) === "1";
var strongs = null;     // { JHN: [ , [ , "0,5,G3779;…" ] ] }
var dicStrong = null;   // { H430: [lema, transliteración, pronunciación, definición, origen, KJV] }
async function bajarDiccionario(urls) {
  let error;
  for (const u of urls) {
    try {
      const r = await fetch(u);
      if (!r.ok) throw new Error("HTTP " + r.status);
      const txt = await r.text();
      const m = txt.match(/=\s*\{/);
      return JSON.parse(txt.slice(m.index + m[0].length - 1, txt.lastIndexOf("}") + 1));
    } catch (e) { error = e; }
  }
  throw error;
}
let cargandoStrong = null;
function cargarStrong(descargarSiFalta) {
  if (strongs && dicStrong) return Promise.resolve(true);
  if (descargarSiFalta && cargandoStrong) return cargandoStrong;
  const tarea = (async () => {
    let sp = null, dic = null;
    try { sp = await dbLeer(DATOS_STRONG); dic = await dbLeer(DATOS_DIC); } catch (e) {}
    if ((!sp || !dic) && descargarSiFalta) {
      const nota = (t) => { $("strong-nota").textContent = t; mostrarAviso(t, 60000); };
      if (!dic) {
        nota("Descargando el diccionario Strong (unos 3 MB)…");
        const [h, g] = await Promise.all([bajarDiccionario(DIC_FUENTES.H), bajarDiccionario(DIC_FUENTES.G)]);
        dic = {};
        const corto = (x) => String(x || "").replace(/\s+/g, " ").trim();
        [h, g].forEach(o => Object.keys(o).forEach(k => {
          const e = o[k];
          dic[k] = [corto(e.lemma), corto(e.xlit || e.translit), corto(e.pron), corto(e.strongs_def), corto(e.derivation), corto(e.kjv_def)];
        }));
        try { await dbGuardar(DATOS_DIC, dic); } catch (e) {}
      }
      if (!sp) {
        nota("Descargando los números de la RV 1909…");
        const xml = await descargar();
        nota("Ordenando las palabras…");
        await new Promise(r => setTimeout(r, 30));
        sp = {};
        const libros = parsearUSFX(xml, sp);
        if (!Object.keys(sp).length) throw new Error("Sin números Strong");
        // el texto queda exactamente igual al de los números
        biblia = libros;
        orden = LIBROS.map(l => l[0]).filter(id => biblia[id] && biblia[id].length);
        try { await dbGuardar(VERSION_DATOS, libros); await dbGuardar(DATOS_STRONG, sp); } catch (e) {}
      }
      $("toast").classList.remove("show");
    }
    if (sp && dic) { strongs = sp; dicStrong = dic; promIndice = null; return true; }
    return false;
  })();
  if (descargarSiFalta) { cargandoStrong = tarea; tarea.finally(() => { cargandoStrong = null; pintarNotaStrong(); }); }
  return tarea;
}
function pintarNotaStrong() {
  $("strong-nota").textContent = "Solo en la RV 1909. Toca una palabra para ver su significado en hebreo o griego (en inglés). Para destacar, toca el número del versículo.";
}
function aplicarStrong() {
  document.body.classList.toggle("con-strong", strongOn && version === "rv");
  if (!strongOn) $("panel-strong").hidden = true;
  if (version === "rv") lector.querySelectorAll(".vs").forEach(construirVerso);
}
pintarNotaStrong();
$("sw-strong").checked = strongOn;
$("sw-strong").addEventListener("change", async (e) => {
  const sw = e.target;
  if (!sw.checked) { strongOn = false; try { localStorage.setItem(CLAVE_STRONG, "0"); } catch (x) {} aplicarStrong(); return; }
  sw.disabled = true;
  try {
    if (!(await cargarStrong(true))) throw new Error("sin datos");
    strongOn = true;
    try { localStorage.setItem(CLAVE_STRONG, "1"); } catch (x) {}
    aplicarStrong();
    mostrarAviso(version === "rv" ? "Toca una palabra subrayada para ver su significado" : "Los números Strong se ven en la RV 1909", 3000);
  } catch (x) {
    sw.checked = false;
    mostrarAviso("No se pudo descargar. Revisa tu conexión e inténtalo de nuevo.", 3500);
  } finally { sw.disabled = false; }
});
// "H0430 H8804" → ["H430"]: deja fuera los códigos de tiempo verbal que vienen después
function numerosStrong(s) {
  const r = [];
  String(s).split(/[\s,;|]+/).forEach((x, i) => {
    const m = x.match(/^([HG])0*(\d+)/i);
    if (!m) return;
    const L = m[1].toUpperCase(), n = +m[2];
    if (L === "H" && n > 8674) return;
    if (L === "G" && (n > 5624 || (i > 0 && n >= 5500))) return;
    if (!r.includes(L + n)) r.push(L + n);
  });
  return r;
}
// Índice: número Strong → { palabra en la RV 1909: veces }. Se arma una vez, por partes para no trabar la pantalla.
let promIndice = null;
function indiceStrong() {
  if (promIndice) return promIndice;
  promIndice = (async () => {
    const ind = {};
    for (const b of Object.keys(strongs || {})) {
      const caps = strongs[b];
      for (let c = 1; c < caps.length; c++) {
        const vs = caps[c];
        if (!vs) continue;
        for (let v = 1; v < vs.length; v++) {
          if (!vs[v]) continue;
          const t = biblia[b] && biblia[b][c] && biblia[b][c][v];
          if (!t) continue;
          vs[v].split(";").forEach(x => {
            const [i, f, num] = x.split(",");
            const pal = t.slice(+i, +f).toLowerCase().replace(/^[^\p{L}]+|[^\p{L}]+$/gu, "");
            if (!pal) return;
            numerosStrong(num).forEach(k => { const u = ind[k] || (ind[k] = {}); u[pal] = (u[pal] || 0) + 1; });
          });
        }
      }
      await new Promise(r => setTimeout(r, 0));
    }
    return ind;
  })();
  return promIndice;
}
function abrirStrong(w) {
  document.querySelectorAll(".st.tocada").forEach(x => x.classList.remove("tocada"));
  w.classList.add("tocada");
  if (!$("panel-marca").hidden) cerrarPaneles();
  const vs = w.closest(".vs");
  const cuerpo = $("st-cuerpo");
  cuerpo.innerHTML = "";
  const cab = document.createElement("p");
  cab.className = "st-palabra";
  cab.textContent = `«${w.textContent.trim()}» · ${NOMBRE[vs.dataset.b]} ${vs.dataset.c}:${vs.dataset.v}`;
  cuerpo.appendChild(cab);
  const nums = numerosStrong(w.dataset.s);
  if (!dicStrong) { cuerpo.insertAdjacentHTML("beforeend", '<p class="st-cargando">Cargando el diccionario…</p>'); }
  nums.forEach(k => {
    const d = dicStrong && dicStrong[k];
    const en = document.createElement("div");
    en.className = "st-entrada";
    const c = document.createElement("div");
    c.className = "st-cab";
    const num = document.createElement("span"); num.className = "st-num"; num.textContent = k;
    c.appendChild(num);
    if (d) {
      const lema = document.createElement("span"); lema.className = "st-lema"; lema.textContent = d[0];
      lema.lang = k[0] === "H" ? "he" : "grc"; if (k[0] === "H") lema.dir = "rtl";
      const tr = document.createElement("span"); tr.className = "st-trans"; tr.textContent = d[1] + (d[2] ? ` (${d[2]})` : "");
      c.append(lema, tr);
    }
    en.appendChild(c);
    if (d) {
      const parte = (et, txt, cls) => {
        if (!txt) return;
        if (et) { const s = document.createElement("span"); s.className = "st-et"; s.textContent = et; en.appendChild(s); }
        const p = document.createElement("p"); p.className = cls; p.textContent = txt; en.appendChild(p);
      };
      parte("", d[3], "st-def");
      parte("Origen", d[4], "st-extra");
      // cómo la traduce tu RV 1909 (se cuenta en toda la Biblia)
      const et = document.createElement("span"); et.className = "st-et"; et.textContent = "En la RV 1909 se traduce como";
      const rv = document.createElement("p"); rv.className = "st-extra st-rv"; rv.textContent = "Contando…";
      en.append(et, rv);
      indiceStrong().then(ind => {
        const usos = ind[k];
        if (!usos) { rv.textContent = "—"; return; }
        const lista = Object.entries(usos).sort((a, b) => b[1] - a[1]);
        const total = lista.reduce((t, x) => t + x[1], 0);
        rv.textContent = lista.slice(0, 10).map(([w, n]) => `${w} (${n})`).join(", ") + (lista.length > 10 ? `, y ${lista.length - 10} forma${lista.length - 10 === 1 ? "" : "s"} más` : "") + ".";
        const tot = document.createElement("small"); tot.className = "st-total"; tot.textContent = ` Aparece ${total} ${total === 1 ? "vez" : "veces"}.`;
        rv.appendChild(tot);
      });
      parte("Traducida en la KJV (inglés) como", d[5], "st-extra");
    } else if (dicStrong) {
      const p = document.createElement("p"); p.className = "st-extra"; p.textContent = "Este número no está en el diccionario.";
      en.appendChild(p);
    }
    cuerpo.appendChild(en);
  });
  const f = document.createElement("p");
  f.className = "st-fuente";
  f.textContent = "Diccionario de Strong (dominio público), datos de Open Scriptures (CC BY-SA). Números en la RV 1909 por Rubén Gómez.";
  cuerpo.appendChild(f);
  $("panel-strong").hidden = false;
  cuerpo.parentElement.scrollTop = 0;
  // que la palabra no quede tapada por la ficha
  const tope = $("panel-strong").getBoundingClientRect().top, abajo = w.getBoundingClientRect().bottom;
  if (abajo > tope - 12) window.scrollBy({ top: abajo - tope + 40, behavior: "smooth" });
}
$("st-cerrar").addEventListener("click", () => {
  $("panel-strong").hidden = true;
  document.querySelectorAll(".st.tocada").forEach(x => x.classList.remove("tocada"));
});
document.body.classList.toggle("con-strong", strongOn && version === "rv");

// ---------- Inicio ----------
function iniciarLectura() {
  if (/^#seguir=/.test(location.hash)) {   // abriste un enlace de comentarios compartidos
    const enlace = location.hash;
    try { history.replaceState(null, "", location.pathname); } catch (e) {}
    seguirEnlace(enlace);
  }
  // biblia.html#JHN.3.16 abre ese pasaje; si no, el último leído; si no, Génesis 1
  const h = decodeURIComponent(location.hash.slice(1)).split(".");
  if (h[0] && biblia[h[0].toUpperCase()]) {
    irA(h[0].toUpperCase(), +h[1] || 1, +h[2] || 0);
    sincronizar();
    return;
  }
  let pos = null;
  try { pos = JSON.parse(localStorage.getItem(CLAVE_POSICION)); } catch (e) {}
  if (pos && biblia[pos.b] && biblia[pos.b][pos.c]) irA(pos.b, pos.c);
  else irA(orden[0], 1);
  sincronizar();
}

cargarBiblia();
