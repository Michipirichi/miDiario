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
// grosor libre de cada herramienta (en puntos de la hoja): mínimo, máximo y paso de la barra
const RANGO = { p: [0.6, 10, 0.2], d: [4, 40, 1], g: [4, 60, 1] };
const params = new URLSearchParams(location.search);
const ID = params.get("id"), CID = params.get("c");
const CLAVE_AJ = "miDiario.cuaderno.ajustes";

let doc = null, nombre = params.get("n") || "Cuaderno", pdfId = "";
let aj = Object.assign({ h: "p", c: { p: 0, d: 6 }, g: { p: 1, d: 1, g: 1 }, dedo: false }, leerJSON(CLAVE_AJ, {}));
if (!aj.gr) aj.gr = { p: GROSOR.p[aj.g.p] || 2.6, d: GROSOR.d[aj.g.d] || 16, g: GROSOR.g[aj.g.g] || 16 };   // antes eran 3 tamaños fijos
const grosor = (h) => aj.gr[h];
let zoom = 1;   // 1 = la hoja al ancho de la pantalla; se cambia pellizcando con dos dedos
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
    const img = Base.fondoDe(i) || Base.parecida(i);
    if (img) { ctx.drawImage(img, 0, 0, W, H); if (!Base.fondoDe(i)) Base.pedir(i); }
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
  const ancho = Math.round(Math.min(document.documentElement.clientWidth - 16, 860) * zoom);
  const dpr = Math.min(window.devicePixelRatio || 1, 3, 3200 / ancho);   // con mucho zoom, el lienzo no crece sin límite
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
//  Formas: si terminas un trazo y dejas el lápiz quieto un segundo, se convierte en la forma perfecta
//  (línea, flecha, círculo, óvalo, triángulo, rectángulo, cuadrado, polígonos de 5 a 8 lados, estrella y corazón)
// ---------------------------------------------------------------
const Formas = (() => {
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  function largo(l, cerrado) { let s = 0; for (let i = 1; i < l.length; i++) s += dist(l[i - 1], l[i]); if (cerrado && l.length > 1) s += dist(l[l.length - 1], l[0]); return s; }
  function rdp(l, eps) {   // simplifica una línea quedándose con las esquinas
    if (l.length < 3) return l.slice();
    const a = l[0], b = l[l.length - 1], L = dist(a, b);
    let k = -1, dm = 0;
    for (let i = 1; i < l.length - 1; i++) {
      const d = L < 1e-6 ? dist(a, l[i]) : Math.abs((b[0] - a[0]) * (a[1] - l[i][1]) - (a[0] - l[i][0]) * (b[1] - a[1])) / L;
      if (d > dm) { dm = d; k = i; }
    }
    if (dm <= eps) return [a, b];
    return rdp(l.slice(0, k + 1), eps).slice(0, -1).concat(rdp(l.slice(k), eps));
  }
  function rdpCerrado(l, eps) {   // empieza en el punto más lejano del centro, para no partir una esquina
    const c = centro(l); let k = 0, dm = -1;
    l.forEach((p, i) => { const d = dist(p, c); if (d > dm) { dm = d; k = i; } });
    const r = l.slice(k).concat(l.slice(0, k)); r.push(r[0]);
    const v = rdp(r, eps); v.pop();
    // junta vértices muy cercanos
    const out = [];
    v.forEach(p => { if (!out.length || dist(out[out.length - 1], p) > eps * 1.5) out.push(p); });
    if (out.length > 2 && dist(out[0], out[out.length - 1]) <= eps * 1.5) out.pop();
    return out;
  }
  const centro = (l) => { let x = 0, y = 0; l.forEach(p => { x += p[0]; y += p[1]; }); return [x / l.length, y / l.length]; };
  function cajaDe(l) { let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; l.forEach(p => { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }); return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 }; }
  function area(l) { let s = 0; for (let i = 0; i < l.length; i++) { const a = l[i], b = l[(i + 1) % l.length]; s += a[0] * b[1] - b[0] * a[1]; } return Math.abs(s) / 2; }
  function angulo(a, b, c) {   // ángulo interior en b (grados)
    const u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]];
    const cs = (u[0] * v[0] + u[1] * v[1]) / ((Math.hypot(...u) * Math.hypot(...v)) || 1);
    return Math.acos(Math.max(-1, Math.min(1, cs))) * 180 / Math.PI;
  }
  // ---- dibujar formas perfectas como lista de puntos ----
  function muestrear(vs, cerrado, paso) {
    const out = [], n = vs.length, segs = cerrado ? n : n - 1;
    for (let i = 0; i < segs; i++) {
      const a = vs[i], b = vs[(i + 1) % n], L = dist(a, b), m = Math.max(1, Math.ceil(L / paso));
      for (let k = 0; k < m; k++) out.push([a[0] + (b[0] - a[0]) * k / m, a[1] + (b[1] - a[1]) * k / m]);
    }
    out.push(cerrado ? vs[0].slice() : vs[n - 1].slice());
    return out;
  }
  function elipse(cx, cy, rx, ry, rot) {
    const n = Math.max(48, Math.round((rx + ry) * .6)), l = [], c = Math.cos(rot || 0), s = Math.sin(rot || 0);
    for (let k = 0; k <= n; k++) { const t = k / n * Math.PI * 2 - Math.PI / 2, x = rx * Math.cos(t), y = ry * Math.sin(t); l.push([cx + x * c - y * s, cy + x * s + y * c]); }
    return l;
  }
  function regular(cx, cy, r, n, rot) { const v = []; for (let k = 0; k < n; k++) { const t = rot + k / n * Math.PI * 2; v.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); } return v; }
  function estrella(cx, cy, R, r, n, rot) { const v = []; for (let k = 0; k < n * 2; k++) { const t = rot + k / (n * 2) * Math.PI * 2, rr = k % 2 ? r : R; v.push([cx + rr * Math.cos(t), cy + rr * Math.sin(t)]); } return v; }
  function corazon(b) {   // corazón clásico dentro de la caja
    const l = [], n = 90;
    for (let k = 0; k <= n; k++) {
      const t = k / n * Math.PI * 2;
      const x = 16 * Math.pow(Math.sin(t), 3), y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      l.push([x, y]);
    }
    const c = cajaDe(l);
    return l.map(p => [b.x0 + (p[0] - c.x0) / c.w * b.w, b.y0 + (p[1] - c.y0) / c.h * b.h]);
  }
  function cruzado(v) {   // ¿algún lado del polígono cruza a otro?
    const n = v.length, cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue;
      const a = v[i], b = v[(i + 1) % n], c = v[j], d = v[(j + 1) % n];
      if (cr(a, b, c) * cr(a, b, d) < 0 && cr(c, d, a) * cr(c, d, b) < 0) return true;
    }
    return false;
  }
  // ---- reconocer ----
  function reconocer(pts) {
    // fuera el temblor del final (el segundo que dejaste el lápiz quieto)
    const ult = pts[pts.length - 1];
    let e = pts.length - 1; while (e > 1 && dist(pts[e - 1], ult) < 4) e--;
    pts = pts.slice(0, e + 1);
    if (pts.length < 4) return null;
    const b = cajaDe(pts), diag = Math.hypot(b.w, b.h);
    if (diag < 8) return null;
    const L = largo(pts), ini = pts[0], fin = pts[pts.length - 1];
    let cerrado = dist(ini, fin) < Math.max(12, .22 * diag) && L > 1.8 * diag;
    if (!cerrado && L > 1.8 * diag) {   // el final se pasó del comienzo: se corta lo que sobra
      let j = -1, dm = Infinity, acc = 0;
      for (let i = 1; i < pts.length && acc < .3 * L; i++) { acc += dist(pts[i - 1], pts[i]); const d = dist(pts[i], fin); if (d < dm) { dm = d; j = i; } }
      if (dm < Math.max(12, .15 * diag)) { pts = pts.slice(j); cerrado = true; }
    }
    if (!cerrado) {
      if (dist(ini, fin) / L > .9) return { n: "Línea", p: muestrear([ini, fin], false, 3) };
      // flecha: un trazo largo y después la punta dibujada cerca de su extremo
      const v = rdp(pts, .06 * diag);
      if (v.length >= 4) {
        let k = 1, best = 0;
        for (let i = 1; i < v.length; i++) { const d = dist(v[i - 1], v[i]); if (d > best) { best = d; k = i; } }
        if (k === 1) {
          const tip = v[1], cola = v[0], resto = v.slice(2);
          if (resto.every(p => dist(p, tip) < .5 * best)) {
            const ang = Math.atan2(tip[1] - cola[1], tip[0] - cola[0]), lp = Math.min(.3 * best, Math.max(...resto.map(p => dist(p, tip))) * 1.1);
            const ba = [tip[0] - lp * Math.cos(ang - .45), tip[1] - lp * Math.sin(ang - .45)], bb = [tip[0] - lp * Math.cos(ang + .45), tip[1] - lp * Math.sin(ang + .45)];
            return { n: "Flecha", p: muestrear([cola, tip, ba], false, 3).concat(muestrear([tip, bb], false, 3)) };
          }
        }
      }
      return null;
    }
    const cuerpo = pts.slice();
    const c = centro(cuerpo), A = area(cuerpo), lleno = A / (b.w * b.h || 1);
    // corazón: muesca arriba al centro y punta abajo al centro
    {
      const cx = b.x0 + b.w / 2, banda = b.w * .05;
      const arriba = cuerpo.filter(p => Math.abs(p[0] - cx) < banda && p[1] < b.y0 + b.h * .5);
      const abajo = cuerpo.reduce((m, p) => p[1] > m[1] ? p : m, cuerpo[0]);
      const lobI = cuerpo.filter(p => p[0] < cx - b.w * .15).reduce((m, p) => Math.min(m, p[1]), Infinity);
      const lobD = cuerpo.filter(p => p[0] > cx + b.w * .15).reduce((m, p) => Math.min(m, p[1]), Infinity);
      if (arriba.length) {
        const muesca = Math.min(...arriba.map(p => p[1]));
        if (muesca - b.y0 > b.h * .08 && Math.abs(lobI - lobD) < b.h * .2 && muesca - Math.max(lobI, lobD) > b.h * .07 && Math.abs(abajo[0] - cx) < b.w * .2 && lleno > .45 && lleno < .8)
          return { n: "Corazón", p: corazon(b) };
      }
    }
    // óvalo o círculo: los puntos quedan a la misma «distancia relativa» del centro
    const ec = [b.x0 + b.w / 2, b.y0 + b.h / 2], rx = b.w / 2, ry = b.h / 2;
    const dev = cuerpo.reduce((s, p) => s + Math.abs(Math.hypot((p[0] - ec[0]) / rx, (p[1] - ec[1]) / ry) - 1), 0) / cuerpo.length;
    let v = rdpCerrado(cuerpo, .07 * diag);
    // quita «esquinas» que en realidad son casi rectas
    for (let k = 0; k < 3 && v.length > 3; k++) v = v.filter((p, i) => angulo(v[(i - 1 + v.length) % v.length], p, v[(i + 1) % v.length]) < 160);
    // ¿se parece más a una elipse o al polígono de sus esquinas?
    const rm = (rx + ry) / 2, errEl = dev * rm;
    const aSeg = (p, a, b2) => { const dx = b2[0] - a[0], dy = b2[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / ((dx * dx + dy * dy) || 1))); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
    const errPol = v.length >= 3 ? cuerpo.reduce((s2, p) => s2 + Math.min(...v.map((a, i) => aSeg(p, a, v[(i + 1) % v.length]))), 0) / cuerpo.length : Infinity;
    if (dev < .14 && errEl < errPol * (v.length >= 7 ? 2.8 : v.length === 6 ? 1.5 : 1) && lleno > .66) {
      if (Math.max(rx, ry) / Math.min(rx, ry) < 1.2) { const r = (rx + ry) / 2; return { n: "Círculo", p: elipse(ec[0], ec[1], r, r) }; }
      return { n: "Óvalo", p: elipse(ec[0], ec[1], rx, ry) };
    }
    if (errPol > .06 * diag || cruzado(v)) return null;   // no calza con ninguna forma (o se cruza): queda como lo dibujaste
    // estrella: los vértices alternan lejos y cerca del centro
    if (v.length >= 8 && v.length % 2 === 0) {
      const rs = v.map(p => dist(p, c)), par = rs.filter((r, i) => i % 2 === 0), impar = rs.filter((r, i) => i % 2 === 1);
      const [ext, int] = Math.min(...par) > Math.max(...impar) ? [par, impar] : Math.min(...impar) > Math.max(...par) ? [impar, par] : [null, null];
      if (ext && ext.length >= 4 && ext.length <= 8) {
        const R = ext.reduce((a, b2) => a + b2, 0) / ext.length, r = int.reduce((a, b2) => a + b2, 0) / int.length;
        const vi = v[rs.indexOf(Math.max(...ext))], rot = Math.atan2(vi[1] - c[1], vi[0] - c[0]);
        return { n: "Estrella", p: muestrear(estrella(c[0], c[1], R, r, ext.length, rot), true, 3) };
      }
    }
    if (v.length === 3) return { n: "Triángulo", p: muestrear(v, true, 3) };
    if (v.length === 4) {
      const ang = v.map((p, i) => angulo(v[(i + 3) % 4], p, v[(i + 1) % 4]));
      if (ang.every(a => Math.abs(a - 90) < 22)) {   // rectángulo, con el giro del primer lado
        const t = Math.atan2(v[1][1] - v[0][1], v[1][0] - v[0][0]), t2 = Math.round(t / (Math.PI / 2)) * (Math.PI / 2);
        const giro = Math.abs(t - t2) < .14 ? t2 : t, cs = Math.cos(-giro), sn = Math.sin(-giro);
        const loc = cuerpo.map(p => [(p[0] - c[0]) * cs - (p[1] - c[1]) * sn, (p[0] - c[0]) * sn + (p[1] - c[1]) * cs]);
        const lb = cajaDe(loc); let w = lb.w, h = lb.h, mx = (lb.x0 + lb.x1) / 2, my = (lb.y0 + lb.y1) / 2;
        let n = "Rectángulo";
        if (Math.max(w, h) / Math.min(w, h) < 1.15) { w = h = (w + h) / 2; n = "Cuadrado"; }
        const cs2 = Math.cos(giro), sn2 = Math.sin(giro);
        const vs = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([x, y]) => [c[0] + (x + mx) * cs2 - (y + my) * sn2, c[1] + (x + mx) * sn2 + (y + my) * cs2]);
        return { n, p: muestrear(vs, true, 3) };
      }
      return { n: "Polígono", p: muestrear(v, true, 3) };
    }
    if (v.length >= 5 && v.length <= 8) {
      const rs = v.map(p => dist(p, c)), m = rs.reduce((a, b2) => a + b2, 0) / rs.length;
      if (rs.every(r => Math.abs(r - m) < .22 * m)) {   // casi regular: lo deja parejo
        const rot = Math.atan2(v[0][1] - c[1], v[0][0] - c[0]);
        return { n: ["", "", "", "", "", "Pentágono", "Hexágono", "Heptágono", "Octágono"][v.length], p: muestrear(regular(c[0], c[1], m, v.length, rot), true, 3) };
      }
      return { n: "Polígono", p: muestrear(v, true, 3) };
    }
    return null;
  }
  return { reconocer };
})();

