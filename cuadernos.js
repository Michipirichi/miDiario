// ===== Cuadernos: carpetas de Google Drive vinculadas a tus ramos (o sueltas) =====
// La app solo las lee: muestra sus archivos (lo más nuevo primero, sin las copias
// «(1)» repetidas) y los abre en Drive. Se usa en Universidad y en Trabajo.
const Cuadernos = (() => {
  const CLAVE = "miDiario.cuadernos", CLAVE_ARCH = "miDiario.cuadernos.archivos";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const guardarLS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  let datos = leer(CLAVE, { regs: {}, pend: {} });          // regs: id → { sec, g (ramo o ""), cid, n, t }
  let archivos = leer(CLAVE_ARCH, {});                     // cid → { n, archivos: [...], t } o { error }
  let op = null, cont = null, grupoAbierto = null;          // op: { sec, grupos(), titulo(k) }

  const vivos = () => Object.entries(datos.regs).filter(([, r]) => r && !r.borrado && r.sec === op.sec);
  const deGrupo = (g) => vivos().filter(([, r]) => (r.g || "") === g);
  function guardar() { guardarLS(CLAVE, datos); }
  function poner(id, r) {
    r.t = Date.now();
    datos.regs[id] = r;
    datos.pend[id] = r;
    guardar();
    sincronizar();
  }

  // ---------- Nube ----------
  const conectado = () => typeof Nube !== "undefined" && Nube.activa && Nube.activa();
  let sincronizando = false;
  async function sincronizar() {
    if (!conectado() || sincronizando) return;
    sincronizando = true;
    const enviados = Object.assign({}, datos.pend);
    try {
      const r = await Nube.llamar("cuadernos.sincronizar", { regs: enviados });
      Object.keys(enviados).forEach(id => { if (datos.pend[id] && datos.pend[id].t === enviados[id].t) delete datos.pend[id]; });
      Object.entries(r.regs || {}).forEach(([id, x]) => { if (!datos.pend[id]) datos.regs[id] = x; });
      guardar();
      await actualizarArchivos();
    } catch (e) {
      if (/desconocida/i.test(e.message || "")) avisar("Actualiza tu script de Google (nueva versión) para usar Cuadernos");
    } finally { sincronizando = false; }
  }
  async function actualizarArchivos(soloCid) {
    if (!conectado() || !op) return;
    const ids = soloCid ? [soloCid] : [...new Set(vivos().map(([, r]) => r.cid))];
    if (!ids.length) { pintar(); return; }
    estado(true);
    try {
      const r = await Nube.llamar("cuadernos.archivos", { ids });
      Object.entries(r.carpetas || {}).forEach(([cid, x]) => { x.t = Date.now(); archivos[cid] = x; });
      guardarLS(CLAVE_ARCH, archivos);
    } catch (e) {}
    estado(false);
    pintar();
  }
  function estado(cargando) { const e = cont && cont.querySelector(".cu-cargando"); if (e) e.hidden = !cargando; }
  function avisar(t) {
    let a = $("cu-aviso");
    if (!a) { a = document.createElement("div"); a.id = "cu-aviso"; a.className = "cu-aviso"; document.body.appendChild(a); }
    a.textContent = t; a.classList.add("ver");
    clearTimeout(a._t); a._t = setTimeout(() => a.classList.remove("ver"), 3000);
  }

  // ---------- Formato ----------
  function fechaCorta(t) {
    const d = new Date(t), hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    const dias = Math.floor((hoy - new Date(d).setHours(0, 0, 0, 0)) / 86400000);
    if (dias <= 0) return "hoy, " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
    if (dias === 1) return "ayer";
    return d.toLocaleDateString("es-CL", { day: "numeric", month: "short", year: d.getFullYear() === hoy.getFullYear() ? undefined : "numeric" });
  }
  function tipoDe(m, n) {
    m = m || ""; n = (n || "").toLowerCase();
    if (m === "carpeta") return ["📁", "carpeta"];
    if (m === "cuaderno") return ["✎", "cuaderno"];
    if (/pdf/.test(m) || n.endsWith(".pdf")) return ["PDF", "pdf"];
    if (/image\//.test(m)) return ["IMG", "img"];
    if (/video\//.test(m)) return ["VID", "vid"];
    if (/audio\//.test(m)) return ["AUD", "vid"];
    if (/spreadsheet|excel|csv/.test(m)) return ["XLS", "xls"];
    if (/presentation|powerpoint/.test(m)) return ["PPT", "ppt"];
    if (/document|word|msword|text\//.test(m)) return ["DOC", "doc"];
    return [(n.split(".").pop() || "ARCH").slice(0, 4).toUpperCase(), "otro"];
  }
  const sinExt = (n) => String(n || "").replace(/\s*\(\d+\)(?=\.[^.]+$|$)/, "").replace(/\.(pdf|jpe?g|png|docx?|xlsx?|pptx?|sdocx)$/i, "");

  // ---------- Pantallas ----------
  function resumen(lista, suelta) {
    if (!lista.length) return "";
    let n = 0, ult = 0, err = false;
    lista.forEach(([, r]) => { const a = archivos[r.cid]; if (!a) return; if (a.error) err = true; (a.archivos || []).forEach(x => { if (x.m !== "carpeta") { n++; ult = Math.max(ult, x.t); } }); });
    return (suelta ? "" : `${lista.length} carpeta${lista.length === 1 ? "" : "s"} · `) + `${n} archivo${n === 1 ? "" : "s"}` + (ult ? " · " + fechaCorta(ult) : "") + (err ? " · ⚠️" : "");
  }
  function pintar() {
    if (!cont || !op) return;
    if (grupoAbierto != null) return pintarGrupo(grupoAbierto);
    const grupos = op.grupos();
    const conVinculo = new Set(vivos().map(([, r]) => r.g || ""));
    // ramos de semestres anteriores que tienen carpetas
    const antiguos = [...conVinculo].filter(g => g && !grupos.some(x => x.k === g)).map(g => ({ k: g, n: op.titulo(g), color: "var(--r-mu)" }))
      .sort((a, b) => a.n.localeCompare(b.n, "es"));
    let h = '<p class="cu-cargando" hidden>Actualizando…</p>';
    if (op.conRamos) {
      h += '<h2 class="h-sec">Por ramo</h2>';
      if (!grupos.length) h += '<p class="vacio">No tienes ramos este semestre. Agrégalos en Calendario › Horario.</p>';
      h += grupos.map(g => {
        const l = deGrupo(g.k);
        return `<button class="cu-ramo" data-g="${esc(g.k)}"><span class="cu-barra" style="background:${g.color}"></span>` +
          `<span class="cu-txt"><b>${esc(g.n)}</b><small class="${l.length ? "" : "cu-vincular"}">${l.length ? esc(resumen(l)) : "+ Vincular carpeta"}</small></span>` +
          (l.length ? '<span class="cu-flecha">›</span>' : "") + "</button>";
      }).join("");
      if (op.anteriores) {
        h += '<h2 class="h-sec">Ramos anteriores</h2>';
        h += antiguos.map(g => `<button class="cu-ramo" data-g="${esc(g.k)}"><span class="cu-barra" style="background:${g.color}"></span>` +
          `<span class="cu-txt"><b>${esc(g.n)}</b><small>${esc(resumen(deGrupo(g.k)))}</small></span><span class="cu-flecha">›</span></button>`).join("");
        h += '<button class="btn-linea cu-agregar-anterior">+ Vincular a un ramo anterior</button>';
      }
      h += '<h2 class="h-sec">Otras carpetas</h2>';
    }
    const sueltas = deGrupo("");
    h += sueltas.map(([id, r]) => `<button class="cu-ramo" data-c="${esc(id)}"><span class="cu-ico-carpeta">📁</span>` +
      `<span class="cu-txt"><b>${esc(r.n)}</b><small>${esc(resumen([[id, r]], true))}</small></span><span class="cu-flecha">›</span></button>`).join("");
    if (!sueltas.length && !op.conRamos) h += '<p class="vacio">Vincula carpetas de tu Google Drive (por ejemplo, las que exportas desde Samsung Notes) para tenerlas a un toque.</p>';
    h += `<button class="btn-linea cu-agregar-suelta">+ Agregar carpeta${op.conRamos ? " sin ramo" : ""}</button>`;
    cont.innerHTML = h;
    cont.querySelectorAll(".cu-ramo[data-g]").forEach(b => b.addEventListener("click", () => {
      const g = b.dataset.g;
      if (deGrupo(g).length) abrirGrupo(g); else abrirAgregar(g);
    }));
    cont.querySelectorAll(".cu-ramo[data-c]").forEach(b => b.addEventListener("click", () => abrirGrupo("c:" + b.dataset.c)));
    cont.querySelector(".cu-agregar-suelta").addEventListener("click", () => abrirAgregar(""));
    const ant = cont.querySelector(".cu-agregar-anterior");
    if (ant) ant.addEventListener("click", elegirAnterior);
  }

  // Elegir un ramo ya cursado (de tus notas o de la malla) y vincularle una carpeta
  function elegirAnterior() {
    const l = op.anteriores();
    abrir(`<p class="hoja-titulo">Ramo anterior</p>
      <input id="cu-filtro" class="cu-campo" placeholder="Buscar ramo">
      <div id="cu-lista-ant" class="cu-lista-ant"></div>`);
    const pintarL = () => {
      const q = $("cu-filtro").value.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      const f = l.filter(x => !q || (x.n + " " + x.k).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").includes(q));
      $("cu-lista-ant").innerHTML = f.length ? f.map((x, i) => `<button class="cu-res" data-i="${l.indexOf(x)}"><span class="cu-txt"><b>${esc(x.n)}</b><small>${esc([x.k.startsWith("R-") ? "" : x.k, x.per].filter(Boolean).join(" · "))}</small></span></button>`).join("")
        : '<p class="cu-nota">No encontré ramos anteriores. Aparecen los que tienen notas o están aprobados en la malla.</p>';
      $("cu-lista-ant").querySelectorAll(".cu-res").forEach(b => b.addEventListener("click", () => abrirAgregar(l[+b.dataset.i].k)));
    };
    $("cu-filtro").addEventListener("input", pintarL);
    pintarL();
  }
  function abrirGrupo(g) { location.hash = op.ruta + "=" + encodeURIComponent(g); }

  function pintarGrupo(g) {
    let lista, titulo, color = null;
    if (g.startsWith("c:")) {
      const id = g.slice(2), r = datos.regs[id];
      if (!r || r.borrado) { grupoAbierto = null; return pintar(); }
      lista = [[id, r]]; titulo = r.n;
    } else {
      lista = deGrupo(g);
      const info = op.grupos().find(x => x.k === g);
      titulo = info ? info.n : op.titulo(g); color = info && info.color;
    }
    let h = `<div class="cu-cab"><button class="cu-volver" aria-label="Volver">‹</button><b>${esc(titulo)}</b>` +
      (g.startsWith("c:") ? "" : '<button class="cu-mas">+ Carpeta</button>') + "</div>";
    if (lista.length) h += '<button class="cu-nuevo">✎ Nuevo cuaderno</button><button class="cu-anotar-cel">📎 Anotar un PDF o foto del celular</button><input type="file" id="cu-archivo-cel" accept="application/pdf,image/*" hidden>';
    if (color) h = h.replace('class="cu-cab"', `class="cu-cab" style="--cu-color:${color}"`);
    h += '<p class="cu-cargando" hidden>Actualizando…</p>';
    if (!lista.length) h += '<p class="vacio">Este ramo no tiene carpetas vinculadas.</p>';
    lista.forEach(([id, r]) => {
      const a = archivos[r.cid];
      h += `<div class="cu-carpeta"><div class="cu-carpeta-cab"><span>📁 ${esc(r.n)}</span><button class="cu-menu" data-id="${esc(id)}" aria-label="Opciones de la carpeta">⋯</button></div>`;
      if (!a) h += '<p class="cu-nota">Cargando archivos…</p>';
      else if (a.error) h += `<p class="cu-nota error">${esc(a.error)}</p>`;
      else if (!a.archivos.length) h += '<p class="cu-nota">Esta carpeta está vacía.</p>';
      else h += a.archivos.map(x => {
        const [et, cls] = tipoDe(x.m, x.n);
        if (x.m === "cuaderno")   // cuaderno a mano: se abre en el editor de la app
          return `<a class="cu-arch" href="${urlCuaderno(x.id, r.cid, x.n)}"><span class="cu-tipo ${cls}">${et}</span>` +
            `<span class="cu-txt"><b>${esc(x.n)}</b><small>${x.base ? "Anotado" : "Cuaderno"} · ${esc(fechaCorta(x.t))}</small></span></a>`;
        if (anotable(x))   // PDF o foto: abrir en Drive o anotar encima
          return `<button class="cu-arch" data-cid="${esc(r.cid)}" data-fid="${esc(x.id)}"><span class="cu-tipo ${cls}">${esc(et)}</span>` +
            `<span class="cu-txt"><b>${esc(sinExt(x.n))}</b><small>${esc(fechaCorta(x.t))}</small></span></button>`;
        return `<a class="cu-arch" href="${esc(x.url)}" target="_blank" rel="noopener"><span class="cu-tipo ${cls}">${esc(et)}</span>` +
          `<span class="cu-txt"><b>${esc(x.m === "carpeta" ? x.n : sinExt(x.n))}</b><small>${esc(fechaCorta(x.t))}</small></span></a>`;
      }).join("");
      h += "</div>";
    });
    cont.innerHTML = h;
    cont.querySelector(".cu-volver").addEventListener("click", () => history.length > 1 ? history.back() : (location.hash = op.ruta));
    const mas = cont.querySelector(".cu-mas");
    if (mas) mas.addEventListener("click", () => abrirAgregar(g));
    cont.querySelectorAll(".cu-menu").forEach(b => b.addEventListener("click", () => abrirOpciones(b.dataset.id)));
    const nuevo = cont.querySelector(".cu-nuevo");
    if (nuevo) nuevo.addEventListener("click", () => abrirNuevoCuaderno(lista));
    cont.querySelectorAll("button.cu-arch[data-fid]").forEach(b => b.addEventListener("click", () => {
      const a = archivos[b.dataset.cid], x = a && a.archivos.find(y => y.id === b.dataset.fid);
      if (x) opcionesArchivo(b.dataset.cid, x);
    }));
    const cel = cont.querySelector(".cu-anotar-cel");
    if (cel) {
      const inp = $("cu-archivo-cel");
      cel.addEventListener("click", () => {
        if (!conectado()) { avisar("Para anotar, la app tiene que estar conectada a tu script de Google."); return; }
        inp.value = ""; inp.click();
      });
      inp.addEventListener("change", () => { if (inp.files && inp.files[0]) subirDelCelular(inp.files[0], lista); });
    }
  }

  // ---------- Anotar encima de un PDF o una foto ----------
  const urlCuaderno = (id, cid, n) => "cuaderno.html?id=" + encodeURIComponent(id) + "&c=" + encodeURIComponent(cid) + "&n=" + encodeURIComponent(n);
  const tipoBase = (m, n) => (/pdf/.test(m || "") || /\.pdf$/i.test(n || "")) ? "pdf" : (/^image\//.test(m || "") || /\.(jpe?g|png|webp|gif)$/i.test(n || "")) ? "img" : "";
  const anotable = (x) => x.m !== "carpeta" && x.m !== "cuaderno" && !!tipoBase(x.m, x.n);
  function anotadoDe(cid, fid) { const a = archivos[cid]; return a && a.archivos ? a.archivos.find(y => y.m === "cuaderno" && y.base === fid) : null; }
  function opcionesArchivo(cid, x) {
    const ya = anotadoDe(cid, x.id);
    abrir(`<p class="hoja-titulo">${esc(sinExt(x.n))}</p>
      <a class="cu-op" href="${esc(x.url)}" target="_blank" rel="noopener">Abrir en Google Drive</a>
      ${ya ? `<a class="cu-op" href="${urlCuaderno(ya.id, cid, ya.n)}">✎ Seguir anotando «${esc(ya.n)}»</a>` : '<button class="cu-op" id="cu-anotar">✎ Anotar encima</button>'}
      <p class="cu-nota">El original no se modifica: lo que escribas queda en una copia «– anotado» en la misma carpeta.</p>
      <p id="cu-error" class="cu-nota error" hidden></p>`);
    const b = $("cu-anotar");
    if (b) b.addEventListener("click", () => crearAnotado(cid, { id: x.id, n: x.n, m: x.m }, b));
  }
  async function crearAnotado(cid, x, btn) {
    if (!conectado()) { avisar("Para anotar, la app tiene que estar conectada a tu script de Google."); return; }
    const err = $("cu-error");
    if (btn) { btn.disabled = true; btn.textContent = "Preparando…"; }
    try {
      const base = { id: x.id, tipo: tipoBase(x.m, x.n), n: x.n };
      const r = await Nube.llamar("cuadernos.guardar", { cid, base: x.id, nombre: sinExt(x.n) + " – anotado", trazos: JSON.stringify({ v: 2, papel: "carta", base, hojas: [] }) });
      if (archivos[cid]) { archivos[cid].t = 0; guardarLS(CLAVE_ARCH, archivos); }
      location.href = urlCuaderno(r.id, cid, r.n);
    } catch (e) {
      if (err) { err.textContent = e.sinConexion ? "Sin conexión. Inténtalo de nuevo cuando tengas internet." : e.message; err.hidden = false; }
      else avisar(e.message);
      if (btn) { btn.disabled = false; btn.textContent = "✎ Anotar encima"; }
    }
  }
  // Foto del celular → JPEG liviano (las fotos HEIC u otros formatos se convierten aquí)
  async function fotoAJpeg(file) {
    const bm = await createImageBitmap(file, { imageOrientation: "from-image" });
    const k = Math.min(1, 2400 / Math.max(bm.width, bm.height));
    const c = document.createElement("canvas"); c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k);
    const cx = c.getContext("2d"); cx.fillStyle = "#fff"; cx.fillRect(0, 0, c.width, c.height); cx.drawImage(bm, 0, 0, c.width, c.height);
    return await new Promise(ok => c.toBlob(ok, "image/jpeg", .88));
  }
  function subirDelCelular(file, lista) {
    const esPdf = tipoBase(file.type, file.name) === "pdf";
    const esImg = !esPdf && /^image\//.test(file.type || "");
    if (!esPdf && !esImg) { avisar("Elige un PDF o una foto."); return; }
    if (file.size > 25 * 1024 * 1024 && esPdf) { avisar("Ese PDF pesa más de 25 MB; es demasiado grande para anotarlo desde la app."); return; }
    abrir(`<p class="hoja-titulo">Anotar ${esPdf ? "PDF" : "foto"}</p>
      <label class="cu-etq">Nombre<input id="cu-nombre-sub" class="cu-campo" maxlength="120" value="${esc(sinExt(file.name.replace(/\.[^.]+$/, "")) || "Foto")}"></label>
      ${lista.length > 1 ? `<label class="cu-etq">Carpeta<select id="cu-carpeta-sub" class="cu-campo">${lista.map(([, r]) => `<option value="${esc(r.cid)}">${esc(r.n)}</option>`).join("")}</select></label>` : ""}
      <p class="cu-nota">Se sube el original a la carpeta y se abre su copia «– anotado» para escribir encima.</p>
      <button id="cu-subir" class="cu-btn" style="margin-top:10px">Subir y anotar</button>
      <p id="cu-error" class="cu-nota error" hidden></p>`);
    $("cu-subir").addEventListener("click", async (e) => {
      const btn = e.currentTarget, err = $("cu-error");
      const nombre = $("cu-nombre-sub").value.trim();
      if (!nombre) { err.textContent = "Ponle un nombre."; err.hidden = false; return; }
      err.hidden = true;
      const cid = $("cu-carpeta-sub") ? $("cu-carpeta-sub").value : lista[0][1].cid;
      btn.disabled = true; btn.textContent = "Subiendo…";
      try {
        let blob = file, mime = "application/pdf", ext = ".pdf";
        if (esImg) {
          try { blob = await fotoAJpeg(file); } catch (x) { throw new Error("No pude abrir esa foto. Prueba con una en JPG o PNG."); }
          mime = "image/jpeg"; ext = ".jpg";
        }
        const u8 = new Uint8Array(await blob.arrayBuffer());
        let b64 = ""; for (let i = 0; i < u8.length; i += 0x8000) b64 += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
        const r = await Nube.llamar("cuadernos.subir", { cid, nombre: nombre + ext, mime, b64: btoa(b64) });
        btn.textContent = "Preparando…";
        await crearAnotado(cid, { id: r.id, n: nombre + ext, m: mime }, null);
      } catch (x) {
        err.textContent = x.sinConexion ? "Sin conexión. Inténtalo de nuevo cuando tengas internet." : (/desconocida/i.test(x.message || "") ? "Actualiza tu script de Google (nueva versión) para anotar archivos." : x.message);
        err.hidden = false; btn.disabled = false; btn.textContent = "Subir y anotar";
      }
    });
  }

  // ---------- Cuaderno a mano nuevo ----------
  function abrirNuevoCuaderno(lista) {
    if (!conectado()) { avisar("Para crear un cuaderno, la app tiene que estar conectada a tu script de Google."); return; }
    const hoy = new Date().toLocaleDateString("es-CL", { day: "numeric", month: "short" });
    abrir(`<p class="hoja-titulo">Nuevo cuaderno</p>
      <label class="cu-etq">Nombre<input id="cu-nombre-cuad" class="cu-campo" maxlength="120" value="Clase ${esc(hoy)}"></label>
      ${lista.length > 1 ? `<label class="cu-etq">Carpeta<select id="cu-carpeta-cuad" class="cu-campo">${lista.map(([, r]) => `<option value="${esc(r.cid)}">${esc(r.n)}</option>`).join("")}</select></label>` : ""}
      <p class="cu-etq">Hoja carta</p>
      <div class="cu-seg" id="cu-fondo-cuad"><button data-f="c" class="activo">Cuadriculada</button><button data-f="b">En blanco</button></div>
      <button id="cu-crear-cuad" class="cu-btn" style="margin-top:14px">Crear y abrir</button>
      <p id="cu-error" class="cu-nota error" hidden></p>`);
    let fondo = "c";
    document.querySelectorAll("#cu-fondo-cuad button").forEach(b => b.addEventListener("click", () => {
      fondo = b.dataset.f;
      document.querySelectorAll("#cu-fondo-cuad button").forEach(x => x.classList.toggle("activo", x === b));
    }));
    $("cu-crear-cuad").addEventListener("click", async (e) => {
      const nombre = $("cu-nombre-cuad").value.trim();
      const err = $("cu-error");
      if (!nombre) { err.textContent = "Ponle un nombre."; err.hidden = false; return; }
      const cid = $("cu-carpeta-cuad") ? $("cu-carpeta-cuad").value : lista[0][1].cid;
      e.currentTarget.disabled = true; e.currentTarget.textContent = "Creando…";
      try {
        const r = await Nube.llamar("cuadernos.guardar", { cid, nombre, trazos: JSON.stringify({ v: 1, papel: "carta", hojas: [{ f: fondo, s: [] }] }) });
        if (archivos[cid]) { archivos[cid].t = 0; guardarLS(CLAVE_ARCH, archivos); }
        location.href = "cuaderno.html?id=" + encodeURIComponent(r.id) + "&c=" + encodeURIComponent(cid) + "&n=" + encodeURIComponent(r.n);
      } catch (x) {
        err.textContent = x.sinConexion ? "Sin conexión. Inténtalo de nuevo cuando tengas internet." : x.message; err.hidden = false;
        e.currentTarget.disabled = false; e.currentTarget.textContent = "Crear y abrir";
      }
    });
  }

  // ---------- Hojas: agregar carpeta y opciones ----------
  function hoja() {
    let hj = $("cu-hoja");
    if (hj) return hj;
    const velo = document.createElement("div");
    velo.id = "cu-velo"; velo.className = "velo"; velo.hidden = true;
    velo.addEventListener("click", cerrar);
    hj = document.createElement("section");
    hj.id = "cu-hoja"; hj.className = "hoja cu-hoja"; hj.hidden = true;
    document.body.append(velo, hj);
    return hj;
  }
  function abrir(html) { const hj = hoja(); hj.innerHTML = '<div class="hoja-asa"></div>' + html; $("cu-velo").hidden = false; hj.hidden = false; return hj; }
  function cerrar() { const hj = $("cu-hoja"); if (hj) hj.hidden = true; const v = $("cu-velo"); if (v) v.hidden = true; }

  function abrirAgregar(g) {
    if (!conectado()) { avisar("Para vincular carpetas, la app tiene que estar conectada a tu script de Google."); return; }
    const para = g === "" ? "una carpeta sin ramo" : g.startsWith("c:") ? "" : "«" + op.titulo(g) + "»";
    const hj = abrir(`<p class="hoja-titulo">Vincular carpeta${para ? " a " + esc(para) : ""}</p>
      <label class="cu-etq">Pega el enlace de la carpeta<input id="cu-link" class="cu-campo" placeholder="https://drive.google.com/drive/folders/…"></label>
      <button id="cu-vincular" class="cu-btn">Vincular</button>
      <p class="cu-o">o búscala por nombre</p>
      <div class="cu-buscar"><input id="cu-q" class="cu-campo" placeholder="Ej.: Cálculo"><button id="cu-buscar" class="cu-btn sec">Buscar</button></div>
      <div id="cu-res"></div>
      <p id="cu-error" class="cu-nota error" hidden></p>`);
    const error = (t) => { const e = $("cu-error"); e.textContent = t; e.hidden = !t; };
    async function vincular(pedido, btn) {
      error("");
      btn.disabled = true;
      try {
        const c = pedido.cid ? pedido : await Nube.llamar("cuadernos.carpeta", { url: pedido.url });
        if (vivos().some(([, r]) => r.cid === c.cid && (r.g || "") === g)) { error("Esa carpeta ya está vinculada aquí."); return; }
        const id = "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        poner(id, { sec: op.sec, g: g, cid: c.cid, n: c.n });
        cerrar();
        avisar("Carpeta vinculada");
        pintar();
        actualizarArchivos(c.cid);
      } catch (e) { error(e.sinConexion ? "Sin conexión. Inténtalo de nuevo cuando tengas internet." : e.message); }
      finally { btn.disabled = false; }
    }
    $("cu-vincular").addEventListener("click", (e) => {
      const url = $("cu-link").value.trim();
      if (!url) return error("Pega primero el enlace de la carpeta.");
      vincular({ url }, e.currentTarget);
    });
    async function buscar() {
      const q = $("cu-q").value.trim();
      if (q.length < 2) return error("Escribe al menos dos letras.");
      error("");
      $("cu-res").innerHTML = '<p class="cu-nota">Buscando…</p>';
      try {
        const r = await Nube.llamar("cuadernos.buscar", { q });
        const l = r.carpetas || [];
        $("cu-res").innerHTML = l.length ? l.map((c, i) => `<button class="cu-res" data-i="${i}"><span>📁</span><span class="cu-txt"><b>${esc(c.n)}</b>${c.padre ? `<small>en ${esc(c.padre)}</small>` : ""}</span></button>`).join("")
          : '<p class="cu-nota">No encontré carpetas con ese nombre.</p>';
        $("cu-res").querySelectorAll(".cu-res").forEach(b => b.addEventListener("click", () => vincular(l[+b.dataset.i], b)));
      } catch (e) { $("cu-res").innerHTML = ""; error(e.sinConexion ? "Sin conexión." : e.message); }
    }
    $("cu-buscar").addEventListener("click", buscar);
    $("cu-q").addEventListener("keydown", (e) => { if (e.key === "Enter") buscar(); });
    setTimeout(() => $("cu-link").focus(), 150);
    return hj;
  }

  function abrirOpciones(id) {
    const r = datos.regs[id];
    if (!r) return;
    const ramos = op.conRamos ? op.grupos().concat(op.anteriores ? op.anteriores() : []) : [];
    abrir(`<p class="hoja-titulo">📁 ${esc(r.n)}</p>
      <a class="cu-op" href="https://drive.google.com/drive/folders/${encodeURIComponent(r.cid)}" target="_blank" rel="noopener">Abrir en Google Drive</a>
      <button class="cu-op" id="cu-recargar">Actualizar archivos</button>
      ${op.conRamos ? `<label class="cu-etq">Ramo<select id="cu-ramo" class="cu-campo"><option value="">Sin ramo</option>${ramos.map(x => `<option value="${esc(x.k)}"${x.k === r.g ? " selected" : ""}>${esc(x.n)}</option>`).join("")}${r.g && !ramos.some(x => x.k === r.g) ? `<option value="${esc(r.g)}" selected>${esc(op.titulo(r.g))}</option>` : ""}</select></label>` : ""}
      <button class="cu-op peligro" id="cu-quitar">Quitar de la app</button>
      <p class="cu-nota">Quitarla no borra nada de tu Drive.</p>`);
    $("cu-recargar").addEventListener("click", () => { cerrar(); actualizarArchivos(r.cid); });
    if ($("cu-ramo")) $("cu-ramo").addEventListener("change", () => {
      poner(id, Object.assign({}, r, { g: $("cu-ramo").value }));
      cerrar();
      if (grupoAbierto != null) history.back(); else pintar();
    });
    $("cu-quitar").addEventListener("click", () => {
      if (!confirm("¿Quitar «" + r.n + "» de la app? En tu Drive no se borra nada.")) return;
      poner(id, { borrado: true, sec: r.sec });
      cerrar();
      pintar();
    });
  }

  // ---------- API ----------
  // opciones: { sec: "uni" | "trabajo", ruta: "cuadernos", conRamos, grupos: () => [{ k, n, color }], titulo: (k) => nombre }
  function mostrar(contenedor, opciones, sub) {
    cont = contenedor;
    op = opciones;
    grupoAbierto = sub ? decodeURIComponent(sub) : null;
    pintar();
    const viejo = vivos().some(([, r]) => !archivos[r.cid] || Date.now() - (archivos[r.cid].t || 0) > 60000);
    if (Object.keys(datos.pend).length || !datos.sinc || Date.now() - datos.sinc > 5 * 60000) { datos.sinc = Date.now(); guardar(); sincronizar(); }
    else if (viejo) actualizarArchivos();
  }
  return { mostrar, sincronizar };
})();
