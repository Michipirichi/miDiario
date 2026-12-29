// ===== Cuaderno a mano =====
// Hojas carta (612 × 792 puntos) que bajan en cascada. El S Pen escribe con presión,
// el dedo desplaza (o dibuja, con la manito). Los trazos se guardan en «Nombre.cuaderno»
// en tu Drive (para seguir editando) y al salir se arma «Nombre.pdf» para leer en cualquier parte.
// Un cuaderno también puede ir encima de un PDF o una foto («Nombre – anotado»): el original
// queda intacto y su PDF anotado conserva el texto (se puede seleccionar y buscar).
const $ = (id) => document.getElementById(id);
const ANCHO = 612, ALTO = 792, CUADRO = 14.17;   // carta; cuadros de 5 mm
const COLORES = ["#2b2733", "#d4537e", "#378add", "#1d9e75", "#d6453d", "#7f62c8", "#f2c230"];
const GROSOR = { p: [1.4, 2.6, 4.4], d: [10, 16, 24], g: [8, 16, 28] };
const params = new URLSearchParams(location.search);
const ID = params.get("id"), CID = params.get("c");
const CLAVE_AJ = "miDiario.cuaderno.ajustes";

let doc = null, nombre = params.get("n") || "Cuaderno", pdfId = "";
let aj = Object.assign({ h: "p", c: { p: 0, d: 6 }, g: { p: 1, d: 1, g: 1 }, dedo: false }, leerJSON(CLAVE_AJ, {}));
const deshacer = [], rehacer = [];

function leerJSON(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
function guardarAj() { try { localStorage.setItem(CLAVE_AJ, JSON.stringify(aj)); } catch (e) {} }
function aviso(t, ms) { const a = $("cz-aviso"); a.textContent = t; a.classList.add("ver"); clearTimeout(a._t); a._t = setTimeout(() => a.classList.remove("ver"), ms || 2500); }
const nuevaHoja = (f, w, h) => { const o = { f: f || "c", s: [] }; if (w && (w !== ANCHO || h !== ALTO)) { o.w = w; o.h = h; } return o; };
const dims = (i) => { const h = doc.hojas[i]; return [h.w || ANCHO, h.h || ALTO]; };

// ---------------------------------------------------------------
//  Borradores en el celular (IndexedDB): nada se pierde sin internet
// ---------------------------------------------------------------
const IDB = {
  abrir() { return this._db || (this._db = new Promise((ok, mal) => { const r = indexedDB.open("miDiario-cuadernos", 2); r.onupgradeneeded = () => { const db = r.result; if (!db.objectStoreNames.contains("borradores")) db.createObjectStore("borradores"); if (!db.objectStoreNames.contains("bases")) db.createObjectStore("bases"); }; r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error); })); },
  async leer(k, a) { const db = await this.abrir(); a = a || "borradores"; return new Promise((ok) => { const r = db.transaction(a).objectStore(a).get(k); r.onsuccess = () => ok(r.result || null); r.onerror = () => ok(null); }); },
  async poner(k, v, a) { const db = await this.abrir(); a = a || "borradores"; return new Promise((ok) => { const t = db.transaction(a, "readwrite"); t.objectStore(a).put(v, k); t.oncomplete = ok; t.onerror = ok; }); },
  async quitar(k, a) { const db = await this.abrir(); a = a || "borradores"; return new Promise((ok) => { const t = db.transaction(a, "readwrite"); t.objectStore(a).delete(k); t.oncomplete = ok; t.onerror = ok; }); }
};

// ---------------------------------------------------------------
//  Geometría de un trazo: contorno que se engrosa con la presión
// ---------------------------------------------------------------
function puntosDe(s) { const r = []; for (let i = 0; i < s.p.length; i += 3) r.push([s.p[i], s.p[i + 1], s.p[i + 2]]); return r; }
function contorno(s) {
  const pts = puntosDe(s), n = pts.length, base = s.w;
  const radio = (pr) => base / 2 * (s.q ? 0.3 + 1.15 * Math.min(1, pr) : 1);
  if (n === 1) {
    const [x, y, pr] = pts[0], r = Math.max(radio(pr), .5), l = [];
    for (let a = 0; a < 12; a++) l.push([x + r * Math.cos(a / 12 * Math.PI * 2), y + r * Math.sin(a / 12 * Math.PI * 2)]);
    return l;
  }
  // radios suavizados (que no salte el grosor)
  const rs = pts.map(p => radio(p[2]));
  for (let k = 0; k < 2; k++) for (let i = 1; i < n - 1; i++) rs[i] = (rs[i - 1] + 2 * rs[i] + rs[i + 1]) / 4;
  const izq = [], der = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1];
    const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
    const r = rs[i];
    izq.push([pts[i][0] - dy * r, pts[i][1] + dx * r]);
    der.push([pts[i][0] + dy * r, pts[i][1] - dx * r]);
  }
  const tapa = (c, r, desde, l) => { for (let k = 1; k < 8; k++) { const a = desde + Math.PI * k / 8; l.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]); } };
  const l = izq.slice();
  const fin = pts[n - 1], dFin = Math.atan2(izq[n - 1][1] - fin[1], izq[n - 1][0] - fin[0]);
  tapa(fin, rs[n - 1], dFin, l);   // punta redonda al final, de izquierda a derecha
  for (let i = n - 1; i >= 0; i--) l.push(der[i]);
  const ini = pts[0], dIni = Math.atan2(der[0][1] - ini[1], der[0][0] - ini[0]);
  tapa(ini, rs[0], dIni, l);
  return l;
}
function caja(s) {
  if (s._caja) return s._caja;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i < s.p.length; i += 3) { x0 = Math.min(x0, s.p[i]); x1 = Math.max(x1, s.p[i]); y0 = Math.min(y0, s.p[i + 1]); y1 = Math.max(y1, s.p[i + 1]); }
  const m = s.w;
  return (s._caja = [x0 - m, y0 - m, x1 + m, y1 + m]);
}