// ---------------------------------------------------------------
//  Lápiz, destacador, goma y desplazamiento con el dedo
// ---------------------------------------------------------------
let trazo = null, borrando = null, punteroTrazo = null, vioLapiz = false;
// Espera de un segundo con el lápiz quieto al final del trazo → forma perfecta
let esperaForma = 0;
function vigilarQuieto(e, i) {
  if (!trazo || trazo.forma) return;
  const [x, y] = aHoja(e, i);
  if (trazo.ancla && Math.hypot(x - trazo.ancla[0], y - trazo.ancla[1]) < 3) return;   // sigue quieto: la cuenta sigue
  trazo.ancla = [x, y];
  clearTimeout(esperaForma);
  const t = trazo;
  esperaForma = setTimeout(() => {
    if (trazo !== t || t.forma || t.p.length < 12) return;
    const pts = []; for (let k = 0; k < t.p.length; k += 3) pts.push([t.p[k], t.p[k + 1]]);
    const r = Formas.reconocer(pts);
    if (!r) return;
    t.p.length = 0;
    const q = r.p.slice();
    if (q.length > 3 && Math.hypot(q[0][0] - q[q.length - 1][0], q[0][1] - q[q.length - 1][1]) < 1) q.push(q[1], q[2]);   // forma cerrada: que la unión no se note
    q.forEach(p => t.p.push(r1(p[0]), r1(p[1]), .5));
    t.forma = true;
    pedirVivo();
    aviso(r.n, 900);
  }, 1000);
}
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

