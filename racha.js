// ===== Racha de estudio (Biblia + Apuntes) =====
// Cuenta solo el tiempo ACTIVO: la página a la vista y tú haciendo algo (tocar, bajar, escribir).
// Si pasan 2 minutos sin actividad, el reloj se pausa. Cada día que llegas al mínimo, la racha suma un ♥.
// El tiempo de cada dispositivo se suma (el script guarda lo de cada uno).
const Racha = (() => {
  const CLAVE = "miDiario.racha", INACTIVO = 2 * 60 * 1000, PASO = 5000;
  const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  let datos = leer(CLAVE, { dias: {}, meta: { min: 10, t: 0 } });
  if (!datos.dias) datos.dias = {};
  if (!datos.meta) datos.meta = { min: 10, t: 0 };
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch (e) {} };
  let dev = localStorage.getItem("miDiario.dispositivo");
  if (!dev) { dev = "d" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); try { localStorage.setItem("miDiario.dispositivo", dev); } catch (e) {} }

  const fechaDe = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const hoy = () => fechaDe(new Date());
  const segundosDe = (f) => Object.values(datos.dias[f] || {}).reduce((a, b) => a + b, 0);
  const minimo = () => (datos.meta.min || 10) * 60;
  const cumplido = (f) => segundosDe(f) >= minimo();

  // Racha: días seguidos cumplidos hasta hoy (o hasta ayer, si hoy todavía no llegas al mínimo)
  function calcular() {
    const d = new Date();
    if (!cumplido(fechaDe(d))) d.setDate(d.getDate() - 1);
    let actual = 0;
    while (cumplido(fechaDe(d))) { actual++; d.setDate(d.getDate() - 1); }
    const fechas = Object.keys(datos.dias).filter(cumplido).sort();
    let mejor = 0, seguidos = 0, prev = null;
    fechas.forEach(f => {
      const t = new Date(f + "T12:00:00");
      seguidos = prev && Math.round((t - prev) / 864e5) === 1 ? seguidos + 1 : 1;
      mejor = Math.max(mejor, seguidos);
      prev = t;
    });
    return { actual, mejor: Math.max(mejor, actual), hoy: segundosDe(hoy()), min: minimo(), cumpleHoy: cumplido(hoy()) };
  }

  // ---------- Estilos (se agregan una sola vez) ----------
  function estilos() {
    if (document.getElementById("racha-estilos")) return;
    const st = document.createElement("style");
    st.id = "racha-estilos";
    st.textContent = `
.racha-anillo{flex:none;width:32px;height:34px;border:0;background:none;padding:2px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;border-radius:50%}
.racha-anillo svg{width:28px;height:28px;display:block}
.racha-chip{display:inline-flex;align-items:center;gap:5px;border:0;border-radius:999px;padding:4px 11px;font:700 .85rem inherit;font-family:inherit;background:color-mix(in srgb,var(--c-acc,#d4537e) 16%,transparent);color:var(--c-acc-osc,#a8435d);cursor:pointer}
.racha-chip svg{width:15px;height:15px}
.racha-velo{position:fixed;inset:0;background:rgba(40,30,50,.35);z-index:70}
.racha-hoja{position:fixed;left:0;right:0;bottom:0;z-index:71;background:var(--r-bg,var(--c-base,#fff));color:var(--r-tx,#3a3340);border-radius:22px 22px 0 0;padding:10px 18px calc(18px + env(safe-area-inset-bottom));max-width:560px;margin:0 auto;box-shadow:0 -6px 24px rgba(40,30,50,.18);font-family:Quicksand,system-ui,sans-serif;max-height:88dvh;overflow-y:auto}
.racha-hoja .asa{width:40px;height:4px;border-radius:2px;background:var(--r-s1,#e8e2ea);margin:0 auto 12px}
.racha-hoja h3{margin:0;font-size:1.15rem;display:flex;justify-content:space-between;align-items:baseline}
.racha-hoja h3 span{font-size:.9rem;color:var(--c-acc,#d4537e)}
.racha-hoja .sub{margin:4px 0 12px;font-size:.88rem;color:var(--r-mu,#8a8494)}
.racha-stats{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.racha-stats div{background:var(--r-s2,#f7f2f5);border-radius:12px;padding:9px 12px}
.racha-stats small{display:block;font-size:.75rem;color:var(--r-mu,#8a8494)}
.racha-stats b{font-size:1.35rem}
.racha-cal{display:grid;grid-template-columns:repeat(7,1fr);gap:5px;margin-top:14px}
.racha-cal span{aspect-ratio:1;border-radius:9px;display:flex;align-items:center;justify-content:center;font-size:.75rem;font-weight:600;color:var(--r-mu,#8a8494);background:var(--r-s2,#f7f2f5)}
.racha-cal span.cab{background:none;aspect-ratio:auto;padding-bottom:2px}
.racha-cal span.ok{background:color-mix(in srgb,var(--c-acc,#d4537e) 30%,transparent);color:var(--c-acc-osc,#a8435d)}
.racha-cal span.hoy{outline:2px solid var(--c-acc,#d4537e);outline-offset:-2px}
.racha-cal span.fut{opacity:.35}
.racha-min{display:flex;justify-content:space-between;align-items:center;margin-top:14px;font-size:.88rem;color:var(--r-mu,#8a8494)}
.racha-min div{display:flex;gap:4px}
.racha-min button{border:0;background:none;font:inherit;font-weight:700;color:var(--r-mu,#8a8494);padding:6px 8px;border-radius:8px}
.racha-min button.activo{background:color-mix(in srgb,var(--c-acc,#d4537e) 18%,transparent);color:var(--c-acc-osc,#a8435d)}
.racha-aviso{position:fixed;left:50%;top:70px;transform:translate(-50%,-10px);opacity:0;pointer-events:none;z-index:80;background:var(--c-acc,#d4537e);color:#fff;padding:10px 18px;border-radius:999px;font:700 .95rem Quicksand,system-ui,sans-serif;transition:.25s}
.racha-aviso.ver{opacity:1;transform:translate(-50%,0)}`;
    document.head.appendChild(st);
  }
  const CORAZON = "M12 20s-7-4.4-7-9.2A4 4 0 0 1 12 8.6a4 4 0 0 1 7 2.2C19 15.6 12 20 12 20z";

  // ---------- Anillo (Biblia y Apuntes) y chip (inicio) ----------
  const anillos = [], chips = [];
  function svgAnillo(r) {
    const p = Math.min(1, r.hoy / r.min), C = 2 * Math.PI * 15;
    return `<svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" fill="none" stroke="var(--r-s1,#e8e2ea)" stroke-width="3"/>` +
      `<circle cx="18" cy="18" r="15" fill="none" stroke="var(--c-acc,#d4537e)" stroke-width="3" stroke-linecap="round" stroke-dasharray="${(p * C).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 18 18)"/>` +
      `<path d="${CORAZON}" transform="translate(6 5)" fill="${r.cumpleHoy ? "var(--c-acc,#d4537e)" : "none"}" stroke="var(--c-acc,#d4537e)" stroke-width="1.7" stroke-linejoin="round"/></svg>`;
  }
  function pintar() {
    const r = calcular();
    anillos.forEach(b => { b.innerHTML = svgAnillo(r); b.setAttribute("aria-label", `Racha de estudio: ${r.actual} días. Hoy ${Math.floor(r.hoy / 60)} de ${r.min / 60} minutos`); });
    chips.forEach(b => {
      b.hidden = !r.actual && !r.hoy;
      b.innerHTML = `<svg viewBox="0 0 24 24"><path d="${CORAZON}" fill="${r.cumpleHoy ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>${r.actual}`;
      b.setAttribute("aria-label", `Racha de estudio: ${r.actual} días`);
    });
  }
  function anillo(antesDe) {
    estilos();
    const b = document.createElement("button");
    b.className = "racha-anillo";
    b.addEventListener("click", abrirHoja);
    antesDe.parentNode.insertBefore(b, antesDe);
    anillos.push(b);
    pintar();
    return b;
  }
  function chip(dentroDe) {
    estilos();
    const b = document.createElement("button");
    b.className = "racha-chip";
    b.addEventListener("click", abrirHoja);
    dentroDe.appendChild(b);
    chips.push(b);
    pintar();
    sincronizar();
    return b;
  }

  // ---------- Hoja con calendario y minutos ----------
  function abrirHoja() {
    estilos();
    const r = calcular();
    const velo = document.createElement("div"); velo.className = "racha-velo";
    const h = document.createElement("section"); h.className = "racha-hoja"; h.setAttribute("aria-label", "Tu racha de estudio");
    // calendario: las últimas 5 semanas, de lunes a domingo
    const fin = new Date(); fin.setDate(fin.getDate() + (7 - ((fin.getDay() + 6) % 7) - 1));
    const ini = new Date(fin); ini.setDate(ini.getDate() - 34);
    let cal = ["L", "M", "M", "J", "V", "S", "D"].map(x => `<span class="cab">${x}</span>`).join("");
    const hoyF = hoy();
    for (let d = new Date(ini); d <= fin; d.setDate(d.getDate() + 1)) {
      const f = fechaDe(d);
      cal += `<span class="${cumplido(f) ? "ok" : ""}${f === hoyF ? " hoy" : ""}${f > hoyF ? " fut" : ""}">${d.getDate()}</span>`;
    }
    const minHoy = Math.floor(r.hoy / 60), minMeta = r.min / 60;
    h.innerHTML = `<div class="asa"></div>
      <h3>Tu racha de estudio <span>♥ ${r.actual} ${r.actual === 1 ? "día" : "días"}</span></h3>
      <p class="sub">${r.cumpleHoy ? `Hoy ya cumpliste (${minHoy} min). ¡Bien!` : `Hoy llevas ${minHoy} de ${minMeta} minutos`} · Biblia y Apuntes, solo tiempo activo.</p>
      <div class="racha-stats"><div><small>Racha actual</small><b>${r.actual}</b></div><div><small>Mejor racha</small><b>${r.mejor}</b></div></div>
      <div class="racha-cal">${cal}</div>
      <div class="racha-min"><span>Minutos por día</span><div>${[5, 10, 15, 20, 30].map(m => `<button data-m="${m}" class="${m === minMeta ? "activo" : ""}">${m}</button>`).join("")}</div></div>`;
    const cerrar = () => { velo.remove(); h.remove(); };
    velo.addEventListener("click", cerrar);
    h.querySelectorAll("[data-m]").forEach(b => b.addEventListener("click", () => {
      datos.meta = { min: +b.dataset.m, t: Date.now() };
      guardar(); pintar(); sincronizar(true);
      cerrar(); abrirHoja();
    }));
    document.body.append(velo, h);
  }
  function aviso(t) {
    estilos();
    let a = document.querySelector(".racha-aviso");
    if (!a) { a = document.createElement("div"); a.className = "racha-aviso"; a.setAttribute("role", "status"); document.body.appendChild(a); }
    a.textContent = t; a.classList.add("ver");
    clearTimeout(a._t); a._t = setTimeout(() => a.classList.remove("ver"), 3500);
  }

  // ---------- Medir el tiempo activo ----------
  let ultimaActividad = Date.now(), midiendo = false, cambioSinSubir = false, ultimaSubida = 0;
  function actividad() { ultimaActividad = Date.now(); }
  function medir() {
    if (midiendo) return;
    midiendo = true;
    ["pointerdown", "keydown", "wheel", "input", "touchstart"].forEach(t => document.addEventListener(t, actividad, { passive: true, capture: true }));
    window.addEventListener("scroll", actividad, { passive: true, capture: true });
    document.addEventListener("selectionchange", actividad);
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") actividad(); else if (cambioSinSubir) sincronizar(true); });
    setInterval(() => {
      if (document.visibilityState !== "visible" || Date.now() - ultimaActividad > INACTIVO) return;
      const f = hoy(), antes = cumplido(f);
      const dia = datos.dias[f] || (datos.dias[f] = {});
      dia[dev] = (dia[dev] || 0) + PASO / 1000;
      guardar();
      cambioSinSubir = true;
      if (!antes && cumplido(f)) { const r = calcular(); aviso(`¡Racha cumplida! ♥ ${r.actual}`); sincronizar(true); }
      pintar();
      if (Date.now() - ultimaSubida > 60000) sincronizar();
    }, PASO);
    sincronizar();
  }

  // ---------- Nube ----------
  let subiendo = false;
  async function sincronizar(forzar) {
    if (typeof Nube === "undefined" || !Nube.activa || !Nube.activa() || subiendo) return;
    if (!forzar && Date.now() - ultimaSubida < 30000) return;
    subiendo = true; ultimaSubida = Date.now();
    // se mandan los últimos 14 días de este dispositivo
    // (la primera vez, todo lo que haya en este dispositivo)
    const mios = {};
    if (!datos.subido) Object.keys(datos.dias).forEach(f => { if (datos.dias[f][dev]) mios[f] = { [dev]: datos.dias[f][dev] }; });
    else {
      const d = new Date();
      for (let i = 0; i < 14; i++) { const f = fechaDe(d); if (datos.dias[f] && datos.dias[f][dev]) mios[f] = { [dev]: datos.dias[f][dev] }; d.setDate(d.getDate() - 1); }
    }
    try {
      const r = await Nube.llamar("racha.sincronizar", { dias: mios, meta: datos.meta });
      cambioSinSubir = false;
      datos.subido = true;
      Object.entries(r.dias || {}).forEach(([f, devs]) => {
        const loc = datos.dias[f] || (datos.dias[f] = {});
        Object.entries(devs).forEach(([k, s]) => { if (k === dev) loc[k] = Math.max(loc[k] || 0, s); else loc[k] = s; });
      });
      if (r.meta && (r.meta.t || 0) > (datos.meta.t || 0)) datos.meta = r.meta;
      guardar(); pintar();
    } catch (e) {}
    finally { subiendo = false; }
  }

  return { medir, anillo, chip, calcular, sincronizar };
})();