// ---------------------------------------------------------------
//  Dibujo en pantalla
// ---------------------------------------------------------------
const hojasDom = [];   // { el, base, vivo, esc }
function dibujarTrazo(ctx, s) {
  if (s.h === "d") {   // destacador: trazo plano, semitransparente
    const pts = puntosDe(s);
    ctx.save();
    ctx.globalAlpha = .38; ctx.globalCompositeOperation = "multiply";
    ctx.strokeStyle = s.c; ctx.lineWidth = s.w; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    if (pts.length === 1) ctx.lineTo(pts[0][0] + .1, pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke(); ctx.restore();
    return;
  }
  const l = contorno(s);
  ctx.fillStyle = s.c;
  ctx.beginPath(); ctx.moveTo(l[0][0], l[0][1]);
  for (let i = 1; i < l.length - 1; i++) { const mx = (l[i][0] + l[i + 1][0]) / 2, my = (l[i][1] + l[i + 1][1]) / 2; ctx.quadraticCurveTo(l[i][0], l[i][1], mx, my); }
  ctx.lineTo(l[l.length - 1][0], l[l.length - 1][1]);
  ctx.closePath(); ctx.fill();
}
function fondo(ctx, hj, i) {
  const [W, H] = dims(i);
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, H);
  if (hj.b) {   // página del original
    const img = Base.fondoDe(i);
    if (img) ctx.drawImage(img, 0, 0, W, H);
    else { Base.pedir(i); ctx.fillStyle = "#b9adb8"; ctx.font = "14px Quicksand, sans-serif"; ctx.textAlign = "center"; ctx.fillText(Base.error || "Cargando página " + hj.b + "…", W / 2, H / 2); }
    return;
  }
  if (hj.f !== "c") return;
  ctx.strokeStyle = "rgba(120, 160, 215, .32)"; ctx.lineWidth = .45;
  ctx.beginPath();
  for (let x = CUADRO; x < W; x += CUADRO) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
  for (let y = CUADRO; y < H; y += CUADRO) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
  ctx.stroke();
}
function pintarHoja(i) {
  const h = hojasDom[i]; if (!h) return;
  const ctx = h.base.getContext("2d");
  ctx.setTransform(h.esc, 0, 0, h.esc, 0, 0);
  fondo(ctx, doc.hojas[i], i);
  doc.hojas[i].s.filter(s => s.h === "d").forEach(s => dibujarTrazo(ctx, s));   // el destacador queda debajo de la tinta
  doc.hojas[i].s.filter(s => s.h !== "d").forEach(s => dibujarTrazo(ctx, s));
}
function medir() {
  const ancho = Math.min(document.documentElement.clientWidth - 16, 860);
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  hojasDom.forEach((h, i) => {
    const [W, H] = dims(i);
    h.el.style.width = ancho + "px"; h.el.style.height = Math.round(ancho * H / W) + "px";
    const wpx = Math.round(ancho * dpr), hpx = Math.round(ancho * H / W * dpr);
    [h.base, h.vivo].forEach(c => { c.width = wpx; c.height = hpx; });
    h.esc = wpx / W;
    pintarHoja(i);
  });
}
function armarHojas() {
  const cont = $("cz-hojas");
  cont.innerHTML = "";
  hojasDom.length = 0;
  if (Base.vista) Base.vista.disconnect();
  doc.hojas.forEach((hj, i) => {
    const el = document.createElement("div");
    el.className = "cz-hoja"; el.dataset.i = i;
    const base = document.createElement("canvas"), vivo = document.createElement("canvas");
    const num = document.createElement("span"); num.className = "cz-num"; num.textContent = (i + 1) + " / " + doc.hojas.length;
    el.append(base, vivo, num);
    cont.appendChild(el);
    hojasDom.push({ el, base, vivo, esc: 1 });
    if (Base.vista) Base.vista.observe(el);
  });
  $("cz-mas-hoja").hidden = false;
  medir();
}
window.addEventListener("resize", () => { clearTimeout(medir._t); medir._t = setTimeout(medir, 150); });

// ---------------------------------------------------------------
//  Lápiz, destacador, goma y desplazamiento con el dedo
// ---------------------------------------------------------------
let trazo = null, borrando = null, punteroTrazo = null, vioLapiz = false;
let arrastre = null, inercia = 0;
function aHoja(e, i) {
  const r = hojasDom[i].el.getBoundingClientRect(), [W, H] = dims(i);
  return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H];
}
const r1 = (x) => Math.round(x * 10) / 10;
function agregarPunto(e, i) {
  const [x, y] = aHoja(e, i);
  const pr = trazo.q ? (e.pressure || .5) : .5;
  const n = trazo.p.length;
  if (n) {
    const lx = trazo.p[n - 3], ly = trazo.p[n - 2];
    const nx = lx + (x - lx) * .6, ny = ly + (y - ly) * .6;   // suaviza el pulso
    if (Math.hypot(nx - lx, ny - ly) < .35) return;
    trazo.p.push(r1(nx), r1(ny), Math.round(pr * 100) / 100);
  } else trazo.p.push(r1(x), r1(y), Math.round(pr * 100) / 100);
}
function pintarVivo() {
  if (!trazo) return;
  const h = hojasDom[trazo.hoja], ctx = h.vivo.getContext("2d");
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, h.vivo.width, h.vivo.height);
  ctx.setTransform(h.esc, 0, 0, h.esc, 0, 0);
  if (trazo.s.p.length) dibujarTrazo(ctx, trazo.s);
}
let rafVivo = 0;
function pedirVivo() { if (!rafVivo) rafVivo = requestAnimationFrame(() => { rafVivo = 0; pintarVivo(); }); }