// Goma de área: corta solo el pedazo de tinta que toca el círculo (el resto del trazo queda en uno o más trazos)
function borrarArea(x, y, i, rad) {
  const s = doc.hojas[i].s, A = borrando.area;
  let cambio_ = false;
  for (let k = s.length - 1; k >= 0; k--) {
    const t = s[k], c = caja(t), R = rad + t.w / 2;
    if (x < c[0] - rad || x > c[2] + rad || y < c[1] - rad || y > c[3] + rad) continue;
    // puntos más juntos que el círculo, para no saltarse un tramo largo
    const paso = Math.max(.5, R / 3), d = [];
    for (let j = 0; j < t.p.length; j += 3) {
      if (j) {
        const x0 = t.p[j - 3], y0 = t.p[j - 2], p0 = t.p[j - 1], L = Math.hypot(t.p[j] - x0, t.p[j + 1] - y0), n = Math.floor(L / paso);
        for (let m = 1; m <= n; m++) { const f = m / (n + 1); d.push(r1(x0 + (t.p[j] - x0) * f), r1(y0 + (t.p[j + 1] - y0) * f), Math.round((p0 + (t.p[j + 2] - p0) * f) * 100) / 100); }
      }
      d.push(t.p[j], t.p[j + 1], t.p[j + 2]);
    }
    const tramos = []; let cur = [], toca = false;
    for (let j = 0; j < d.length; j += 3) {
      if (Math.hypot(d[j] - x, d[j + 1] - y) <= R) { toca = true; if (cur.length) { tramos.push(cur); cur = []; } }
      else cur.push(d[j], d[j + 1], d[j + 2]);
    }
    if (!toca) continue;
    if (cur.length) tramos.push(cur);
    const piezas = tramos.filter(p => p.length >= 6).map(p => { const n = Object.assign({}, t, { p }); delete n._caja; return n; });
    s.splice(k, 1, ...piezas);
    if (A.creados.has(t)) A.creados.delete(t); else A.quitados.push([i, k, t]);
    piezas.forEach(p => A.creados.add(p));
    A.hojas.add(i); cambio_ = true;
  }
  if (cambio_) pintarHoja(i);
}
function empezarBorrado() {
  borrando = [];
  if (aj.gm === "area") borrando.area = { creados: new Set(), quitados: [], hojas: new Set() };
}
function cerrarBorrado() {
  if (!borrando) return;
  const A = borrando.area;
  if (A) {
    if (A.quitados.length) {
      const pone = [];
      A.hojas.forEach(i => doc.hojas[i].s.forEach(t => { if (A.creados.has(t)) pone.push([i, t]); }));
      deshacer.push({ t: "area", l: A.quitados, pone }); rehacer.length = 0; cambio();
    }
  } else if (borrando.length) { deshacer.push({ t: "borrar", l: borrando }); rehacer.length = 0; cambio(); }
  borrando = null;
}
function borrarEn(e, i) {
  const [x, y] = aHoja(e, i);
  const rad = grosor("g") / 2;
  if (borrando.area) { borrarArea(x, y, i, rad); return; }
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
// aro que muestra el tamaño de la goma bajo la punta
const aro = document.createElement("div"); aro.className = "cz-aro"; aro.hidden = true; document.body.appendChild(aro);
function moverAro(e, i) {
  if (!hojasDom[i]) return;
  const d = grosor("g") * hojasDom[i].el.getBoundingClientRect().width / dims(i)[0];
  aro.style.width = aro.style.height = d + "px";
  aro.style.transform = `translate(${e.clientX - d / 2}px, ${e.clientY - d / 2}px)`;
  aro.hidden = false;
}
// En Chrome con el S Pen, apretar el botón suele no mandar «pointerdown» (Chrome lo toma como selección):
// por eso también se mira el botón mientras el lápiz flota sobre la hoja, y se puede empezar a borrar
// con solo mover el lápiz apoyado y el botón apretado.
let botonFlotando = false;
// En la tablet de Michi (Chrome + S Pen), con el botón apretado llegan movimientos con buttons=1 y presión 0
// (sin pointerdown); escribiendo normal siempre hay presión. Eso marca «botón apretado».
const conBotonPen = (e) => (e.buttons & 34) !== 0;
const botonGoma = (e) => e.pointerType === "pen" && ((e.buttons & 34) !== 0 || (e.type === "pointerdown" && botonFlotando));
let gomaImplicita = false;

const hojasEl = $("cz-hojas");
// ---------- Zoom: pellizcar con dos dedos ----------
const toques = new Map(), ignorados = new Set();
let pell = null, tipoTrazo = "";
const ZMIN = 1, ZMAX = 3;
function cortarConDedo() {   // un dedo que ya estaba dibujando o borrando deja de hacerlo al pellizcar
  if (tipoTrazo !== "touch") return;
  if (trazo) { const h = hojasDom[trazo.hoja], c = h.vivo.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, h.vivo.width, h.vivo.height); trazo = null; }
  cerrarBorrado();
  aro.hidden = true; punteroTrazo = null;
}
hojasEl.addEventListener("pointerdown", (e) => {
  if (e.pointerType !== "touch") return;
  if (pell) { ignorados.add(e.pointerId); e.stopImmediatePropagation(); return; }
  toques.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (toques.size !== 2 || (punteroTrazo != null && tipoTrazo === "pen")) return;   // con el lápiz escribiendo, los dedos son la palma
  e.stopImmediatePropagation();
  arrastre = null; if (inercia) { cancelAnimationFrame(inercia); inercia = 0; }
  cortarConDedo();
  const [a, b] = [...toques.values()];
  const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  let k = hojasDom.findIndex(h => { const r = h.el.getBoundingClientRect(); return m.y >= r.top && m.y <= r.bottom + 14; });
  if (k < 0) k = 0;
  const r = hojasDom[k].el.getBoundingClientRect(), rc = hojasEl.getBoundingClientRect();
  pell = { ids: [...toques.keys()], d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, m0: m, m, z0: zoom, z: zoom, k, fx: (m.x - r.left) / r.width, fy: (m.y - r.top) / r.height };
  hojasEl.style.transformOrigin = `${m.x - rc.left}px ${m.y - rc.top}px`;
}, true);
hojasEl.addEventListener("pointermove", (e) => {
  if (e.pointerType !== "touch") return;
  if (ignorados.has(e.pointerId)) { e.stopImmediatePropagation(); return; }
  if (toques.has(e.pointerId)) toques.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (!pell) return;
  e.stopImmediatePropagation();
  const [a, b] = pell.ids.map(id => toques.get(id));
  if (!a || !b) return;
  pell.z = Math.min(ZMAX, Math.max(ZMIN, pell.z0 * Math.hypot(a.x - b.x, a.y - b.y) / pell.d0));
  pell.m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  hojasEl.style.transform = `translate(${pell.m.x - pell.m0.x}px, ${pell.m.y - pell.m0.y}px) scale(${pell.z / pell.z0})`;
}, true);
function soltarToque(e) {
  if (e.pointerType !== "touch") return;
  toques.delete(e.pointerId);
  if (ignorados.delete(e.pointerId)) { e.stopImmediatePropagation(); return; }
  if (!pell) return;
  e.stopImmediatePropagation();
  const p = pell; pell = null;
  p.ids.forEach(id => { if (id !== e.pointerId && toques.has(id)) ignorados.add(id); });   // el otro dedo no empieza a mover ni a rayar
  hojasEl.style.transform = ""; hojasEl.style.transformOrigin = "";
  const cambia = Math.abs(p.z - zoom) > .01;
  zoom = Math.abs(p.z - 1) < .06 ? 1 : p.z;
  if (cambia) medir();
  const r = hojasDom[p.k].el.getBoundingClientRect();
  window.scrollBy(r.left + p.fx * r.width - p.m.x, r.top + p.fy * r.height - p.m.y);
  if (cambia) aviso(Math.round(zoom * 100) + " %", 900);
}
hojasEl.addEventListener("pointerup", soltarToque, true);
hojasEl.addEventListener("pointercancel", soltarToque, true);

