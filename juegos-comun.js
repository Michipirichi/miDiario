// ===== Juegos: avance, repaso inteligente y sincronización (lo usan juegos.html y el inicio) =====
const Juegos = (() => {
  const CLAVE = "miDiario.juegos";
  const INTERVALOS = [1, 1, 3, 7, 14, 30, 60, 120];   // días hasta el próximo repaso, según el nivel
  const NUEVOS_POR_DIA = 5, MAX_SESION = 15;
  const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  let datos = leer(CLAVE, { regs: {}, pend: {} });
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch (e) {} };

  const fecha = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const hoy = () => fecha(new Date());
  const enDias = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return fecha(d); };

  function poner(id, r) {
    r.t = Date.now();
    datos.regs[id] = r;
    datos.pend[id] = r;
    guardar();
    programarSync();
  }

  // ---------- Personajes: los de la app + tus correcciones + los tuyos ----------
  function personajes() {
    // en lo guardado, el testamento va en «tes» (la «t» es la hora del cambio)
    const deReg = (c) => ({ n: c.n, a: c.a || [], g: c.g || "m", t: c.tes || "AT", p: c.p || [] });
    const lista = (typeof PERSONAJES !== "undefined" ? PERSONAJES : []).map(p => {
      const c = datos.regs["c:" + p.id];
      return c && !c.borrado ? Object.assign({}, p, deReg(c), { id: p.id, corregido: true }) : p;
    });
    Object.entries(datos.regs).forEach(([k, r]) => {
      if (k.startsWith("c:u") && r && !r.borrado) lista.push(Object.assign(deReg(r), { id: k.slice(2), propio: true }));
    });
    return lista.map(p => Object.assign({ tipo: "p" }, p));
  }
  // ---------- Mis versículos para memorizar ----------
  function versiculos(memorizados) {
    return Object.entries(datos.regs).filter(([k, r]) => k.startsWith("v:") && r && !r.borrado && !!r.mem === !!memorizados)
      .map(([k, r]) => ({ tipo: "v", id: "v-" + k.slice(2), pid: k.slice(2), ref: r.ref, o: r.o || "", f: r.f || "" }))
      .sort((a, b) => (b.f || "").localeCompare(a.f || ""));
  }
  const tieneVersiculo = (pid) => { const r = datos.regs["v:" + pid]; return !!(r && !r.borrado); };
  function agregarVersiculo(pid, ref, origen) { if (!tieneVersiculo(pid)) poner("v:" + pid, { ref, o: origen || "", f: hoy() }); }
  function quitarVersiculo(pid) { poner("v:" + pid, { borrado: true }); }
  // «Ya lo memoricé»: sale de los juegos y queda en Memorizados; «Lo olvidé» lo devuelve
  function memorizado(pid, si) { const r = datos.regs["v:" + pid]; if (r && !r.borrado) poner("v:" + pid, Object.assign({}, r, { mem: si ? hoy() : undefined })); }

  // ---------- Agregar solos: destacados, citas de apuntes y versículo del día ----------
  const ajustes = () => Object.assign({ dest: true, apu: false, dia: false }, (datos.regs.ajustes || {}).auto || {});
  function ponerAjustes(a) { poner("ajustes", Object.assign({}, datos.regs.ajustes || {}, { auto: a })); }
  // agrega lo que falte; nunca lo que quitaste a mano (queda como borrado)
  function agregarSiFalta(pid, ref, origen) {
    const r = datos.regs["v:" + pid];
    if (r && !r.limpio) return false;   // «limpio»: lo quitó la limpieza automática, puede volver si ahora corresponde
    poner("v:" + pid, { ref, o: origen, f: hoy(), auto: 1 });
    return true;
  }
  // Versículos de a uno: los pasajes guardados (hasta 3 seguidos) se separan en versículos sueltos,
  // y lo que se agregó solo pero ya no corresponde (p. ej. por un comentario de estudio) se quita.
  function separarYLimpiar(sobra) {
    let n = 0;
    Object.entries(datos.regs).forEach(([k, r]) => {
      if (!k.startsWith("v:") || !r || r.borrado) return;
      const pid = k.slice(2);
      if (pid.includes("-")) {
        const [a, b] = pid.split("-"), [lb, c, v1] = a.split("."), v2 = +b.split(".")[2];
        for (let v = +v1; v <= v2; v++) {
          const p1 = `${lb}.${c}.${v}`, ya = datos.regs["v:" + p1];
          if (!ya || ya.limpio) { const x = Object.assign({}, r, { ref: String(r.ref || "").replace(/:\d+(-\d+)?$/, ":" + v) }); delete x.t; poner("v:" + p1, x); }
        }
        poner(k, { borrado: true, limpio: 1 }); n++;
        return;
      }
      if (r.auto && !r.mem && sobra(pid, r)) { poner(k, { borrado: true, limpio: 1 }); n++; }
    });
    return n;
  }
  const estado = (id) => datos.regs["p:" + id] || null;
  const nivel = (id) => (estado(id) || {}).nv || 0;
  function etapa(id) {   // 🌱 nuevo o aprendiendo · 🌿 va bien · 🌳 lo domina
    const e = estado(id);
    if (!e) return "nuevo";
    return e.nv >= 4 ? "arbol" : e.nv >= 2 ? "planta" : "semilla";
  }

  // Repaso de hoy: los que tocan + hasta 5 nuevos por día (personajes y versículos por separado)
  function repasoDeHoy() {
    const h = hoy();
    const p = repasoDe(personajes(), h), v = repasoDe(versiculos(), h);
    // primero lo que toca repasar, después lo nuevo; alternando personajes y versículos
    const mezcla = (a, b) => { const r = []; for (let i = 0; i < Math.max(a.length, b.length); i++) { if (a[i]) r.push(a[i]); if (b[i]) r.push(b[i]); } return r; };
    return mezcla(p.toca, v.toca).concat(mezcla(p.nuevos, v.nuevos)).slice(0, MAX_SESION);
  }
  function repasoDe(lista, h) {
    const toca = lista.filter(p => { const e = estado(p.id); return e && e.prox <= h; })
      .sort((a, b) => estado(a.id).prox.localeCompare(estado(b.id).prox));
    const nuevosHoy = lista.filter(p => { const e = estado(p.id); return e && e.ini === h; }).length;
    const cupo = Math.max(0, NUEVOS_POR_DIA - nuevosHoy);
    const nuevos = lista.filter(p => !estado(p.id));
    // orden estable pero variado: mezcla con una semilla del día
    const semilla = h.split("-").reduce((a, x) => a * 31 + +x, 7);
    nuevos.sort((a, b) => hash(a.id + semilla) - hash(b.id + semilla));
    return { toca, nuevos: nuevos.slice(0, cupo) };
  }
  function hash(s) { let x = 0; for (const ch of String(s)) x = (x * 33 + ch.charCodeAt(0)) | 0; return x; }

  // Resultado de un repaso: sube de nivel si acertaste con pocas pistas
  function registrar(id, acerto, pistas) {
    const e = Object.assign({ nv: 0, ok: 0, mal: 0, ini: hoy() }, estado(id) || {});
    if (acerto) {
      e.ok++;
      if (pistas <= 2) e.nv = Math.min(INTERVALOS.length - 1, e.nv + 1);
      else e.nv = Math.max(1, e.nv);
      e.prox = enDias(INTERVALOS[e.nv]);
    } else {
      e.mal++;
      e.nv = Math.max(0, e.nv - 2);
      e.prox = enDias(1);
    }
    e.ult = hoy();
    delete e.t;
    poner("p:" + id, e);
    return e;
  }

  function guardarPersonaje(id, p) { poner("c:" + id, { n: p.n, a: p.a, g: p.g, tes: p.t, p: p.p }); }
  function quitarPersonaje(id) { poner("c:" + id, { borrado: true }); }

  // ---------- Nube ----------
  let timer = 0, subiendo = false;
  function programarSync() { clearTimeout(timer); timer = setTimeout(sincronizar, 1500); }
  async function sincronizar() {
    if (typeof Nube === "undefined" || !Nube.activa || !Nube.activa() || subiendo) return;
    subiendo = true;
    const enviados = Object.assign({}, datos.pend);
    try {
      const r = await Nube.llamar("juegos.sincronizar", { regs: enviados });
      Object.keys(enviados).forEach(id => { if (datos.pend[id] && datos.pend[id].t === enviados[id].t) delete datos.pend[id]; });
      Object.entries(r.regs || {}).forEach(([id, x]) => { if (!datos.pend[id]) datos.regs[id] = x; });
      guardar();
      document.dispatchEvent(new Event("juegos-sincronizados"));
    } catch (e) {}
    finally { subiendo = false; }
  }

  return { versiculos, tieneVersiculo, agregarVersiculo, separarYLimpiar, quitarVersiculo, memorizado, ajustes, ponerAjustes, agregarSiFalta, personajes, estado, nivel, etapa, repasoDeHoy, registrar, guardarPersonaje, quitarPersonaje, sincronizar, hoy };
})();