function borrarEn(e, i) {
  const [x, y] = aHoja(e, i);
  const rad = GROSOR.g[aj.g.g] / 2;
  const s = doc.hojas[i].s;
  for (let k = s.length - 1; k >= 0; k--) {
    const t = s[k], c = caja(t);
    if (t === recienCerrado) continue;   // lo que escribiste justo antes de apretar el botón no se borra solo
    if (x < c[0] - rad || x > c[2] + rad || y < c[1] - rad || y > c[3] + rad) continue;
    const lim = rad + t.w / 2;
    for (let j = 0; j < t.p.length; j += 3) {
      if (Math.hypot(t.p[j] - x, t.p[j + 1] - y) <= lim) {
        borrando.push([i, k, t]);
        s.splice(k, 1);
        pintarHoja(i);
        break;
      }
    }
  }
}

// Botón lateral del S Pen (o la goma de otros lápices): mientras lo aprietas, borra, sin cambiar de herramienta
let recienCerrado = null;
const botonGoma = (e) => e.pointerType === "pen" && (e.buttons & 34) !== 0;

const hojasEl = $("cz-hojas");
hojasEl.addEventListener("pointerdown", (e) => {
  const el = e.target.closest(".cz-hoja");
  if (!el) return;
  const i = +el.dataset.i;
  if (e.pointerType === "pen") vioLapiz = true;
  const dibuja = e.pointerType === "pen" || e.pointerType === "mouse" || aj.dedo;
  if (!dibuja) {   // dedo: mover la hoja
    if (trazo) return;
    inercia = 0;
    arrastre = { id: e.pointerId, y: e.clientY, x: e.clientX, t: performance.now(), v: 0, vx: 0 };
    return;
  }
  if (trazo || borrando) return;
  if (e.pointerType === "touch" && vioLapiz && !aj.dedo) return;   // la palma no raya
  e.preventDefault();
  try { el.setPointerCapture(e.pointerId); } catch (x) {}
  punteroTrazo = e.pointerId;
  recienCerrado = null;
  if (aj.h === "g" || botonGoma(e)) { borrando = []; borrarEn(e, i); return; }
  const s = { h: aj.h, c: COLORES[aj.c[aj.h]], w: GROSOR[aj.h][aj.g[aj.h]], p: [] };
  if (aj.h === "p" && e.pointerType === "pen") s.q = 1;
  trazo = { hoja: i, s, q: !!s.q };
  trazo.p = s.p;
  agregarPunto(e, i);
  pedirVivo();
});
hojasEl.addEventListener("pointermove", (e) => {
  if (arrastre && e.pointerId === arrastre.id) {
    const ahora = performance.now(), dy = e.clientY - arrastre.y, dx = e.clientX - arrastre.x;
    window.scrollBy(-dx, -dy);
    const dt = Math.max(1, ahora - arrastre.t);
    arrastre.v = .8 * (-dy / dt) + .2 * arrastre.v; arrastre.vx = .8 * (-dx / dt) + .2 * arrastre.vx;
    arrastre.y = e.clientY; arrastre.x = e.clientX; arrastre.t = ahora;
    return;
  }
  if (e.pointerId !== punteroTrazo) return;
  const i = trazo ? trazo.hoja : +e.target.closest(".cz-hoja")?.dataset.i;
  let evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
  if (!evs.length) evs = [e];
  if (borrando) { evs.forEach(ev => borrarEn(ev, Number.isFinite(i) ? i : 0)); return; }
  if (!trazo) return;
  if (botonGoma(e)) {
    const hoja = trazo.hoja;
    recienCerrado = trazo.s;
    cerrarTrazo();
    borrando = [];
    evs.forEach(ev => borrarEn(ev, hoja));
    return;
  }
  evs.forEach(ev => agregarPunto(ev, trazo.hoja));
  pedirVivo();
});
function terminar(e) {
  if (arrastre && e.pointerId === arrastre.id) {   // sigue un poquito con impulso
    let v = arrastre.v * 16, vx = arrastre.vx * 16;
    arrastre = null;
    const paso = () => { if (Math.abs(v) < .5 && Math.abs(vx) < .5) return; window.scrollBy(vx, v); v *= .93; vx *= .93; inercia = requestAnimationFrame(paso); };
    inercia = requestAnimationFrame(paso);
    return;
  }
  if (e.pointerId !== punteroTrazo) return;
  punteroTrazo = null;
  if (borrando) {
    if (borrando.length) { deshacer.push({ t: "borrar", l: borrando }); rehacer.length = 0; cambio(); }
    borrando = null;
    return;
  }
  cerrarTrazo();
}
function cerrarTrazo() {
  if (!trazo) return;
  const { hoja, s } = trazo;
  trazo = null;
  const h = hojasDom[hoja], ctx = h.vivo.getContext("2d");
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, h.vivo.width, h.vivo.height);
  if (!s.p.length) return;
  doc.hojas[hoja].s.push(s);
  if (s.h === "d") pintarHoja(hoja);
  else { const c = h.base.getContext("2d"); c.setTransform(h.esc, 0, 0, h.esc, 0, 0); dibujarTrazo(c, s); }
  deshacer.push({ t: "trazo", hoja, s }); rehacer.length = 0;
  cambio();
}
hojasEl.addEventListener("pointerup", terminar);
hojasEl.addEventListener("pointercancel", terminar);
window.addEventListener("pointerdown", () => { if (inercia) { cancelAnimationFrame(inercia); inercia = 0; } }, true);
hojasEl.addEventListener("contextmenu", (e) => e.preventDefault());