hojasEl.addEventListener("pointerdown", (e) => {
  const el = e.target.closest(".cz-hoja");
  if (!el) {   // entre hojas o a los lados: el dedo mueve
    if (e.pointerType === "touch" && !trazo && !borrando) { inercia = 0; arrastre = { id: e.pointerId, y: e.clientY, x: e.clientX, t: performance.now(), v: 0, vx: 0 }; }
    return;
  }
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
  punteroTrazo = e.pointerId; tipoTrazo = e.pointerType;
  recienCerrado = null;
  if (aj.h === "g" || botonGoma(e)) { empezarBorrado(); borrarEn(e, i); moverAro(e, i); return; }
  const s = { h: aj.h, c: COLORES[aj.c[aj.h]], w: grosor(aj.h), p: [] };
  if (aj.h === "p" && e.pointerType === "pen" && aj.presion !== false) s.q = 1;
  trazo = { hoja: i, s, q: !!s.q };
  trazo.p = s.p;
  agregarPunto(e, i);
  vigilarQuieto(e, i);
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
  if (e.pointerType === "pen" && punteroTrazo == null) {
    botonFlotando = conBotonPen(e);
    const el = e.target.closest(".cz-hoja");
    if (botonFlotando && el && !(e.pressure > 0)) { moverAro(e, +el.dataset.i); return; }   // flotando con el botón: solo muestra dónde borraría
    aro.hidden = true;
    if (botonFlotando && el) {   // lápiz apoyado con el botón, sin «pointerdown»: empieza a borrar
      punteroTrazo = e.pointerId; tipoTrazo = "pen"; gomaImplicita = true; recienCerrado = null;
      empezarBorrado(); borrarEn(e, +el.dataset.i); moverAro(e, +el.dataset.i);
    }
    return;
  }
  if (e.pointerId !== punteroTrazo) return;
  if (gomaImplicita && (!conBotonPen(e) || !(e.pressure > 0))) { terminar(e); return; }   // soltó el botón o levantó el lápiz
  const i = trazo ? trazo.hoja : +e.target.closest(".cz-hoja")?.dataset.i;
  let evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
  if (!evs.length) evs = [e];
  if (borrando) { evs.forEach(ev => borrarEn(ev, Number.isFinite(i) ? i : 0)); moverAro(e, Number.isFinite(i) ? i : 0); return; }
  if (!trazo) return;
  if (botonGoma(e)) {
    const hoja = trazo.hoja;
    recienCerrado = trazo.s;
    cerrarTrazo();
    empezarBorrado();
    evs.forEach(ev => borrarEn(ev, hoja));
    moverAro(e, hoja);
    return;
  }
  if (trazo.forma) return;   // ya es una forma: queda así hasta que levantes el lápiz
  evs.forEach(ev => agregarPunto(ev, trazo.hoja));
  vigilarQuieto(e, trazo.hoja);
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
  if (e.pointerType === "pen") botonFlotando = false;
  if (e.pointerId !== punteroTrazo) return;
  punteroTrazo = null; gomaImplicita = false;
  aro.hidden = true;
  if (borrando) { cerrarBorrado(); return; }
  cerrarTrazo();
}
function cerrarTrazo() {
  clearTimeout(esperaForma);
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
hojasEl.addEventListener("pointerleave", (e) => { if (e.pointerType === "pen") botonFlotando = false; if (gomaImplicita) terminar(e); });
// que Chrome no seleccione nada al usar el botón del lápiz
document.addEventListener("selectstart", (e) => { if (e.target.closest && e.target.closest(".cz-hojas")) e.preventDefault(); });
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
  } else if (op.t === "area") {   // goma de área: cambia los trazos originales por los pedazos que quedaron
    const hojas = new Set();
    const quitar = (i, t) => { const k = doc.hojas[i].s.indexOf(t); if (k >= 0) doc.hojas[i].s.splice(k, 1); hojas.add(i); };
    if (revertir) {
      op.pone.forEach(([i, t]) => quitar(i, t));
      op.l.slice().reverse().forEach(([i, k, t]) => { doc.hojas[i].s.splice(Math.min(k, doc.hojas[i].s.length), 0, t); hojas.add(i); });
    } else {
      op.l.forEach(([i, , t]) => quitar(i, t));
      op.pone.forEach(([i, t]) => { doc.hojas[i].s.push(t); hojas.add(i); });
    }
    hojas.forEach(pintarHoja);
  }
}
$("cz-deshacer").addEventListener("click", () => { const op = deshacer.pop(); if (!op) return; aplicar(op, true); rehacer.push(op); cambio(); });
$("cz-rehacer").addEventListener("click", () => { const op = rehacer.pop(); if (!op) return; aplicar(op, false); deshacer.push(op); cambio(); });
function pintarBotonesHist() { $("cz-deshacer").disabled = !deshacer.length; $("cz-rehacer").disabled = !rehacer.length; }

