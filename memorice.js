// ===============================================================
//  Memorice de inglés (aparte del camino): da vuelta dos cartas y
//  encuentra los pares. No suma repasos; cada 20 pares encontrados
//  (sumando rondas y mazos) dan 2 gemas.
// ===============================================================
(function () {
  const PARES_GEMA = 20, GEMAS_PREMIO = 2;
  const CLAVE_TAM = "miDiario.ingles.memoTam", CLAVE_VOZ = "miDiario.ingles.memoVoz";
  const PAR = {};
  MEMORICE.forEach(m => m.pares.forEach(p => { PAR[p.id] = p; }));

  const memo = () => reg("m:memo") || { n: 0, g: 0, v: {} };
  const tam = () => { const n = +localStorage.getItem(CLAVE_TAM); return [6, 8, 10].includes(n) ? n : 6; };
  const conVoz = () => localStorage.getItem(CLAVE_VOZ) !== "0";
  let J = null;   // ronda en curso

  // ---------- Elegir mazo ----------
  function pintarMazos() {
    const m = memo(), v = m.v || {}, faltan = PARES_GEMA - (m.n % PARES_GEMA);
    $("v-memo").innerHTML = `
      <div class="mm-cab">${cuquiImg("juegos", "mm-cq")}<div><b>Memorice</b><small>Da vuelta dos cartas y encuentra los pares.</small></div></div>
      <div class="mm-gema"><div class="mm-gema-txt"><span>💎 Cada ${PARES_GEMA} pares, +${GEMAS_PREMIO} gemas</span><b>${m.n % PARES_GEMA}/${PARES_GEMA}</b></div><div class="mm-barra"><i style="width:${(m.n % PARES_GEMA) / PARES_GEMA * 100}%"></i></div><small>${m.n ? `Llevas ${m.n} ${m.n === 1 ? "par encontrado" : "pares encontrados"}; te ${faltan === 1 ? "falta 1" : `faltan ${faltan}`} para las próximas gemas.` : "Aún no encuentras pares."}</small></div>
      <div class="mm-tam" role="group" aria-label="Pares por ronda"><span>Pares por ronda</span>${[6, 8, 10].map(n => `<button data-n="${n}" class="${n === tam() ? "activo" : ""}" aria-pressed="${n === tam()}">${n}</button>`).join("")}</div>
      <div class="mm-mazos">${MEMORICE.map(z => {
        const vistos = z.pares.filter(p => v[p.id]).length;
        return `<button class="mm-mazo c-${z.c}" data-id="${z.id}"><span class="mm-mazo-txt"><b>${esc(z.n)}</b><small>${esc(z.d)}</small><em>${esc(z.tipo)}</em></span>
          <span class="mm-mazo-pr"><b>${vistos}/${z.pares.length}</b><i><u style="width:${vistos / z.pares.length * 100}%"></u></i></span></button>`;
      }).join("")}</div>`;
    $("v-memo").querySelectorAll(".mm-tam button").forEach(b => b.addEventListener("click", () => { localStorage.setItem(CLAVE_TAM, b.dataset.n); pintarMazos(); }));
    $("v-memo").querySelectorAll(".mm-mazo").forEach(b => b.addEventListener("click", () => {
      nuevaRonda(MEMORICE.find(z => z.id === b.dataset.id));
      ir("memojuego");
    }));
  }

  // ---------- Ronda ----------
  function nuevaRonda(mazo) {
    const v = memo().v || {}, n = tam();
    // primero los pares que menos has encontrado (con algo de azar)
    const orden = mezclar(mazo.pares.slice()).sort((a, b) => (v[a.id] || 0) - (v[b.id] || 0));
    const pares = mezclar(orden.slice(0, n));
    const cartas = mezclar(pares.flatMap(p => [{ p, l: "a" }, { p, l: "b" }]));
    J = { mazo, pares, cartas, abiertas: [], hechas: new Set(), intentos: 0, bloqueo: false, ultimo: null };
  }
  const esIngles = (mazo, l) => mazo.voz === "ab" || mazo.voz === l || (mazo.voz === "a" && l === "a");
  function pintarJuego() {
    if (!J) { mostrar("memo"); return; }
    const z = J.mazo, n = J.pares.length;
    $("v-memojuego").innerHTML = `
      <div class="mm-top"><span class="mm-tit c-${z.c}">${esc(z.n)}</span><span class="mm-cont" id="mm-cont"></span>
        <button class="mm-voz" id="mm-voz" aria-pressed="${conVoz()}" aria-label="Leer en voz alta">${conVoz() ? "🔊" : "🔇"}</button></div>
      <div class="mm-cq-fila">${cuquiImg("serio", "", "mm-cq")}<div class="mm-globo" id="mm-globo">Encuentra los ${n} pares.</div></div>
      <div class="mm-tablero n${n}" id="mm-tablero">${J.cartas.map((c, i) => `
        <button class="mm-carta c-${z.c} lado-${c.l}" data-i="${i}" aria-label="Carta ${i + 1}, boca abajo">
          <span class="mm-cara mm-dorso" aria-hidden="true"></span>
          <span class="mm-cara mm-frente"><span>${esc(c.l === "a" ? c.p.a : c.p.b)}</span></span></button>`).join("")}</div>
      <div class="mm-ej" id="mm-ej" aria-live="polite" hidden></div>
      <div id="mm-fin"></div>`;
    $("mm-tablero").querySelectorAll(".mm-carta").forEach(b => b.addEventListener("click", () => tocar(+b.dataset.i)));
    $("mm-voz").addEventListener("click", () => { localStorage.setItem(CLAVE_VOZ, conVoz() ? "0" : "1"); const b = $("mm-voz"); b.textContent = conVoz() ? "🔊" : "🔇"; b.setAttribute("aria-pressed", conVoz()); });
    contador();
  }
  function contador() { $("mm-cont").textContent = `Pares ${J.hechas.size}/${J.pares.length} · ${J.intentos} ${J.intentos === 1 ? "intento" : "intentos"}`; }
  function cara(c) { const q = $("mm-cq"); if (!q) return; q.src = cuquiSrc(c); q.dataset.cara = c; q.classList.remove("salta"); void q.offsetWidth; q.classList.add("salta"); }
  function carta(i) { return $("mm-tablero").querySelector(`[data-i="${i}"]`); }

  function tocar(i) {
    if (!J || J.bloqueo || J.fin) return;
    const c = J.cartas[i];
    if (J.hechas.has(c.p.id) || J.abiertas.includes(i)) return;
    J.abiertas.push(i);
    const el = carta(i); el.classList.add("abierta"); el.setAttribute("aria-label", c.l === "a" ? c.p.a : c.p.b);
    if (conVoz() && esIngles(J.mazo, c.l)) decir(c.l === "a" ? c.p.a : c.p.b);
    if (J.abiertas.length < 2) return;
    J.intentos++;
    const [x, y] = J.abiertas.map(k => J.cartas[k]);
    if (x.p.id === y.p.id) {
      J.hechas.add(x.p.id);
      J.abiertas.forEach(k => carta(k).classList.add("hecha"));
      J.abiertas = [];
      cara("feliz");
      $("mm-globo").textContent = mezclar(["¡Bien!", "¡Eso!", "¡Par!", "¡Muy bien!"])[0];
      mostrarEjemplo(x.p);
      sumarPar(x.p.id);
      contador();
      if (J.hechas.size === J.pares.length) setTimeout(terminarRonda, 700);
    } else {
      J.bloqueo = true;
      J.abiertas.forEach(k => carta(k).classList.add("mal"));
      cara("pensando");
      $("mm-globo").textContent = "Esas no son pareja.";
      contador();
      setTimeout(() => {
        J.abiertas.forEach(k => { const e = carta(k); e.classList.remove("abierta", "mal"); e.setAttribute("aria-label", `Carta ${k + 1}, boca abajo`); });
        J.abiertas = []; J.bloqueo = false;
      }, 1000);
    }
  }
  function mostrarEjemplo(p) {
    const e = $("mm-ej");
    e.innerHTML = `<p><b>${esc(p.a)}</b> = ${esc(p.b)}</p><p class="mm-x">${esc(p.x)} <button class="en-oir mini" id="mm-oir" aria-label="Escuchar el ejemplo">🔊</button></p><small>${esc(p.xe)}</small>`;
    e.hidden = false;
    $("mm-oir").addEventListener("click", () => decir(p.x));
  }
  // cada par encontrado suma al contador de gemas (y a cuántas veces lo has encontrado)
  function sumarPar(id) {
    const m = memo(), v = Object.assign({}, m.v || {});
    v[id] = (v[id] || 0) + 1;
    const n = (m.n || 0) + 1, g = Math.floor(n / PARES_GEMA) * GEMAS_PREMIO;
    poner("m:memo", { n, g, v });
    if (g > (m.g || 0)) { aviso(`¡${PARES_GEMA} pares más! +${GEMAS_PREMIO} gemas 💎`, 3000); J.gano = true; }
    pintarStats();
  }
  function terminarRonda() {
    J.fin = true;
    const m = memo(), n = J.pares.length, falt = PARES_GEMA - (m.n % PARES_GEMA);
    const perfecto = J.intentos === n;
    cara("celebrando");
    $("mm-globo").textContent = perfecto ? "¡Todos a la primera!" : "¡Encontraste todos los pares!";
    $("mm-fin").innerHTML = `<div class="mm-fin">
      <p><b>${n} pares</b> en <b>${J.intentos}</b> intentos${perfecto ? " ✨" : ""}</p>
      <p class="mm-fin-g">${J.gano ? `¡Ganaste ${GEMAS_PREMIO} gemas 💎! ` : ""}${falt === PARES_GEMA && m.n ? "Empiezas una nueva cuenta: " : ""}${m.n % PARES_GEMA}/${PARES_GEMA} para las próximas gemas.</p>
      <div class="mm-barra"><i style="width:${(m.n % PARES_GEMA) / PARES_GEMA * 100}%"></i></div>
      <button class="en-btn" id="mm-otra">Otra ronda</button><button class="en-btn sec" id="mm-mazos">Elegir otro mazo</button></div>`;
    $("mm-otra").addEventListener("click", () => { nuevaRonda(J.mazo); pintarJuego(); window.scrollTo(0, 0); });
    $("mm-mazos").addEventListener("click", () => history.back());
    $("mm-fin").scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  window.Memo = { mazos: pintarMazos, juego: pintarJuego };
  $("btn-memo").addEventListener("click", () => ir("memo"));
})();