// ---------- Deshacer / rehacer ----------
function aplicar(op, revertir) {
  if (op.t === "trazo") {
    const l = doc.hojas[op.hoja].s;
    if (revertir) { const k = l.lastIndexOf(op.s); if (k >= 0) l.splice(k, 1); } else l.push(op.s);
    pintarHoja(op.hoja);
  } else if (op.t === "borrar") {
    const hojas = new Set();
    if (revertir) op.l.slice().reverse().forEach(([i, k, s]) => { doc.hojas[i].s.splice(Math.min(k, doc.hojas[i].s.length), 0, s); hojas.add(i); });
    else op.l.forEach(([i, , s]) => { const k = doc.hojas[i].s.indexOf(s); if (k >= 0) doc.hojas[i].s.splice(k, 1); hojas.add(i); });
    hojas.forEach(pintarHoja);
  }
}
$("cz-deshacer").addEventListener("click", () => { const op = deshacer.pop(); if (!op) return; aplicar(op, true); rehacer.push(op); cambio(); });
$("cz-rehacer").addEventListener("click", () => { const op = rehacer.pop(); if (!op) return; aplicar(op, false); deshacer.push(op); cambio(); });
function pintarBotonesHist() { $("cz-deshacer").disabled = !deshacer.length; $("cz-rehacer").disabled = !rehacer.length; }

// ---------- Herramientas ----------
function pintarHerr() {
  document.querySelectorAll(".cz-h").forEach(b => b.classList.toggle("activo", b.dataset.h === aj.h));
  const col = $("cz-colores");
  col.innerHTML = "";
  col.hidden = aj.h === "g";
  if (aj.h !== "g") COLORES.forEach((c, i) => {
    if (aj.h === "p" && i === 6) return;   // el amarillo es para destacar
    const b = document.createElement("button");
    b.className = "cz-color" + (aj.c[aj.h] === i ? " activo" : "");
    b.style.background = c; b.setAttribute("aria-label", "Color " + (i + 1));
    b.addEventListener("click", () => { aj.c[aj.h] = i; guardarAj(); pintarHerr(); });
    col.appendChild(b);
  });
  const gr = $("cz-grosores");
  gr.innerHTML = "";
  [0, 1, 2].forEach(k => {
    const b = document.createElement("button");
    b.className = "cz-grosor" + (aj.g[aj.h] === k ? " activo" : "");
    b.setAttribute("aria-label", ["Fino", "Medio", "Grueso"][k]);
    const d = [4, 7, 11][k];
    b.innerHTML = `<i style="width:${d}px;height:${d}px"></i>`;
    b.addEventListener("click", () => { aj.g[aj.h] = k; guardarAj(); pintarHerr(); });
    gr.appendChild(b);
  });
  $("cz-dedo").setAttribute("aria-pressed", aj.dedo ? "true" : "false");
}
document.querySelectorAll(".cz-h").forEach(b => b.addEventListener("click", () => { aj.h = b.dataset.h; guardarAj(); pintarHerr(); }));
$("cz-dedo").addEventListener("click", () => {
  aj.dedo = !aj.dedo; guardarAj(); pintarHerr();
  aviso(aj.dedo ? "El dedo ahora dibuja. Para moverte, desliza fuera de la hoja o vuelve a tocar la manito." : "El dedo ahora mueve la hoja");
});