// ---------- Herramientas ----------
function pintarHerr() {
  document.querySelectorAll(".cz-h").forEach(b => b.classList.toggle("activo", b.dataset.h === aj.h));
  const bg = document.querySelector(".cz-h[data-h='g']");   // goma de área: un circulito punteado en el ícono
  let marca = bg.querySelector(".cz-h-area");
  if (aj.gm === "area" && !marca) { marca = document.createElement("i"); marca.className = "cz-h-area"; bg.appendChild(marca); }
  if (aj.gm !== "area" && marca) marca.remove();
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
  const b = document.createElement("button");
  b.className = "cz-g-btn"; b.id = "cz-g-btn"; b.setAttribute("aria-label", "Grosor");
  const [mn, mx] = RANGO[aj.h], d = 4 + 12 * (grosor(aj.h) - mn) / (mx - mn);
  b.innerHTML = `<i style="width:${d}px;height:${d}px"></i>${fmtGrosor(aj.h)}`;
  b.addEventListener("click", (ev) => { ev.stopPropagation(); abrirGrosor(); });
  gr.appendChild(b);
  $("cz-dedo").setAttribute("aria-pressed", aj.dedo ? "true" : "false");
}
document.querySelectorAll(".cz-h").forEach(b => b.addEventListener("click", (ev) => {
  if (aj.h === b.dataset.h) { ev.stopPropagation(); abrirGrosor(); return; }   // tocar otra vez la herramienta abre su grosor (y la presión, en el lápiz)
  aj.h = b.dataset.h; guardarAj(); cerrarGrosor(); pintarHerr();
}));