// ---------------------------------------------------------------
//  Original de fondo (PDF o foto) para los cuadernos «– anotado»
// ---------------------------------------------------------------
const PDFJS = "https://cdn.jsdelivr.net/npm/pdfjs-dist@6.2.108/build/";
const PDFLIB = "https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js";
let pdfjsP = null, pdflibP = null;
function pdfjs() {
  if (!pdfjsP) pdfjsP = import(PDFJS + "pdf.min.mjs").then(m => { m.GlobalWorkerOptions.workerSrc = PDFJS + "pdf.worker.min.mjs"; return m; })
    .catch(() => { pdfjsP = null; throw new Error("No pude cargar el lector de PDF (¿sin internet?)."); });
  return pdfjsP;
}
function pdflib() {
  if (!pdflibP) pdflibP = new Promise((ok, mal) => { const sc = document.createElement("script"); sc.src = PDFLIB; sc.onload = () => ok(window.PDFLib); sc.onerror = () => { pdflibP = null; mal(new Error("No pude cargar la herramienta de PDF (¿sin internet?).")); }; document.head.appendChild(sc); });
  return pdflibP;
}
const desde64 = (b64) => { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
const Base = {
  info: null, bytes: null, pdf: null, img: null, jpeg: null, error: "",
  cache: new Map(), cola: Promise.resolve(), pedidos: new Set(), vista: null,
  // trae el original: del celular si ya lo tiene, si no de Drive
  async cargar(info) {
    this.info = info;
    let guardado = await IDB.leer(info.id, "bases").catch(() => null);
    if (!guardado) {
      const r = await Nube.llamar("cuadernos.original", { id: info.id });
      guardado = { m: r.m, bytes: desde64(r.b64), t: Date.now() };
      await IDB.poner(info.id, guardado, "bases");
    }
    this.bytes = guardado.bytes;
    if (info.tipo === "pdf") {
      const lib = await pdfjs();
      this.pdf = await lib.getDocument({ data: this.bytes.slice(0) }).promise;
    } else {
      const blob = new Blob([this.bytes], { type: guardado.m || "image/jpeg" });
      const bm = await createImageBitmap(blob, { imageOrientation: "from-image" });
      // la foto queda como JPEG (para el PDF) y como imagen para la pantalla, de 2400 px como máximo
      const k = Math.min(1, 2400 / Math.max(bm.width, bm.height));
      const c = document.createElement("canvas"); c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k);
      const cx = c.getContext("2d"); cx.fillStyle = "#fff"; cx.fillRect(0, 0, c.width, c.height); cx.drawImage(bm, 0, 0, c.width, c.height);
      this.img = c;
      this.jpeg = new Uint8Array(await (await new Promise(ok => c.toBlob(ok, "image/jpeg", .9))).arrayBuffer());
    }
    this.vista = new IntersectionObserver((ents) => ents.forEach(e => { if (e.isIntersecting) this.pedir(+e.target.dataset.i); }), { rootMargin: "900px 0px" });
  },
  // hojas iniciales: una por página del original
  async hojasIniciales() {
    if (this.img) return [{ f: "b", b: 1, w: ANCHO, h: Math.round(ANCHO * this.img.height / this.img.width * 10) / 10, s: [] }];
    const l = [];
    for (let n = 1; n <= this.pdf.numPages; n++) {
      const v = (await this.pdf.getPage(n)).getViewport({ scale: 1 });
      l.push({ f: "b", b: n, w: Math.round(v.width * 100) / 100, h: Math.round(v.height * 100) / 100, s: [] });
    }
    return l;
  },
  clave(i) { const h = hojasDom[i]; return doc.hojas[i].b + "@" + (h ? h.base.width : 0); },
  fondoDe(i) { if (this.img) return this.img; return this.cache.get(this.clave(i)) || null; },
  pedir(i) {
    const hj = doc.hojas[i];
    if (!hj || !hj.b || this.img || !this.pdf || this.fondoDe(i)) return;
    const k = this.clave(i);
    if (this.pedidos.has(k)) return;
    this.pedidos.add(k);
    this.cola = this.cola.then(async () => {
      const ahora = doc.hojas.findIndex((x, j) => x === hj && this.clave(j) === k);   // la hoja pudo moverse o cambiar de tamaño
      if (ahora < 0) return;
      const h = hojasDom[ahora], pag = await this.pdf.getPage(hj.b);
      const v1 = pag.getViewport({ scale: 1 }), vp = pag.getViewport({ scale: h.base.width / v1.width });
      const c = document.createElement("canvas"); c.width = h.base.width; c.height = h.base.height;
      await pag.render({ canvasContext: c.getContext("2d"), viewport: vp, canvas: c }).promise;
      this.cache.set(k, c);
      while (this.cache.size > 10) this.cache.delete(this.cache.keys().next().value);   // pocas páginas en memoria
      pintarHoja(ahora);
    }).catch(() => {}).finally(() => this.pedidos.delete(k));
  }
};

// PDF anotado: las páginas del original (con su texto) y los trazos encima, como vectores
async function hacerPDFAnotado() {
  const L = await pdflib();
  const out = await L.PDFDocument.create();
  let orig = null, foto = null;
  if (Base.pdf) orig = await L.PDFDocument.load(Base.bytes.slice(0), { ignoreEncryption: true });
  if (Base.jpeg) foto = await out.embedJpg(Base.jpeg);
  const usadas = doc.hojas.filter(h => h.b && orig).map(h => h.b - 1);
  const copias = usadas.length ? await out.copyPages(orig, usadas) : [];
  let c = 0;
  for (let i = 0; i < doc.hojas.length; i++) {
    const hj = doc.hojas[i], [W, H] = dims(i);
    let pag, caja = { x: 0, y: 0, width: W, height: H }, giro = 0;
    if (hj.b && orig) { pag = out.addPage(copias[c++]); caja = pag.getCropBox(); giro = ((pag.getRotation().angle % 360) + 360) % 360; }
    else {
      pag = out.addPage([W, H]);
      if (hj.b && foto) pag.drawImage(foto, { x: 0, y: 0, width: W, height: H });
      else if (hj.f === "c") {
        const col = L.rgb(.47, .63, .84);
        for (let x = CUADRO; x < W; x += CUADRO) pag.drawLine({ start: { x, y: 0 }, end: { x, y: H }, thickness: .45, color: col, opacity: .34 });
        for (let y = CUADRO; y < H; y += CUADRO) pag.drawLine({ start: { x: 0, y: H - y }, end: { x: W, y: H - y }, thickness: .45, color: col, opacity: .34 });
      }
    }
    // de la hoja en pantalla (y hacia abajo) a la página del PDF, considerando si viene girada
    const a = (vx, vy) => {
      const { x, y, width: mw, height: mh } = caja;
      if (giro === 90) return [x + vy, y + vx];
      if (giro === 180) return [x + mw - vx, y + vy];
      if (giro === 270) return [x + mw - vy, y + mh - vx];
      return [x + vx, y + mh - vy];
    };
    const ruta = (pts, cerrar) => pts.map((p, k) => { const [X, Y] = a(p[0], p[1]); return (k ? "L" : "M") + f2(X) + " " + f2(-Y); }).join(" ") + (cerrar ? " Z" : "");
    const color = (hex) => { const n = parseInt(hex.slice(1), 16); return L.rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255); };
    hj.s.filter(s => s.h === "d").forEach(s => {
      const p = puntosDe(s); if (p.length === 1) p.push([p[0][0] + .1, p[0][1]]);
      pag.drawSvgPath(ruta(p), { x: 0, y: 0, borderColor: color(s.c), borderWidth: s.w, borderOpacity: .38, borderLineCap: L.LineCapStyle.Round, blendMode: L.BlendMode.Multiply });
    });
    hj.s.filter(s => s.h !== "d").forEach(s => pag.drawSvgPath(ruta(contorno(s), true), { x: 0, y: 0, color: color(s.c) }));
  }
  return await out.save();
}

// ---------------------------------------------------------------
//  PDF (sin bibliotecas): cada trazo como figura vectorial
// ---------------------------------------------------------------
const f2 = (x) => (Math.round(x * 100) / 100).toString();
function rgb(hex) { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => f2(v / 255)).join(" "); }
function contenidoHoja(h, W, H) {
  const Y = (y) => f2(H - y);
  const l = [];
  if (h.f === "c") {
    l.push("q 0.47 0.63 0.84 RG 0.45 w /GSc gs");
    for (let x = CUADRO; x < W; x += CUADRO) l.push(`${f2(x)} 0 m ${f2(x)} ${H} l`);
    for (let y = CUADRO; y < H; y += CUADRO) l.push(`0 ${Y(y)} m ${W} ${Y(y)} l`);
    l.push("S Q");
  }
  h.s.filter(s => s.h === "d").forEach(s => {
    const p = puntosDe(s);
    l.push(`q /GSd gs ${rgb(s.c)} RG ${f2(s.w)} w 1 J 1 j ${f2(p[0][0])} ${Y(p[0][1])} m`);
    if (p.length === 1) l.push(`${f2(p[0][0] + .1)} ${Y(p[0][1])} l`);
    for (let i = 1; i < p.length; i++) l.push(`${f2(p[i][0])} ${Y(p[i][1])} l`);
    l.push("S Q");
  });
  h.s.filter(s => s.h !== "d").forEach(s => {
    const c = contorno(s);
    l.push(`${rgb(s.c)} rg ${f2(c[0][0])} ${Y(c[0][1])} m`);
    for (let i = 1; i < c.length; i++) l.push(`${f2(c[i][0])} ${Y(c[i][1])} l`);
    l.push("h f");
  });
  return l.join("\n");
}
async function comprimir(bytes) {
  if (typeof CompressionStream === "undefined") return null;
  try { const s = new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate")); return new Uint8Array(await new Response(s).arrayBuffer()); }
  catch (e) { return null; }
}
async function hacerPDF() {
  const enc = new TextEncoder(), partes = [], offs = [];
  let largo = 0;
  const add = (u8) => { partes.push(u8); largo += u8.length; };
  const txt = (s) => add(enc.encode(s));
  const obj = (n, cuerpo) => { offs[n] = largo; txt(`${n} 0 obj\n`); if (typeof cuerpo === "string") txt(cuerpo); else cuerpo(); txt("\nendobj\n"); };
  txt("%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n");
  const N = doc.hojas.length, total = 4 + 2 * N;   // objetos 0 … 3 + 2N
  const kids = doc.hojas.map((_, i) => `${4 + 2 * i} 0 R`).join(" ");
  obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
  obj(2, `<< /Type /Pages /Kids [${kids}] /Count ${N} >>`);
  obj(3, "<< /GSd << /Type /ExtGState /CA 0.38 /ca 0.38 >> /GSc << /Type /ExtGState /CA 0.34 /ca 0.34 >> >>");
  for (let i = 0; i < N; i++) {
    const [W, H] = dims(i);
    obj(4 + 2 * i, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /ExtGState 3 0 R >> /Contents ${5 + 2 * i} 0 R >>`);
    const crudo = enc.encode(contenidoHoja(doc.hojas[i], W, H));
    const comp = await comprimir(crudo);
    const datos = comp || crudo;
    obj(5 + 2 * i, () => { txt(`<< /Length ${datos.length}${comp ? " /Filter /FlateDecode" : ""} >>\nstream\n`); add(datos); txt("\nendstream"); });
  }
  const xref = largo;
  let x = `xref\n0 ${total}\n0000000000 65535 f \n`;
  for (let n = 1; n < total; n++) x += String(offs[n]).padStart(10, "0") + " 00000 n \n";
  txt(x + `trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  const out = new Uint8Array(largo); let o = 0;
  partes.forEach(p => { out.set(p, o); o += p.length; });
  return out;
}
function aBase64(u8) { let s = ""; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); }

// ---------------------------------------------------------------
//  Guardar: borrador al instante, Drive cada pocos segundos, PDF al salir
// ---------------------------------------------------------------
let sucio = false, pdfPendiente = false, guardando = null, timerGuardar = 0, renombrar = false;
const serializar = () => {
  const o = { v: doc.base ? 2 : 1, papel: "carta", hojas: doc.hojas.map(h => { const x = { f: h.f, s: h.s.map(s => { const o = { h: s.h, c: s.c, w: s.w, p: s.p }; if (s.q) o.q = 1; return o; }) }; if (h.b) x.b = h.b; if (h.w) { x.w = h.w; x.h = h.h; } return x; }) };
  if (doc.base) o.base = doc.base;
  return JSON.stringify(o);
};
function estado(t) { $("cz-estado").textContent = t; }
function cambio() {
  sucio = true; pdfPendiente = true;
  pintarBotonesHist();
  estado("Sin guardar…");
  IDB.poner(ID, { t: Date.now(), trazos: serializar(), nombre, sucio: true });
  clearTimeout(timerGuardar);
  timerGuardar = setTimeout(() => guardar(false), 4000);
}
async function guardar(conPdf) {
  if (guardando) { await guardando.catch(() => {}); if (!sucio && !(conPdf && pdfPendiente)) return; }
  clearTimeout(timerGuardar);
  const datos = { id: ID, cid: CID, nombre, trazos: serializar() };
  if (conPdf) datos.pdf = aBase64(doc.base ? await hacerPDFAnotado() : await hacerPDF());
  if (doc.base) datos.base = doc.base.id;
  if (renombrar) datos.renombrar = true;
  const eraSucio = sucio;
  sucio = false;
  estado("Guardando…");
  guardando = Nube.llamar("cuadernos.guardar", datos).then(r => {
    if (conPdf) pdfPendiente = false;
    renombrar = false;
    if (r.pdf) { pdfId = r.pdf; pintarMenuPdf(); }
    estado(sucio ? "Sin guardar…" : "Guardado ✓");
    if (!sucio) IDB.poner(ID, { t: Date.now(), trazos: datos.trazos, nombre, sucio: false });
    marcarListaVieja();
  }).catch(e => {
    sucio = sucio || eraSucio;
    estado(e.sinConexion ? "Sin conexión · guardado en el celular" : "No se pudo guardar");
    throw e;
  }).finally(() => { guardando = null; });
  return guardando;
}
function marcarListaVieja() {   // que la lista de Cuadernos se actualice al volver
  try { const a = JSON.parse(localStorage.getItem("miDiario.cuadernos.archivos") || "{}"); if (a[CID]) { a[CID].t = 0; localStorage.setItem("miDiario.cuadernos.archivos", JSON.stringify(a)); } } catch (e) {}
}
async function salir() {
  if (sucio || pdfPendiente) {
    estado("Guardando…");
    try { await guardar(true); }
    catch (e) {
      if (!confirm("No se pudo guardar en Drive ahora. Tus trazos quedaron guardados en este dispositivo y se subirán la próxima vez que abras el cuaderno. ¿Salir igual?")) return;
    }
  }
  if (history.length > 1) history.back(); else location.href = "universidad.html#cuadernos";
}
$("cz-volver").addEventListener("click", salir);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && (sucio || pdfPendiente)) guardar(true).catch(() => {}); });