// ---------- Grosor: barra deslizante con vista previa del trazo ----------
const fmtGrosor = (h) => { const v = grosor(h); return (v < 10 ? v.toFixed(1).replace(".", ",") : Math.round(v)) + ""; };
let popG = null;
function cerrarGrosor() { if (popG) { popG.remove(); popG = null; } }
function vistaGrosor(cv) {
  const r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
  cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
  // misma escala que la hoja en pantalla, para que el trazo se vea del tamaño que va a quedar
  const k = hojasDom[0] ? hojasDom[0].el.getBoundingClientRect().width / dims(0)[0] : 1;
  const ctx = cv.getContext("2d"), W = r.width / k, H = r.height / k;
  ctx.setTransform(dpr * k, 0, 0, dpr * k, 0, 0);
  ctx.clearRect(0, 0, W, H);
  if (aj.h === "g") {   // la goma: un círculo de su tamaño real en la hoja
    ctx.strokeStyle = "rgba(60,55,70,.6)"; ctx.lineWidth = 1 / k; ctx.fillStyle = "rgba(200,190,205,.25)";
    ctx.beginPath(); ctx.arc(W / 2, H / 2, grosor("g") / 2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    return;
  }
  const s = { h: aj.h, c: COLORES[aj.c[aj.h]], w: grosor(aj.h), q: aj.h === "p" && aj.presion !== false ? 1 : 0, p: [] };
  for (let t = 0; t <= 40; t++) { const x = W * .1 + W * .8 * t / 40; s.p.push(x, H / 2 + Math.sin(t / 40 * Math.PI * 2) * H * .18, .35 + .5 * Math.sin(t / 40 * Math.PI)); }
  dibujarTrazo(ctx, s);
}
function abrirGrosor() {
  if (popG) { cerrarGrosor(); return; }
  const h = aj.h, [mn, mx, paso] = RANGO[h];
  popG = document.createElement("div"); popG.className = "cz-g-pop";
  popG.innerHTML = `<canvas></canvas><input type="range" min="${mn}" max="${mx}" step="${paso}" value="${grosor(h)}" aria-label="Grosor"><div class="cz-g-fila"><span>Fino</span><b id="cz-g-val"></b><span>Grueso</span></div>${h === "g" ? `<div class="cz-g-modo"><span>Borrar</span><div class="cz-seg"><button data-gm="trazo" class="${aj.gm !== "area" ? "activo" : ""}">Trazo completo</button><button data-gm="area" class="${aj.gm === "area" ? "activo" : ""}">Solo lo que toca</button></div></div>` : ""}${h === "p" ? `<label class="cz-g-pres"><span>Presión del lápiz<small>El trazo se engrosa cuanto más aprietas</small></span><input type="checkbox" id="cz-g-pres" ${aj.presion !== false ? "checked" : ""}><i></i></label>` : ""}`;
  document.body.appendChild(popG);
  const bt = $("cz-g-btn").getBoundingClientRect();
  popG.style.top = (bt.bottom + 8) + "px";
  popG.style.left = Math.max(8, Math.min(window.innerWidth - popG.offsetWidth - 8, bt.left + bt.width / 2 - popG.offsetWidth / 2)) + "px";
  const cv = popG.querySelector("canvas"), inp = popG.querySelector("input");
  const pintar = () => { $("cz-g-val").textContent = fmtGrosor(h); vistaGrosor(cv); };
  inp.addEventListener("input", () => { aj.gr[h] = +inp.value; pintar(); const b = $("cz-g-btn"); const d = 4 + 12 * (grosor(h) - mn) / (mx - mn); b.innerHTML = `<i style="width:${d}px;height:${d}px"></i>${fmtGrosor(h)}`; });
  inp.addEventListener("change", guardarAj);
  popG.querySelectorAll("[data-gm]").forEach(b => b.addEventListener("click", () => {
    aj.gm = b.dataset.gm; guardarAj();
    popG.querySelectorAll("[data-gm]").forEach(x => x.classList.toggle("activo", x === b));
    pintarHerr();
  }));
  const pres = popG.querySelector("#cz-g-pres");
  if (pres) pres.addEventListener("change", () => { aj.presion = pres.checked; guardarAj(); pintar(); aviso(pres.checked ? "Presión activada" : "Presión desactivada: trazo parejo", 1500); });
  popG.addEventListener("pointerdown", (ev) => ev.stopPropagation());
  pintar();
}
document.addEventListener("pointerdown", () => cerrarGrosor());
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
  parecida(i) { const b = doc.hojas[i].b + "@"; for (const [k, c] of this.cache) if (k.startsWith(b)) return c; return null; },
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