// ---------------------------------------------------------------
//  Hojas y menú
// ---------------------------------------------------------------
function hojaVisible() {
  const mitad = innerHeight / 2;
  let mejor = 0, dist = Infinity;
  hojasDom.forEach((h, i) => { const r = h.el.getBoundingClientRect(); const d = r.top <= mitad && r.bottom >= mitad ? 0 : Math.min(Math.abs(r.top - mitad), Math.abs(r.bottom - mitad)); if (d < dist) { dist = d; mejor = i; } });
  return mejor;
}
function agregarHoja(despues, fondoNuevo) {
  const i = despues == null ? doc.hojas.length : despues + 1;
  const prev = doc.hojas[Math.max(0, i - 1)];
  let f = fondoNuevo || (prev ? prev.f : "c");
  if (f === "b" && prev && prev.b && !fondoNuevo) f = "c";
  // en un anotado, la hoja nueva toma el tamaño de la página anterior (vertical u horizontal)
  doc.hojas.splice(i, 0, prev && doc.base ? nuevaHoja(f, prev.w || ANCHO, prev.h || ALTO) : nuevaHoja(f));
  // los deshacer apuntan a números de hoja: se reinician al cambiar las hojas
  deshacer.length = 0; rehacer.length = 0;
  armarHojas(); cambio();
  setTimeout(() => hojasDom[i].el.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
}
$("cz-mas-hoja").addEventListener("click", () => agregarHoja(null));
let hojaMenu = 0;
function abrirMenu() {
  hojaMenu = hojaVisible();
  const esOriginal = !!doc.hojas[hojaMenu].b;
  $("cz-fondo").hidden = esOriginal;
  $("cz-op-hoja").hidden = esOriginal;
  $("cz-nueva").hidden = !esOriginal;
  document.querySelectorAll("#cz-fondo button").forEach(b => b.classList.toggle("activo", b.dataset.f === doc.hojas[hojaMenu].f));
  $("cz-menu").querySelector(".hoja-titulo").textContent = "Hoja " + (hojaMenu + 1);
  $("cz-velo").hidden = false; $("cz-menu").hidden = false;
}
function cerrarMenu() { $("cz-velo").hidden = true; $("cz-menu").hidden = true; }
function pintarMenuPdf() {
  const a = $("cz-op-pdf"); a.hidden = !pdfId; if (pdfId) a.href = "https://drive.google.com/file/d/" + pdfId + "/view";
  const o = $("cz-op-original"); o.hidden = !(doc && doc.base); if (doc && doc.base) o.href = "https://drive.google.com/file/d/" + doc.base.id + "/view";
}
$("cz-mas").addEventListener("click", abrirMenu);
$("cz-velo").addEventListener("click", cerrarMenu);
document.querySelectorAll("#cz-fondo button").forEach(b => b.addEventListener("click", () => {
  doc.hojas[hojaMenu].f = b.dataset.f; pintarHoja(hojaMenu); cambio(); cerrarMenu();
}));
$("cz-op-hoja").addEventListener("click", () => { cerrarMenu(); agregarHoja(hojaMenu); });
document.querySelectorAll("#cz-nueva button").forEach(b => b.addEventListener("click", () => { cerrarMenu(); agregarHoja(hojaMenu, b.dataset.f); }));
$("cz-op-borrar-hoja").addEventListener("click", () => {
  if (doc.hojas.length === 1) { aviso("El cuaderno necesita al menos una hoja"); return; }
  if (!confirm("¿Borrar la hoja " + (hojaMenu + 1) + " y todo lo que tiene?")) return;
  doc.hojas.splice(hojaMenu, 1);
  deshacer.length = 0; rehacer.length = 0;
  cerrarMenu(); armarHojas(); cambio();
});
function cambiarNombre() {
  const n = prompt("Nombre del cuaderno", nombre);
  if (n == null || !n.trim() || n.trim() === nombre) return;
  nombre = n.trim().slice(0, 120);
  pintarNombre(); renombrar = true; cambio();
}
function pintarNombre() { $("cz-nombre").textContent = nombre; document.title = nombre + " · Bambú"; }
$("cz-nombre").addEventListener("click", cambiarNombre);
$("cz-op-nombre").addEventListener("click", () => { cerrarMenu(); cambiarNombre(); });
$("cz-op-eliminar").addEventListener("click", async () => {
  if (!confirm("¿Eliminar «" + nombre + "»? Se mueve a la papelera de tu Drive (junto con su PDF)." + (doc && doc.base ? " El archivo original no se toca." : ""))) return;
  cerrarMenu();
  try {
    await Nube.llamar("cuadernos.borrar", { id: ID });
    await IDB.quitar(ID);
    sucio = false; pdfPendiente = false;
    marcarListaVieja();
    if (history.length > 1) history.back(); else location.href = "universidad.html#cuadernos";
  } catch (e) { aviso(e.sinConexion ? "Sin conexión. Inténtalo de nuevo." : e.message, 3500); }
});

// ---------------------------------------------------------------
//  Inicio
// ---------------------------------------------------------------
async function iniciar() {
  pintarHerr(); pintarBotonesHist(); pintarNombre();
  if (!ID) { $("cz-hojas").innerHTML = '<p class="cz-cargando">No encontré este cuaderno.</p>'; return; }
  $("cz-hojas").innerHTML = '<p class="cz-cargando">Abriendo el cuaderno…</p>';
  const borrador = await IDB.leer(ID).catch(() => null);
  let servidor = null;
  try { servidor = await Nube.llamar("cuadernos.leer", { id: ID }); } catch (e) { if (!borrador) { $("cz-hojas").innerHTML = `<p class="cz-cargando">${e.sinConexion ? "Sin conexión. Ábrelo de nuevo cuando tengas internet." : (e.message || "No se pudo abrir el cuaderno.")}</p>`; return; } }
  let trazos;
  if (borrador && borrador.sucio && (!servidor || borrador.t > servidor.t)) {   // había cambios sin subir en este dispositivo
    trazos = borrador.trazos; nombre = borrador.nombre || (servidor && servidor.n) || nombre;
    sucio = true; pdfPendiente = true;
  } else { trazos = servidor ? servidor.trazos : borrador.trazos; nombre = (servidor && servidor.n) || nombre; }
  if (servidor && servidor.pdf) { pdfId = servidor.pdf; pintarMenuPdf(); }
  try { doc = JSON.parse(trazos || "{}"); } catch (e) { doc = {}; }
  if (doc.base) {   // anotado: primero el original de fondo
    $("cz-hojas").innerHTML = '<p class="cz-cargando">Trayendo el archivo original…</p>';
    try { await Base.cargar(doc.base); }
    catch (e) { $("cz-hojas").innerHTML = `<p class="cz-cargando">${e.sinConexion ? "Sin conexión. La primera vez el original se descarga de Drive; ábrelo de nuevo cuando tengas internet." : (/desconocida/i.test(e.message || "") ? "Actualiza tu script de Google (nueva versión) para anotar archivos." : (e.message || "No pude abrir el archivo original."))}</p>`; return; }
    if (!Array.isArray(doc.hojas) || !doc.hojas.length) { doc.hojas = await Base.hojasIniciales(); sucio = true; pdfPendiente = true; }
  }
  if (!Array.isArray(doc.hojas) || !doc.hojas.length) doc.hojas = [nuevaHoja("c")];
  pintarNombre(); pintarMenuPdf();
  armarHojas();
  if (sucio) { estado("Sin guardar…"); guardar(false).catch(() => {}); } else estado("Guardado ✓");
  if (!aj.dedo && !matchMedia("(pointer: fine)").matches && !localStorage.getItem("miDiario.cuaderno.pista")) {
    const p = $("cz-pista");
    p.textContent = "Escribe con el lápiz y muévete con el dedo. Sin lápiz, toca la manito para dibujar con el dedo.";
    p.hidden = false;
    setTimeout(() => p.hidden = true, 6000);
    try { localStorage.setItem("miDiario.cuaderno.pista", "1"); } catch (e) {}
  }
}
iniciar();
