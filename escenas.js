// ===== Escenas de vector para Inglés =====
// Un set de piezas simples (persona, casa, calendario, maleta…) que se combinan en escenas.
// Los colores salen de la paleta de la app, así que cambian con el tema.
const Escenas = (() => {
  const C = {
    rosa: "var(--c-mauve, #f3a0ad)", polar: "var(--c-polar, #bed1e3)", denim: "var(--c-denim, #92a1c3)",
    menta: "var(--c-menta, #bfdccf)", lila: "var(--c-lilac, #cca1c9)", libros: "var(--c-libros, #d9b4c4)",
    acc: "var(--c-acc, #c9607a)", piel: "#f2c9a8", pelo: "#6b4a5a", cafe: "#a07a5a", verde: "#8fbfa8",
    sol: "#f2d46b", blanco: "#ffffff", tinta: "#5a4a5e", fondo: "var(--en-fondo, #fff5f7)", suelo: "var(--en-suelo, #e6efe9)"
  };
  const F = (c) => `style="fill:${c}"`;
  const T = (c, w) => `style="fill:none;stroke:${c};stroke-width:${w || 2};stroke-linecap:round;stroke-linejoin:round"`;
  const g = (x, y, s, cont, voltear) => `<g transform="translate(${x} ${y}) scale(${voltear ? -s : s} ${s})">${cont}</g>`;

  // ---------- Persona (pies en y=0) ----------
  // o: { r: ropa, p: pelo, largo, cara: feliz|serio|triste|enojado|dormida|sorpresa, sonrojo, brazos: cruzados|saludo|mano|arriba|libro, voltear }
  function persona(x, y, s, o = {}) {
    const r = o.r || C.denim, p = o.p || C.pelo;
    let h = `<path d="M-14 0 Q-14 -36 0 -36 Q14 -36 14 0 Z" ${F(r)}/>`;
    if (o.largo) h += `<path d="M-11 -46 Q-12 -32 -9 -30 L9 -30 Q12 -32 11 -46 Z" ${F(p)}/>`;
    h += `<circle cy="-48" r="10" ${F(C.piel)}/>`;
    h += `<path d="M-10.5 -47 Q-10 -60 0 -59.5 Q10 -60 10.5 -47 Q6 -54 -2 -53 Q-8 -52 -10.5 -47 Z" ${F(p)}/>`;
    const cara = o.cara || "feliz";
    if (cara === "dormida" || cara === "relajada") h += `<path d="M-6 -48 L-2 -48 M2 -48 L6 -48" ${T(C.tinta, 1.4)}/>`;
    else h += `<circle cx="-3.6" cy="-48.5" r="1.3" ${F(C.tinta)}/><circle cx="3.6" cy="-48.5" r="1.3" ${F(C.tinta)}/>`;
    if (cara === "enojado") h += `<path d="M-6 -53 L-2 -51.5 M6 -53 L2 -51.5" ${T(C.tinta, 1.3)}/>`;
    const boca = { feliz: "M-3.5 -44 Q0 -41 3.5 -44", relajada: "M-3.5 -44 Q0 -41 3.5 -44", serio: "M-3 -43.5 L3 -43.5", enojado: "M-3 -43 L3 -43",
      triste: "M-3.5 -42.5 Q0 -45 3.5 -42.5", dormida: "M-2 -43.5 L2 -43.5" }[cara];
    if (cara === "sorpresa") h += `<circle cy="-43.5" r="1.8" ${F(C.tinta)}/>`;
    else h += `<path d="${boca}" ${T(C.tinta, 1.3)}/>`;
    if (o.sonrojo) h += `<circle cx="-6.5" cy="-45" r="2" ${F(C.rosa)} opacity=".8"/><circle cx="6.5" cy="-45" r="2" ${F(C.rosa)} opacity=".8"/>`;
    const b = o.brazos, piel = T(C.piel, 4.5);
    if (b === "cruzados") h += `<path d="M-11 -24 L9 -20 M11 -24 L-9 -20" ${piel}/>`;
    if (b === "saludo") h += `<path d="M11 -27 L19 -42" ${piel}/><circle cx="20" cy="-45" r="3" ${F(C.piel)}/>`;
    if (b === "mano") h += `<path d="M11 -26 L24 -24" ${piel}/>`;
    if (b === "arriba") h += `<path d="M11 -27 L18 -44 M-11 -27 L-18 -44" ${piel}/>`;
    if (b === "libro") h += `<path d="M-9 -24 L-2 -20 M9 -24 L2 -20" ${piel}/><path d="M-9 -26 L0 -23 L9 -26 L9 -16 L0 -13 L-9 -16 Z" ${F(o.libro || C.acc)}/><path d="M0 -23 V-13" ${T(C.blanco, 1)}/>`;
    return g(x, y, s || 1, h, o.voltear);
  }
  // ---------- Lugares y cosas ----------
  const suelo = (c) => `<rect y="118" width="200" height="32" ${F(c || C.suelo)}/>`;
  const casa = (x, s = 1) => g(x, 120, s, `<rect x="-30" y="-42" width="60" height="42" rx="3" ${F(C.rosa)}/><path d="M-36 -40 L0 -68 L36 -40 Z" ${F(C.acc)}/><rect x="-7" y="-26" width="14" height="26" rx="2" ${F(C.fondo)}/><rect x="13" y="-34" width="10" height="10" rx="2" ${F(C.fondo)}/><rect x="-23" y="-34" width="10" height="10" rx="2" ${F(C.fondo)}/>`);
  const edificio = (x, s = 1) => { let v = ""; for (let f = 0; f < 3; f++) for (let c = 0; c < 3; c++) v += `<rect x="${-23 + c * 18}" y="${-70 + f * 18}" width="10" height="10" rx="2" ${F(C.blanco)}/>`; return g(x, 120, s, `<rect x="-31" y="-80" width="62" height="80" rx="3" ${F(C.polar)}/>${v}<rect x="-7" y="-20" width="14" height="20" rx="2" ${F(C.blanco)}/>`); };
  const hospital = (x) => g(x, 120, 1, `<rect x="-32" y="-70" width="64" height="70" rx="3" ${F(C.blanco)} stroke="#d8cfd8"/><rect x="-6" y="-62" width="12" height="28" ${F(C.acc)}/><rect x="-14" y="-54" width="28" height="12" ${F(C.acc)}/><rect x="-8" y="-20" width="16" height="20" rx="2" ${F(C.polar)}/>`);
  const arbol = (x, s = 1) => g(x, 120, s, `<rect x="-3" y="-34" width="6" height="34" ${F(C.cafe)}/><circle cy="-44" r="18" ${F(C.verde)}/><circle cx="-10" cy="-54" r="11" ${F(C.verde)}/>`);
  const sol = (x, y, r = 12) => `<circle cx="${x}" cy="${y}" r="${r}" ${F(C.sol)}/>`;
  const luna = (x, y) => `<path d="M${x + 3} ${y - 12} A12 12 0 0 0 ${x + 3} ${y + 12} A15 15 0 0 1 ${x + 3} ${y - 12} Z" ${F(C.sol)}/>`;
  const nube = (x, y) => `<g ${F(C.blanco)}><circle cx="${x}" cy="${y}" r="8"/><circle cx="${x + 10}" cy="${y - 4}" r="10"/><circle cx="${x + 21}" cy="${y}" r="8"/></g>`;
  function calendario(x, y, o = {}) {
    let h = "";
    for (let i = (o.hojas || 1) - 1; i >= 0; i--) h += `<rect x="${x + i * 3}" y="${y - i * 3}" width="44" height="38" rx="5" ${F(C.blanco)} stroke="#d8c3d6" stroke-width="1.5"/>`;
    h += `<rect x="${x}" y="${y}" width="44" height="11" rx="5" ${F(C.lila)}/>`;
    if (o.t) h += `<text x="${x + 22}" y="${y + 29}" text-anchor="middle" font-size="${o.tam || 11}" font-weight="700" ${F(C.tinta)} font-family="Quicksand, sans-serif">${o.t}</text>`;
    if (o.dias != null) for (let i = 0; i < 8; i++) h += `<rect x="${x + 6 + (i % 4) * 9}" y="${y + 16 + Math.floor(i / 4) * 9}" width="6" height="6" rx="1" ${F(i < o.dias ? C.rosa : "#f4e6ea")}/>`;
    return h;
  }
  const maleta = (x) => g(x, 120, 1, `<rect x="-11" y="-20" width="22" height="20" rx="4" ${F("#e8c39b")}/><path d="M-5 -20 V-26 H5 V-20" ${T(C.cafe, 2.5)}/>`);
  const mesa = (x, w = 50) => `<rect x="${x - w / 2}" y="90" width="${w}" height="5" rx="2" ${F(C.cafe)}/><rect x="${x - w / 2 + 4}" y="95" width="4" height="25" ${F(C.cafe)}/><rect x="${x + w / 2 - 8}" y="95" width="4" height="25" ${F(C.cafe)}/>`;
  const laptop = (x, y) => `<rect x="${x - 12}" y="${y - 16}" width="24" height="16" rx="2" ${F(C.denim)}/><rect x="${x - 15}" y="${y}" width="30" height="3" rx="1.5" ${F(C.tinta)}/>`;
  const taza = (x, y) => `<rect x="${x - 5}" y="${y - 9}" width="10" height="9" rx="2" ${F(C.blanco)} stroke="${"#cca1c9"}" stroke-width="1.5"/><path d="M${x - 2} ${y - 12} q2 -3 0 -6 M${x + 2} ${y - 12} q2 -3 0 -6" ${T(C.lila, 1.2)}/>`;
  const libros = (x, y, n = 3) => { let h = ""; const cs = [C.acc, C.polar, C.lila, C.menta, C.rosa, C.denim]; for (let i = 0; i < n; i++) h += `<rect x="${x - 13 + (i % 2) * 2}" y="${y - (i + 1) * 6}" width="26" height="6" rx="1.5" ${F(cs[i % cs.length])}/>`; return h; };
  function burbuja(x, y, cont, o = {}) {
    const w = o.w || 34, h = o.h || 26, cola = o.izq ? `M${x + 6} ${y + h} l-6 8 l12 -8` : `M${x + w - 18} ${y + h} l-4 8 l12 -8`;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" ${F(C.blanco)} stroke="#d8c3d6" stroke-width="1.5"/><path d="${cola}" ${F(C.blanco)} stroke="#d8c3d6" stroke-width="1.5"/><rect x="${x + 2}" y="${y + h - 2}" width="${w - 4}" height="3" ${F(C.blanco)}/>${cont}`;
  }
  const texto = (x, y, t, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.ancla || "middle"}" font-size="${o.tam || 13}" font-weight="${o.peso || 700}" ${F(o.c || C.acc)} font-family="Quicksand, sans-serif">${t}</text>`;
  const mundo = (x, y, r = 11) => `<circle cx="${x}" cy="${y}" r="${r}" ${F(C.polar)}/><path d="M${x - 6} ${y - 7} q5 2 3 6 q-4 2 -2 6 M${x + 3} ${y - 2} q5 1 4 5 q-2 4 -5 3" ${F(C.verde)}/>`;
  const corazon = (x, y, s = 1, c) => g(x, y, s, `<path d="M0 6 C-10 -1 -8 -9 -3 -9 C-1 -9 0 -7 0 -6 C0 -7 1 -9 3 -9 C8 -9 10 -1 0 6 Z" ${F(c || C.acc)}/>`);
  const nota = (x, y) => `<path d="M${x} ${y} v-12 l8 -2 v11" ${T(C.tinta, 1.6)}/><circle cx="${x - 2}" cy="${y}" r="2.5" ${F(C.tinta)}/><circle cx="${x + 6}" cy="${y - 3}" r="2.5" ${F(C.tinta)}/>`;
  const guitarra = (x, y, ang = -30) => `<g transform="translate(${x} ${y}) rotate(${ang})"><circle cx="0" cy="4" r="7" ${F("#e8c39b")}/><circle cx="0" cy="-4" r="5.5" ${F("#e8c39b")}/><circle cx="0" cy="3" r="2" ${F(C.cafe)}/><rect x="-1.5" y="-24" width="3" height="20" ${F(C.cafe)}/></g>`;
  const birrete = (x, y) => `<path d="M${x - 14} ${y} L${x} ${y - 6} L${x + 14} ${y} L${x} ${y + 6} Z" ${F(C.tinta)}/><path d="M${x - 7} ${y + 3} v5 q7 4 14 0 v-5" ${F(C.tinta)}/><path d="M${x + 12} ${y + 1} v8" ${T(C.sol, 1.5)}/>`;
  const maletin = (x, y) => `<rect x="${x - 11}" y="${y - 8}" width="22" height="16" rx="3" ${F(C.cafe)}/><path d="M${x - 4} ${y - 8} v-3 h8 v3" ${T(C.cafe, 2)}/>`;
  const medalla = (x, y) => `<path d="M${x - 5} ${y - 16} L${x} ${y - 6} L${x + 5} ${y - 16}" ${T(C.acc, 3)}/><circle cx="${x}" cy="${y}" r="7" ${F(C.sol)}/><path d="M${x} ${y - 3} l1 2.2 2.4 .3 -1.8 1.6 .5 2.4 -2.1 -1.2 -2.1 1.2 .5 -2.4 -1.8 -1.6 2.4 -.3 z" ${F(C.blanco)}/>`;
  const caballete = (x) => `<path d="M${x - 14} 120 L${x} 78 L${x + 14} 120 M${x} 78 V120" ${T(C.cafe, 2.5)}/><rect x="${x - 17}" y="70" width="34" height="28" rx="2" ${F(C.blanco)} stroke="#d8c3d6"/><circle cx="${x - 5}" cy="82" r="5" ${F(C.sol)}/><path d="M${x - 15} 96 q8 -10 16 -4 q6 -6 14 2" ${F(C.verde)}/>`;
  const tv = (x, y, cont) => `<rect x="${x - 24}" y="${y - 18}" width="48" height="34" rx="4" ${F(C.tinta)}/><rect x="${x - 20}" y="${y - 14}" width="40" height="26" rx="2" ${F("#3d3446")}/>${cont || ""}<path d="M${x - 10} ${y + 16} l-4 8 M${x + 10} ${y + 16} l4 8" ${T(C.tinta, 2)}/>`;
  const fantasma = (x, y) => `<path d="M${x - 7} ${y + 8} V${y - 2} a7 7 0 0 1 14 0 V${y + 8} l-3.5 -3 -3.5 3 -3.5 -3 z" ${F(C.blanco)}/><circle cx="${x - 2.5}" cy="${y - 1}" r="1.2" ${F(C.tinta)}/><circle cx="${x + 2.5}" cy="${y - 1}" r="1.2" ${F(C.tinta)}/>`;
  const piano = (x) => { let k = ""; for (let i = 0; i < 6; i++) k += `<rect x="${x - 21 + i * 7}" y="86" width="6" height="12" ${F(C.blanco)}/>`; return `<rect x="${x - 24}" y="72" width="48" height="30" rx="3" ${F(C.tinta)}/>${k}<rect x="${x - 22}" y="102" width="4" height="18" ${F(C.tinta)}/><rect x="${x + 18}" y="102" width="4" height="18" ${F(C.tinta)}/>`; };
  const avion = (x, y) => `<g transform="translate(${x} ${y}) rotate(-15)"><path d="M-16 0 Q-16 -3 -12 -3 L12 -3 Q18 -2 18 0 Q18 2 12 3 L-12 3 Q-16 3 -16 0 Z" ${F(C.blanco)}/><path d="M-2 -3 L4 -13 L8 -13 L5 -3 M-2 3 L4 12 L8 12 L5 3 M-13 -3 L-16 -9 L-12 -9 L-8 -3" ${F(C.polar)}/></g><path d="M${x - 50} ${y + 14} q20 -4 30 -10" ${T("#d8c3d6", 1.5)} stroke-dasharray="3 4"/>`;
  const mapa = (x, y) => `<path d="M${x - 15} ${y - 10} l10 -3 10 3 10 -3 v20 l-10 3 -10 -3 -10 3 z" ${F(C.blanco)} stroke="${"#8fbfa8"}" stroke-width="1.5"/><path d="M${x - 10} ${y + 4} q6 -10 12 -2 q4 4 9 -6" ${T(C.acc, 1.6)} stroke-dasharray="2 3"/>`;
  const marcoRecuerdo = (x, y, w, h, cont) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" ${F(C.fondo)} stroke="#cca1c9" stroke-width="2" stroke-dasharray="4 4"/>${cont}`;
  const cama = (x) => `<rect x="${x - 34}" y="96" width="68" height="16" rx="4" ${F(C.polar)}/><rect x="${x - 34}" y="88" width="20" height="12" rx="5" ${F(C.blanco)}/><rect x="${x - 38}" y="84" width="5" height="36" rx="2" ${F(C.cafe)}/><rect x="${x + 33}" y="96" width="5" height="24" rx="2" ${F(C.cafe)}/>`;
  const espejo = (x) => `<ellipse cx="${x}" cy="74" rx="16" ry="24" ${F(C.polar)} stroke="${"#a07a5a"}" stroke-width="3"/><path d="M${x - 6} 60 l-4 8 M${x - 2} 58 l-6 12" ${T(C.blanco, 2)}/><rect x="${x - 2}" y="98" width="4" height="22" ${F(C.cafe)}/>`;
  const reloj = (x, y, h = 3) => { const a = (h % 12) / 12 * 2 * Math.PI; return `<circle cx="${x}" cy="${y}" r="10" ${F(C.blanco)} stroke="#d8c3d6" stroke-width="1.5"/><path d="M${x} ${y} L${(x + 5 * Math.sin(a)).toFixed(1)} ${(y - 5 * Math.cos(a)).toFixed(1)} M${x} ${y} L${x} ${y - 7}" ${T(C.tinta, 1.5)}/>`; };
  const fila = (x, n) => { let h = ""; const cs = [C.polar, C.menta, C.libros, C.lila, C.rosa]; for (let i = 0; i < n; i++) h += persona(x + i * 18, 120, .62, { r: cs[i % cs.length], cara: "serio", voltear: true }); return h; };
  const zzz = (x, y) => texto(x, y, "z", { tam: 10, c: C.lila }) + texto(x + 7, y - 7, "z", { tam: 12, c: C.lila });
  const bandera = (x, y) => `<rect x="${x}" y="${y}" width="26" height="16" rx="2" ${F(C.blanco)} stroke="#d8c3d6"/><rect x="${x}" y="${y}" width="26" height="4" ${F(C.acc)}/><rect x="${x}" y="${y + 8}" width="26" height="2" ${F(C.acc)}/><rect x="${x}" y="${y + 13}" width="26" height="3" ${F(C.acc)}/><rect x="${x}" y="${y}" width="11" height="9" ${F(C.denim)}/>`;
  const puerta = (x) => `<rect x="${x - 15}" y="66" width="30" height="54" rx="2" ${F(C.libros)}/><circle cx="${x + 9}" cy="94" r="2" ${F(C.cafe)}/><rect x="${x - 12}" y="69" width="18" height="51" ${F("#3d3446")} opacity=".35"/>`;

  // ---------- Piezas extra (unidad 1 ampliada) ----------
  const pizarra = (x, y, t) => `<rect x="${x - 34}" y="${y}" width="68" height="40" rx="3" ${F("#5e7d6a")} stroke="${"#a07a5a"}" stroke-width="3"/>${texto(x, y + 25, t || "H₂O", { tam: 12, c: C.blanco })}`;
  const diploma = (x, y) => `<rect x="${x - 16}" y="${y - 6}" width="32" height="12" rx="6" ${F("#f6ead6")} stroke="#d8c3a8" stroke-width="1.5"/><path d="M${x - 2} ${y - 6} v12 M${x + 2} ${y - 6} v12" ${T(C.acc, 2.5)}/><path d="M${x} ${y + 6} l-4 8 M${x} ${y + 6} l4 8" ${T(C.acc, 2)}/>`;
  const monitor = (x, y) => `<rect x="${x - 20}" y="${y - 16}" width="40" height="28" rx="3" ${F(C.tinta)}/><path d="M${x - 16} ${y - 2} h8 l3 -7 l4 12 l3 -5 h14" ${T(C.menta, 1.8)}/><rect x="${x - 3}" y="${y + 12}" width="6" height="6" ${F(C.tinta)}/>`;
  const caja = (x, y, w = 22) => `<rect x="${x - w / 2}" y="${y - w * .8}" width="${w}" height="${w * .8}" rx="2" ${F("#d9b98f")}/><path d="M${x - w / 2} ${y - w * .55} h${w} M${x} ${y - w * .8} v${w * .25}" ${T("#a07a5a", 1.3)}/>`;
  const farol = (x) => `<rect x="${x - 1.5}" y="70" width="3" height="50" ${F(C.tinta)}/><rect x="${x - 6}" y="62" width="12" height="10" rx="2" ${F(C.sol)}/>`;
  const ampolleta = (x, y) => `<circle cx="${x}" cy="${y}" r="9" ${F(C.sol)}/><rect x="${x - 4}" y="${y + 8}" width="8" height="5" rx="1" ${F(C.tinta)}/><path d="M${x - 15} ${y - 4} l-5 -2 M${x + 15} ${y - 4} l5 -2 M${x} ${y - 14} v-5" ${T(C.sol, 2)}/>`;
  const torta = (x, y, t) => `<rect x="${x - 18}" y="${y - 16}" width="36" height="16" rx="3" ${F(C.rosa)}/><rect x="${x - 18}" y="${y - 20}" width="36" height="6" rx="3" ${F(C.blanco)}/><path d="M${x - 8} ${y - 20} v-8 M${x} ${y - 20} v-8 M${x + 8} ${y - 20} v-8" ${T(C.lila, 2)}/><circle cx="${x - 8}" cy="${y - 30}" r="2" ${F(C.sol)}/><circle cx="${x}" cy="${y - 30}" r="2" ${F(C.sol)}/><circle cx="${x + 8}" cy="${y - 30}" r="2" ${F(C.sol)}/>${t ? texto(x, y - 4, t, { tam: 9, c: C.blanco }) : ""}`;
  const diana = (x, y) => `<circle cx="${x}" cy="${y}" r="16" ${F(C.blanco)} stroke="${"#c9607a"}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="10" ${F(C.rosa)}/><circle cx="${x}" cy="${y}" r="4" ${F(C.acc)}/><path d="M${x + 22} ${y - 14} L${x + 2} ${y - 1}" ${T(C.tinta, 2)}/><path d="M${x + 22} ${y - 14} l3 -5 M${x + 22} ${y - 14} l5 1" ${T(C.tinta, 1.5)}/>`;
  const escalera = (x) => `<path d="M${x} 120 v-10 h18 v-14 h18 v-14 h18 v-14 h18" ${F("none")} stroke="${"#a9c3d9"}" stroke-width="6" stroke-linejoin="round"/>`;
  const estante = (x, y) => libros(x, y, 4) + libros(x + 30, y, 3) + `<rect x="${x - 16}" y="${y}" width="62" height="4" ${F(C.cafe)}/>`;
  const micro = (x) => `<rect x="${x - 22}" y="96" width="44" height="20" rx="5" ${F(C.sol)}/><rect x="${x - 18}" y="100" width="9" height="7" rx="1" ${F(C.blanco)}/><rect x="${x - 6}" y="100" width="9" height="7" rx="1" ${F(C.blanco)}/><rect x="${x + 6}" y="100" width="9" height="7" rx="1" ${F(C.blanco)}/><circle cx="${x - 12}" cy="117" r="4" ${F(C.tinta)}/><circle cx="${x + 12}" cy="117" r="4" ${F(C.tinta)}/>`;
  const estrellas = (pts, c) => pts.map(([x, y, t]) => texto(x, y, "★", { tam: t || 12, c: c || C.sol })).join("");
  const flecha = (x1, y1, x2, y2, c) => `<path d="M${x1} ${y1} L${x2} ${y2}" ${T(c || C.acc, 2.5)} stroke-dasharray="4 4"/><path d="M${x2} ${y2} l-7 -3 M${x2} ${y2} l-3 -7" ${T(c || C.acc, 2.5)}/>`;
  const sofa = (x) => `<rect x="${x - 30}" y="98" width="60" height="16" rx="6" ${F(C.libros)}/><rect x="${x - 34}" y="92" width="10" height="24" rx="4" ${F(C.libros)}/><rect x="${x + 24}" y="92" width="10" height="24" rx="4" ${F(C.libros)}/>`;

  // ---------- Piezas extra (unidades 2 y 3) ----------
  const despertador = (x, y, sonando) => `<circle cx="${x}" cy="${y}" r="12" ${F(C.acc)}/><circle cx="${x}" cy="${y}" r="9" ${F(C.blanco)}/><path d="M${x} ${y} v-6 M${x} ${y} h4" ${T(C.tinta, 1.6)}/><circle cx="${x - 9}" cy="${y - 11}" r="4" ${F(C.acc)}/><circle cx="${x + 9}" cy="${y - 11}" r="4" ${F(C.acc)}/><path d="M${x - 8} ${y + 11} l-3 5 M${x + 8} ${y + 11} l3 5" ${T(C.tinta, 2)}/>${sonando ? `<path d="M${x - 20} ${y - 10} q-4 10 0 20 M${x + 20} ${y - 10} q4 10 0 20" ${T(C.acc, 1.8)}/>` : ""}`;
  const camisa = (x, y, c) => `<path d="M${x - 14} ${y - 10} l8 -6 h12 l8 6 l-5 7 l-4 -2 v19 h-14 v-19 l-4 2 z" ${F(c || C.polar)}/>`;
  const platos = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="18" ry="4" ${F(C.blanco)} stroke="#d8c3d6"/><ellipse cx="${x}" cy="${y - 5}" rx="18" ry="4" ${F(C.blanco)} stroke="#d8c3d6"/><ellipse cx="${x}" cy="${y - 10}" rx="18" ry="4" ${F(C.blanco)} stroke="#d8c3d6"/><circle cx="${x + 20}" cy="${y - 20}" r="3" ${F(C.polar)}/><circle cx="${x + 26}" cy="${y - 26}" r="2" ${F(C.polar)}/><circle cx="${x + 14}" cy="${y - 28}" r="2.5" ${F(C.polar)}/>`;
  const lavadora = (x) => `<rect x="${x - 20}" y="76" width="40" height="44" rx="4" ${F(C.blanco)} stroke="#d8c3d6" stroke-width="2"/><circle cx="${x}" cy="102" r="12" ${F(C.polar)} stroke="#a9c3d9" stroke-width="3"/><circle cx="${x + 12}" cy="83" r="2" ${F(C.acc)}/>`;
  const escoba = (x) => `<path d="M${x} 60 L${x + 8} 104" ${T(C.cafe, 3)}/><path d="M${x - 2} 104 h20 l-4 16 h-12 z" ${F(C.sol)}/>`;
  const bolsaBasura = (x) => `<path d="M${x - 14} 120 q-4 -22 6 -30 l-3 -6 h22 l-3 6 q10 8 6 30 z" ${F(C.tinta)}/><path d="M${x - 4} 86 l4 -6 l4 6" ${T(C.tinta, 2)}/>`;
  const botella = (x, y, c) => `<rect x="${x - 6}" y="${y - 26}" width="12" height="26" rx="4" ${F(c || C.polar)} opacity=".9"/><rect x="${x - 3}" y="${y - 32}" width="6" height="7" rx="1" ${F(C.acc)}/><rect x="${x - 6}" y="${y - 18}" width="12" height="7" ${F(C.blanco)}/>`;
  const pesa = (x, y) => `<rect x="${x - 12}" y="${y - 2}" width="24" height="4" ${F(C.tinta)}/><rect x="${x - 18}" y="${y - 8}" width="6" height="16" rx="2" ${F(C.denim)}/><rect x="${x + 12}" y="${y - 8}" width="6" height="16" rx="2" ${F(C.denim)}/>`;
  const checklist = (x, y, n = 3, hechos = 3) => { let h = `<rect x="${x - 18}" y="${y}" width="36" height="${12 + n * 10}" rx="3" ${F(C.blanco)} stroke="#d8c3d6" stroke-width="1.5"/>`; for (let i = 0; i < n; i++) { const yy = y + 10 + i * 10; h += `<rect x="${x - 13}" y="${yy - 4}" width="6" height="6" rx="1" ${F("none")} stroke="${"#cca1c9"}" stroke-width="1.3"/>${i < hechos ? `<path d="M${x - 12} ${yy - 1} l2 2 l4 -5" ${T(C.acc, 1.6)}/>` : ""}<path d="M${x - 4} ${yy - 1} h15" ${T("#d8c3d6", 1.5)}/>`; } return h; };
  const papeles = (x, y, n = 4) => { let h = ""; for (let i = 0; i < n; i++) h += `<rect x="${x - 14 + (i % 2) * 2}" y="${y - (i + 1) * 4}" width="28" height="4" ${F(i % 2 ? "#f4ecef" : C.blanco)} stroke="#d8c3d6" stroke-width=".8"/>`; return h; };
  const olla = (x, y, vapor) => `<rect x="${x - 18}" y="${y - 18}" width="36" height="18" rx="3" ${F("#a7a2b0")}/><rect x="${x - 21}" y="${y - 20}" width="42" height="5" rx="2" ${F("#8b8595")}/><rect x="${x - 26}" y="${y - 14}" width="6" height="3" ${F("#8b8595")}/><rect x="${x + 20}" y="${y - 14}" width="6" height="3" ${F("#8b8595")}/>${vapor ? `<path d="M${x - 6} ${y - 24} q4 -6 0 -12 M${x + 4} ${y - 24} q4 -6 0 -12" ${T(C.lila, 1.6)}/>` : ""}`;
  const tabla = (x, y) => `<rect x="${x - 22}" y="${y - 8}" width="44" height="10" rx="3" ${F("#d9b98f")}/><path d="M${x + 6} ${y - 10} l16 -10" ${T("#a7a2b0", 4)}/><path d="M${x - 14} ${y - 10} h4 M${x - 6} ${y - 10} h4" ${T("#f0a35e", 4)}/>`;
  const carro = (x) => `<path d="M${x - 24} 84 h6 l6 24 h26 l6 -18 h-36" ${T(C.tinta, 2.5)}/><circle cx="${x - 8}" cy="114" r="3.5" ${F(C.tinta)}/><circle cx="${x + 10}" cy="114" r="3.5" ${F(C.tinta)}/><rect x="${x - 10}" y="80" width="10" height="10" rx="1" ${F(C.menta)}/><rect x="${x + 2}" y="84" width="8" height="8" rx="1" ${F(C.rosa)}/>`;
  const gondola = (x, vacia) => { let h = `<rect x="${x - 22}" y="40" width="44" height="80" rx="2" ${F("#e8dfe6")}/>`; const cs = [C.rosa, C.polar, C.menta, C.sol, C.lila]; [56, 80, 104].forEach((yy, f) => { h += `<rect x="${x - 22}" y="${yy}" width="44" height="3" ${F(C.cafe)}/>`; if (!vacia) for (let i = 0; i < 4; i++) h += `<rect x="${x - 19 + i * 10}" y="${yy - 12}" width="8" height="12" rx="1" ${F(cs[(i + f) % cs.length])}/>`; }); return h; };
  const cajaReg = (x) => `<rect x="${x - 26}" y="92" width="52" height="28" rx="3" ${F(C.denim)}/><rect x="${x - 10}" y="78" width="20" height="14" rx="2" ${F(C.tinta)}/><rect x="${x - 7}" y="81" width="14" height="6" ${F(C.menta)}/>`;
  const pizza = (x, y) => `<path d="M${x - 12} ${y - 14} L${x + 12} ${y - 14} L${x} ${y + 10} Z" ${F(C.sol)}/><path d="M${x - 13} ${y - 16} h26" ${T("#d9a95b", 4)}/><circle cx="${x - 4}" cy="${y - 8}" r="2.5" ${F(C.acc)}/><circle cx="${x + 4}" cy="${y - 6}" r="2.5" ${F(C.acc)}/><circle cx="${x}" cy="${y + 1}" r="2" ${F(C.acc)}/>`;
  const horno = (x) => `<rect x="${x - 22}" y="72" width="44" height="48" rx="4" ${F("#b8b0bd")}/><rect x="${x - 16}" y="86" width="32" height="24" rx="3" ${F("#4a4252")}/><rect x="${x - 12}" y="96" width="24" height="3" ${F(C.sol)}/><circle cx="${x - 10}" cy="79" r="2.5" ${F(C.tinta)}/><circle cx="${x}" cy="79" r="2.5" ${F(C.tinta)}/><circle cx="${x + 10}" cy="79" r="2.5" ${F(C.tinta)}/>`;
  const sarten = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="16" ry="6" ${F("#4a4252")}/><path d="M${x + 15} ${y} h16" ${T("#4a4252", 4)}/>`;
  const huevo = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="5" ${F(C.blanco)}/><circle cx="${x}" cy="${y}" r="3" ${F(C.sol)}/>`;
  const microondas = (x, y) => `<rect x="${x - 22}" y="${y - 16}" width="44" height="28" rx="3" ${F("#b8b0bd")}/><rect x="${x - 18}" y="${y - 12}" width="26" height="20" rx="2" ${F("#4a4252")}/><rect x="${x + 11}" y="${y - 10}" width="6" height="4" ${F(C.menta)}/>`;
  const plato = (x, y, comida) => `<ellipse cx="${x}" cy="${y}" rx="18" ry="5" ${F(C.blanco)} stroke="#d8c3d6"/>${comida === "vacio" ? "" : comida === "sopa" ? `<ellipse cx="${x}" cy="${y - 1}" rx="12" ry="3" ${F("#e8c39b")}/>` : comida === "ensalada" ? `<circle cx="${x - 5}" cy="${y - 4}" r="5" ${F("#8fbfa8")}/><circle cx="${x + 4}" cy="${y - 5}" r="5" ${F("#a9d0a0")}/><circle cx="${x}" cy="${y - 7}" r="3" ${F(C.acc)}/>` : `<ellipse cx="${x}" cy="${y - 4}" rx="10" ry="5" ${F("#d9a95b")}/><rect x="${x - 9}" y="${y - 6}" width="18" height="3" ${F("#8fbfa8")}/>`}`;
  const carta = (x, y) => `<rect x="${x - 12}" y="${y - 18}" width="24" height="32" rx="3" ${F(C.denim)}/><rect x="${x - 8}" y="${y - 12}" width="16" height="2" ${F(C.blanco)}/><rect x="${x - 8}" y="${y - 6}" width="12" height="2" ${F(C.blanco)}/><rect x="${x - 8}" y="${y}" width="14" height="2" ${F(C.blanco)}/>`;
  const bolsa = (x, c) => `<path d="M${x - 14} 96 h28 l3 24 h-34 z" ${F(c || C.libros)}/><path d="M${x - 6} 96 q0 -10 6 -10 q6 0 6 10" ${T(C.tinta, 1.8)}/>`;
  const etiqueta = (x, y, t) => `<path d="M${x - 16} ${y - 9} h24 l8 9 l-8 9 h-24 z" ${F(C.sol)}/><circle cx="${x + 9}" cy="${y}" r="2" ${F(C.blanco)}/>${texto(x - 4, y + 4, t, { tam: 9, c: C.tinta })}`;
  const tarjeta = (x, y) => `<rect x="${x - 14}" y="${y - 9}" width="28" height="18" rx="3" ${F(C.denim)}/><rect x="${x - 14}" y="${y - 4}" width="28" height="4" ${F(C.tinta)}/><rect x="${x - 10}" y="${y + 3}" width="8" height="3" ${F(C.sol)}/>`;
  const billete = (x, y) => `<rect x="${x - 15}" y="${y - 8}" width="30" height="16" rx="2" ${F("#a9d0a0")}/><circle cx="${x}" cy="${y}" r="4" ${F("#7fb57a")}/>`;
  const boleta = (x, y) => `<path d="M${x - 10} ${y - 18} h20 v34 l-3.3 -3 l-3.3 3 l-3.4 -3 l-3.3 3 l-3.3 -3 l-3.4 3 z" ${F(C.blanco)} stroke="#d8c3d6"/><path d="M${x - 6} ${y - 11} h12 M${x - 6} ${y - 5} h9 M${x - 6} ${y + 1} h12" ${T("#cca1c9", 1.5)}/>`;
  const vestido = (x, y, c) => `<path d="M${x - 6} ${y - 18} h12 l2 8 l8 26 h-32 l8 -26 z" ${F(c || C.rosa)}/><path d="M${x} ${y - 18} v-5 q0 -3 3 -3" ${T(C.tinta, 1.5)}/>`;
  const aji = (x, y) => `<path d="M${x - 14} ${y - 4} q12 -10 26 0 q-6 10 -26 4 z" ${F("#d9534f")}/><path d="M${x + 12} ${y - 4} q4 -4 2 -8" ${T("#7fb57a", 2.5)}/>`;
  const hamburguesa = (x, y) => `<path d="M${x - 16} ${y - 8} q16 -16 32 0 z" ${F("#d9a95b")}/><rect x="${x - 17}" y="${y - 8}" width="34" height="4" rx="2" ${F("#8fbfa8")}/><rect x="${x - 16}" y="${y - 4}" width="32" height="5" rx="2" ${F("#8b5a3c")}/><rect x="${x - 16}" y="${y + 1}" width="32" height="5" rx="2" ${F("#d9a95b")}/>`;
  const papas = (x, y) => `<path d="M${x - 8} ${y - 18} v-6 M${x - 3} ${y - 18} v-9 M${x + 2} ${y - 18} v-7 M${x + 7} ${y - 18} v-8" ${T(C.sol, 3)}/><path d="M${x - 10} ${y - 18} h20 l-3 18 h-14 z" ${F(C.acc)}/>`;
  const manzana = (x, y, c) => `<circle cx="${x}" cy="${y}" r="7" ${F(c || "#d9534f")}/><path d="M${x} ${y - 7} q2 -4 5 -4" ${T("#7fb57a", 2)}/>`;
  const zanahoria = (x, y) => `<path d="M${x - 3} ${y - 10} l6 0 l-3 18 z" ${F("#f0a35e")}/><path d="M${x} ${y - 10} l-3 -6 M${x} ${y - 10} l3 -6" ${T("#7fb57a", 2)}/>`;
  const tupper = (x, y) => `<rect x="${x - 16}" y="${y - 12}" width="32" height="14" rx="3" ${F(C.polar)} opacity=".85"/><rect x="${x - 17}" y="${y - 15}" width="34" height="4" rx="2" ${F(C.denim)}/><circle cx="${x - 5}" cy="${y - 5}" r="3" ${F("#d9a95b")}/><circle cx="${x + 5}" cy="${y - 5}" r="3" ${F("#8fbfa8")}/>`;
  const auto = (x, c) => `<path d="M${x - 18} 112 v-8 l6 -8 h20 l6 8 h4 v8 z" ${F(c || C.rosa)}/><rect x="${x - 9}" y="99" width="8" height="5" ${F(C.blanco)}/><rect x="${x + 2}" y="99" width="8" height="5" ${F(C.blanco)}/><circle cx="${x - 10}" cy="113" r="4" ${F(C.tinta)}/><circle cx="${x + 10}" cy="113" r="4" ${F(C.tinta)}/>`;
  const celular = (x, y) => `<rect x="${x - 6}" y="${y - 11}" width="12" height="22" rx="2.5" ${F(C.tinta)}/><rect x="${x - 4}" y="${y - 8}" width="8" height="14" rx="1" ${F(C.polar)}/>`;
  const helado = (x, y) => `<path d="M${x - 7} ${y - 6} l7 18 l7 -18 z" ${F("#e8c39b")}/><circle cx="${x}" cy="${y - 10}" r="8" ${F(C.rosa)}/><circle cx="${x + 2}" cy="${y - 17}" r="5" ${F(C.blanco)}/>`;
  const lluvia = (x, y) => nube(x, y) + `<path d="M${x - 2} ${y + 12} l-3 8 M${x + 8} ${y + 12} l-3 8 M${x + 18} ${y + 12} l-3 8" ${T(C.denim, 2)}/>`;
  const tazaVaso = (x, y) => `<path d="M${x - 7} ${y - 18} h14 l-2 18 h-10 z" ${F(C.blanco)} stroke="#d8c3d6"/><rect x="${x - 8}" y="${y - 21}" width="16" height="4" rx="1" ${F(C.cafe)}/><rect x="${x - 6}" y="${y - 12}" width="12" height="5" ${F(C.cafe)}/>`;
  const mani = (x, y) => `<ellipse cx="${x - 3}" cy="${y}" rx="5" ry="4" ${F("#d9b98f")}/><ellipse cx="${x + 4}" cy="${y - 1}" rx="5" ry="4" ${F("#d9b98f")}/>`;
  const tachado = (x, y, r = 16) => `<circle cx="${x}" cy="${y}" r="${r}" ${F("none")} stroke="${"#c9607a"}" stroke-width="3"/><path d="M${x - r * .7} ${y + r * .7} L${x + r * .7} ${y - r * .7}" ${T(C.acc, 3)}/>`;
  const tienda = (x, t) => `<rect x="${x - 34}" y="54" width="68" height="66" rx="3" ${F(C.blanco)} stroke="#d8c3d6" stroke-width="2"/><path d="M${x - 38} 54 h76 l-6 -12 h-64 z" ${F(C.acc)}/>${texto(x, 66, t, { tam: 9, c: C.tinta })}<rect x="${x - 26}" y="76" width="22" height="20" rx="2" ${F(C.polar)}/><rect x="${x + 4}" y="76" width="22" height="44" rx="2" ${F(C.polar)}/>`;
  const mesero = (x, o = {}) => persona(x, 120, 1, Object.assign({ r: C.tinta, p: P.pelo2, brazos: "mano" }, o)) + `<rect x="${x + (o.voltear ? -30 : 22)}" y="${86}" width="9" height="12" rx="1" ${F(C.blanco)} stroke="#d8c3d6"/>`;

  // ---------- Piezas extra (unidad 4) ----------
  const montana = (x, w = 90, h = 70, c) => `<path d="M${x - w / 2} 120 L${x} ${120 - h} L${x + w / 2} 120 Z" ${F(c || "#a9b8c9")}/><path d="M${x - w * .12} ${120 - h * .76} L${x} ${120 - h} L${x + w * .12} ${120 - h * .76} l-6 5 l-6 -4 l-6 4 z" ${F(C.blanco)}/>`;
  const pelota = (x, y, r = 8) => `<circle cx="${x}" cy="${y}" r="${r}" ${F(C.blanco)} stroke="${"#4a4252"}" stroke-width="1.5"/><path d="M${x} ${y - 3} l3 2 l-1 3.5 h-4 l-1 -3.5 z" ${F("#4a4252")}/>`;
  const arco = (x) => `<path d="M${x - 30} 120 V80 H${x + 30} V120" ${T(C.blanco, 4)}/><path d="M${x - 26} 84 h52 M${x - 26} 94 h52 M${x - 26} 104 h52 M${x - 16} 82 v38 M${x} 82 v38 M${x + 16} 82 v38" ${T("#d8cfd8", 1)}/>`;
  const trofeo = (x, y) => `<path d="M${x - 12} ${y - 20} h24 v8 q0 12 -12 12 q-12 0 -12 -12 z" ${F(C.sol)}/><path d="M${x - 12} ${y - 16} q-8 0 -8 6 q0 6 8 6 M${x + 12} ${y - 16} q8 0 8 6 q0 6 -8 6" ${T(C.sol, 2.5)}/><rect x="${x - 3}" y="${y}" width="6" height="8" ${F(C.sol)}/><rect x="${x - 10}" y="${y + 8}" width="20" height="5" rx="1" ${F("#d9a95b")}/>`;
  const escenario = () => `<rect x="20" y="96" width="160" height="10" rx="2" ${F(C.cafe)}/><path d="M20 22 q40 20 80 0 q40 20 80 0" ${F(C.acc)} opacity=".85"/>`;
  const microfono = (x, y) => `<circle cx="${x}" cy="${y}" r="5" ${F("#4a4252")}/><path d="M${x} ${y + 5} v30" ${T("#4a4252", 2)}/><path d="M${x - 8} ${y + 35} h16" ${T("#4a4252", 2)}/>`;
  const entrada = (x, y, t) => `<path d="M${x - 26} ${y - 14} h52 v8 a6 6 0 0 0 0 12 v8 h-52 v-8 a6 6 0 0 0 0 -12 z" ${F(C.sol)}/><path d="M${x + 10} ${y - 14} v28" ${T("#d9a95b", 1.5)} stroke-dasharray="3 3"/>${texto(x - 8, y + 4, t || "★", { tam: 11, c: C.tinta })}`;
  const globo = (x, y, c) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="11" ${F(c || C.rosa)}/><path d="M${x} ${y + 11} q-3 10 2 22" ${T("#b8b0bd", 1)}/>`;
  const paraguas = (x, y, c) => `<path d="M${x - 22} ${y} q22 -24 44 0 z" ${F(c || C.lila)}/><path d="M${x} ${y} v24 q0 5 -5 5" ${T(C.tinta, 2)}/>`;
  const regalo = (x, y) => `<rect x="${x - 12}" y="${y - 16}" width="24" height="18" rx="2" ${F(C.rosa)}/><rect x="${x - 14}" y="${y - 20}" width="28" height="6" rx="2" ${F(C.acc)}/><rect x="${x - 2}" y="${y - 20}" width="4" height="22" ${F(C.sol)}/><path d="M${x} ${y - 20} q-8 -8 -10 -2 q2 4 10 2 q8 -8 10 -2 q-2 4 -10 2" ${F(C.sol)}/>`;
  const palomitas = (x, y) => `<path d="M${x - 9} ${y - 18} h18 l-3 18 h-12 z" ${F(C.blanco)} stroke="${"#c9607a"}" stroke-width="1"/><path d="M${x - 5} ${y - 18} v18 M${x + 1} ${y - 18} v18" ${T(C.acc, 2)}/>${[[-6, -21], [0, -24], [6, -21], [-2, -19], [4, -18]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${y + dy}" r="3.5" ${F("#f6ead6")}/>`).join("")}`;
  const camara = (x, y) => `<rect x="${x - 12}" y="${y - 8}" width="24" height="16" rx="3" ${F("#4a4252")}/><rect x="${x - 6}" y="${y - 11}" width="8" height="4" rx="1" ${F("#4a4252")}/><circle cx="${x}" cy="${y}" r="5" ${F(C.polar)} stroke="${C.blanco}" stroke-width="1.5"/>`;
  const monumento = (x) => `<rect x="${x - 26}" y="70" width="52" height="50" ${F("#e8dfd0")}/><path d="M${x - 30} 70 h60 l-30 -24 z" ${F("#d9c7a8")}/>${[-18, -6, 6, 18].map(dx => `<rect x="${x + dx - 3}" y="76" width="6" height="40" ${F(C.blanco)}/>`).join("")}`;
  const dado = (x, y, n = 3) => `<rect x="${x - 7}" y="${y - 7}" width="14" height="14" rx="3" ${F(C.blanco)} stroke="#d8c3d6"/>${[[-3, -3], [0, 0], [3, 3]].slice(0, n).map(([dx, dy]) => `<circle cx="${x + dx}" cy="${y + dy}" r="1.3" ${F(C.tinta)}/>`).join("")}`;
  const tablero = (x, y) => { let h = `<rect x="${x - 22}" y="${y - 6}" width="44" height="12" rx="2" ${F(C.blanco)} stroke="#d8c3d6"/>`; for (let i = 0; i < 6; i++) h += `<rect x="${x - 20 + i * 7}" y="${y - 4}" width="6" height="8" ${F(i % 2 ? C.rosa : C.menta)}/>`; return h; };
  const corona = (x, y) => `<path d="M${x - 10} ${y} l2 -10 l4 5 l4 -8 l4 8 l4 -5 l2 10 z" ${F(C.sol)}/>`;
  const relojArena = (x, y) => `<path d="M${x - 9} ${y - 14} h18 M${x - 9} ${y + 14} h18" ${T(C.cafe, 3)}/><path d="M${x - 7} ${y - 12} q0 10 7 12 q7 -2 7 -12 z M${x - 7} ${y + 12} q0 -10 7 -12 q7 2 7 12 z" ${F(C.polar)}/><path d="M${x - 4} ${y + 12} q4 -6 8 0 z" ${F(C.sol)}/>`;
  const pin = (x, y, c) => `<path d="M${x} ${y + 12} q-10 -12 -10 -18 a10 10 0 0 1 20 0 q0 6 -10 18 z" ${F(c || C.acc)}/><circle cx="${x}" cy="${y - 6}" r="3.5" ${F(C.blanco)}/>`;
  const bufanda = (x, y) => `<path d="M${x - 10} ${y} h20 v5 h-20 z M${x + 4} ${y + 4} v12 h5 v-12" ${F(C.acc)}/>`;
  const banderin = (x, y, c) => `<path d="M${x} ${y} v30" ${T(C.cafe, 2)}/><path d="M${x} ${y} l18 6 l-18 6 z" ${F(c || C.acc)}/>`;
  const marcador = (x, y, t) => `<rect x="${x - 24}" y="${y - 12}" width="48" height="24" rx="3" ${F("#4a4252")}/>${texto(x, y + 5, t, { tam: 13, c: C.sol })}`;
  const viento = (x, y) => `<path d="M${x} ${y} h26 q8 0 6 -6 M${x + 6} ${y + 10} h30 q8 0 6 6" ${T("#b8c6d6", 2)}/>`;

  // ---------- Piezas extra (unidad 5) ----------
  const lagrima = (x, y) => `<path d="M${x} ${y} q-3 5 0 7 q3 -2 0 -7 z" ${F("#8fb3d9")}/>`;
  const sudor = (x, y) => `<path d="M${x} ${y} q-4 6 0 9 q4 -3 0 -9 z" ${F("#a9c9e6")}/>`;
  const enojo = (x, y) => `<path d="M${x - 6} ${y - 2} q3 -1 3 -5 M${x + 6} ${y - 2} q-3 -1 -3 -5 M${x - 6} ${y + 4} q3 1 3 5 M${x + 6} ${y + 4} q-3 1 -3 5" ${T("#d9534f", 2)}/>`;
  const ola = (x, y) => `<path d="M${x - 40} ${y} q10 -24 30 -18 q-12 6 -6 16 q12 -26 36 -14 q-10 4 -6 14 h26 v${120 - y} h-80 z" ${F("#a9c3d9")}/>`;
  const balanza = (x, y) => `<path d="M${x} ${y} v40 M${x - 12} ${y + 40} h24 M${x - 26} ${y + 4} L${x + 26} ${y - 6}" ${T(C.cafe, 2.5)}/><path d="M${x - 34} ${y + 18} h16 l-8 -14 z M${x + 18} ${y + 8} h16 l-8 -14 z" ${F(C.sol)}/>`;
  const robot = (x, y) => `<rect x="${x - 12}" y="${y - 14}" width="24" height="18" rx="4" ${F("#b8c6d6")}/><circle cx="${x - 5}" cy="${y - 6}" r="2.5" ${F(C.acc)}/><circle cx="${x + 5}" cy="${y - 6}" r="2.5" ${F(C.acc)}/><path d="M${x} ${y - 14} v-6" ${T(C.tinta, 1.5)}/><circle cx="${x}" cy="${y - 21}" r="2" ${F(C.sol)}/><rect x="${x - 10}" y="${y + 5}" width="20" height="16" rx="3" ${F("#9aabc0")}/>`;
  const garabato = (x, y) => `<path d="M${x - 14} ${y} q6 -12 12 0 t12 0 M${x - 10} ${y + 8} l8 -6 l4 8 l8 -10" ${T(C.acc, 1.8)}/>`;
  const pulgar = (x, y, abajo) => `<g transform="translate(${x} ${y}) ${abajo ? "rotate(180)" : ""}"><rect x="-8" y="-2" width="14" height="12" rx="3" ${F(C.piel)}/><rect x="-6" y="-12" width="6" height="12" rx="3" ${F(C.piel)}/></g>`;
  const corazonRoto = (x, y) => corazon(x, y, 1.3, C.acc) + `<path d="M${x} ${y - 8} l-3 5 l4 3 l-3 6" ${T(C.blanco, 1.8)}/>`;
  const curita = (x, y) => `<rect x="${x - 10}" y="${y - 4}" width="20" height="8" rx="4" ${F("#f0c8a0")} transform="rotate(-30 ${x} ${y})"/>`;

  // ---------- Piezas extra (unidad 6) ----------
  const microscopio = (x, y) => `<rect x="${x - 14}" y="${y - 4}" width="28" height="6" rx="2" ${F("#4a4252")}/><path d="M${x + 6} ${y - 4} q0 -20 -8 -30" ${T("#8b8595", 5)}/><rect x="${x - 12}" y="${y - 44}" width="9" height="20" rx="2" ${F("#a7a2b0")} transform="rotate(-20 ${x - 8} ${y - 34})"/><rect x="${x - 10}" y="${y - 16}" width="16" height="3" ${F("#4a4252")}/>`;
  const matraz = (x, y, c) => `<path d="M${x - 4} ${y - 26} h8 v8 l10 18 h-28 l10 -18 z" ${F(C.blanco)} stroke="#d8c3d6" stroke-width="1.5"/><path d="M${x - 11} ${y - 6} h22 l3 6 h-28 z" ${F(c || C.menta)}/>`;
  const tarjetas = (x, y) => `<rect x="${x - 16}" y="${y - 12}" width="28" height="18" rx="2" ${F(C.sol)} transform="rotate(-8 ${x} ${y})"/><rect x="${x - 12}" y="${y - 10}" width="28" height="18" rx="2" ${F(C.blanco)} stroke="#d8c3d6"/>${texto(x + 2, y + 2, "A↔B", { tam: 8, c: C.tinta })}`;
  const sobre = (x, y) => `<rect x="${x - 16}" y="${y - 11}" width="32" height="22" rx="2" ${F(C.blanco)} stroke="#d8c3d6" stroke-width="1.5"/><path d="M${x - 16} ${y - 11} l16 12 l16 -12" ${T("#cca1c9", 1.5)}/>`;
  const mochila = (x, y, c) => `<rect x="${x - 10}" y="${y - 22}" width="20" height="22" rx="6" ${F(c || C.denim)}/><rect x="${x - 7}" y="${y - 10}" width="14" height="7" rx="2" ${F(C.blanco)} opacity=".5"/><path d="M${x - 5} ${y - 22} q5 -6 10 0" ${T(C.tinta, 1.5)}/>`;
  const hojaNota = (x, y, t, c) => `<rect x="${x - 14}" y="${y - 18}" width="28" height="36" rx="2" ${F(C.blanco)} stroke="#d8c3d6" stroke-width="1.5"/>${texto(x, y + 4, t, { tam: 11, c: c || C.acc })}<path d="M${x - 9} ${y + 10} h18" ${T("#d8c3d6", 1.2)}/>`;
  const auditorio = () => [0, 1, 2].map(f => `<rect x="${30 + f * 8}" y="${86 + f * 12}" width="${140 - f * 16}" height="6" rx="2" ${F(C.cafe)} opacity=".7"/>`).join("");
  const pupitre = (x) => `<rect x="${x - 16}" y="96" width="32" height="4" rx="1" ${F(C.cafe)}/><rect x="${x - 2}" y="100" width="4" height="20" ${F(C.cafe)}/>`;

  // ---------- Piezas extra (unidad 7) ----------
  const proyeccion = (x, y, dentro) => `<rect x="${x - 36}" y="${y}" width="72" height="46" rx="2" ${F(C.blanco)} stroke="#d8c3d6" stroke-width="1.5"/><rect x="${x - 38}" y="${y - 3}" width="76" height="4" rx="2" ${F("#8b8595")}/>${dentro || ""}`;
  const barras = (x, y, vals, c) => vals.map((v, i) => `<rect x="${x + i * 12}" y="${y - v}" width="8" height="${v}" rx="1" ${F(Array.isArray(c) ? c[i % c.length] : (c || C.denim))}/>`).join("") + `<path d="M${x - 3} ${y} h${vals.length * 12 + 3}" ${T(C.tinta, 1.2)}/>`;
  const lineaGraf = (x, y, sube, c) => `<path d="M${x} ${y} v-34 M${x} ${y} h50" ${T(C.tinta, 1.2)}/><path d="${sube ? `M${x + 4} ${y - 6} l12 -6 l10 4 l20 -22` : `M${x + 4} ${y - 30} l12 4 l10 8 l20 12`}" ${T(c || (sube ? "#4f9a74" : C.acc), 2.5)}/>`;
  const paperDoc = (x, y, t) => `<rect x="${x - 22}" y="${y - 30}" width="44" height="60" rx="2" ${F(C.blanco)} stroke="#d8c3d6" stroke-width="1.5"/><rect x="${x - 16}" y="${y - 24}" width="32" height="5" rx="1" ${F(C.acc)} opacity=".8"/>${t ? texto(x, y - 12, t, { tam: 6, c: C.tinta }) : ""}<path d="M${x - 16} ${y - 6} h13 M${x + 3} ${y - 6} h13 M${x - 16} ${y} h13 M${x + 3} ${y} h13 M${x - 16} ${y + 6} h13 M${x + 3} ${y + 6} h13 M${x - 16} ${y + 12} h13 M${x + 3} ${y + 12} h10 M${x - 16} ${y + 18} h10" ${T("#cca1c9", 1.2)}/>`;
  const lupa = (x, y) => `<circle cx="${x}" cy="${y}" r="10" ${F(C.blanco)} fill-opacity=".5" stroke="#4a4252" stroke-width="2.5"/><path d="M${x + 7} ${y + 7} l9 9" ${T("#4a4252", 3.5)}/>`;
  const comillas = (x, y, c) => texto(x, y, "“ ”", { tam: 18, c: c || C.acc });
  // Línea de tiempo: modo "hasta" (tramo que llega a ahora) o "punto" (un momento cerrado del pasado)
  const lineaTiempo = (modo, xp, et) => `<path d="M24 22 h150" ${T("#b9adb8", 1.5)}/><path d="M170 18 l6 4 l-6 4" ${F("#b9adb8")}/><circle cx="164" cy="22" r="3.5" ${F(C.acc)}/>${texto(164, 13, "ahora", { tam: 7, c: C.acc })}` + (modo === "hasta" ? `<path d="M${xp} 22 H162" ${T(C.menta, 5)} stroke-linecap="round" opacity=".9"/><circle cx="${xp}" cy="22" r="3" ${F(C.menta)}/>` : `<circle cx="${xp}" cy="22" r="5" ${F(C.denim)}/>`) + (et ? texto(xp, 38, et, { tam: 7, c: C.tinta }) : "");

  // ---------- Piezas extra (unidad 8) ----------
  const LAB = "#e6eef5";
  const VID = `fill="#f4fbff" stroke="#b8c7d6" stroke-width="1.5"`;
  const vaso = (x, y, c, n) => `<path d="M${x - 12} ${y - 30} h24 v28 q0 2 -2 2 h-20 q-2 0 -2 -2 z" ${VID}/><path d="M${x - 11} ${y - (n || 14)} h22 v12 h-22 z" ${F(c || C.polar)} opacity=".85"/><path d="M${x - 14} ${y - 30} h4" ${T("#b8c7d6", 1.5)}/>`;
  const tubo = (x, y, c, rot) => `<g transform="rotate(${rot || 0} ${x} ${y})"><path d="M${x - 5} ${y - 34} v28 a5 5 0 0 0 10 0 v-28" ${VID}/><path d="M${x - 4} ${y - 16} v10 a4 4 0 0 0 8 0 v-10 z" ${F(c || C.rosa)}/><path d="M${x - 7} ${y - 34} h14" ${T("#b8c7d6", 2)}/></g>`;
  const pipeta = (x, y) => `<path d="M${x} ${y - 46} v38 l-1.5 8 h3 l-1.5 -8" ${T("#b8c7d6", 3)}/><rect x="${x - 4}" y="${y - 54}" width="8" height="12" rx="4" ${F(C.acc)}/><circle cx="${x}" cy="${y + 4}" r="2" ${F(C.polar)}/>`;
  const guante = (x, y, c) => `<path d="M${x - 9} ${y} v-14 q0 -3 2 -3 v-9 q0 -3 2.5 -3 t2.5 3 v-2 q0 -3 2.5 -3 t2.5 3 v2 q0 -3 2.5 -3 t2.5 3 v8 l3 -4 q2 -2 4 0 l-6 12 v12 z" ${F(c || "#8fc3e0")}/>`;
  const antiparras = (x, y) => `<rect x="${x - 18}" y="${y - 7}" width="36" height="14" rx="7" ${F("#cfe8f3")} stroke="#4a4252" stroke-width="2"/><path d="M${x} ${y - 7} v14" ${T("#4a4252", 2)}/><path d="M${x - 18} ${y} h-6 M${x + 18} ${y} h6" ${T("#4a4252", 2.5)}/>`;
  const peligro = (x, y, t) => `<path d="M${x} ${y - 16} l16 28 h-32 z" ${F(C.sol)} stroke="#4a4252" stroke-width="2" stroke-linejoin="round"/>${texto(x, y + 9, t || "!", { tam: 14, c: "#4a4252" })}`;
  const mancha = (x, y, c) => `<path d="M${x - 22} ${y} q-4 -8 6 -9 q4 -7 12 -3 q8 -5 13 2 q9 1 6 9 q2 6 -8 5 h-24 q-9 1 -5 -4 z" ${F(c || C.polar)} opacity=".85"/>`;
  const probeta = (x, y, c, n) => `<path d="M${x - 7} ${y - 50} v46 h14 v-46" ${VID}/><rect x="${x - 13}" y="${y - 4}" width="26" height="4" rx="1" ${F("#b8c7d6")}/><rect x="${x - 6}" y="${y - (n || 26)}" width="12" height="${(n || 26) - 4}" ${F(c || C.menta)} opacity=".85"/>` + [12, 22, 32, 42].map(h => `<path d="M${x + 2} ${y - h} h5" ${T("#8b8595", 1)}/>`).join("");
  const pesa2 = (x, y, t) => `<rect x="${x - 22}" y="${y - 14}" width="44" height="14" rx="3" ${F("#a7a2b0")}/><rect x="${x - 15}" y="${y - 10}" width="20" height="7" rx="1" ${F(C.tinta)}/>${texto(x - 5, y - 4, t || "0.00", { tam: 5, c: C.menta })}<rect x="${x - 16}" y="${y - 18}" width="32" height="4" rx="1" ${F("#d6d1db")}/>`;
  const termometro = (x, y, n) => `<rect x="${x - 4}" y="${y - 48}" width="8" height="44" rx="4" ${F(C.blanco)} stroke="#b8c7d6" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="7" ${F(C.acc)}/><rect x="${x - 2}" y="${y - (n || 30)}" width="4" height="${n || 30}" ${F(C.acc)}/>`;
  const mechero = (x, y) => `<rect x="${x - 4}" y="${y - 22}" width="8" height="18" ${F("#a7a2b0")}/><rect x="${x - 10}" y="${y - 4}" width="20" height="4" rx="1" ${F("#8b8595")}/><path d="M${x} ${y - 40} q-8 10 0 18 q8 -8 0 -18" ${F("#7fa8e6")}/><path d="M${x} ${y - 34} q-4 6 0 12 q4 -6 0 -12" ${F(C.sol)}/>`;
  const petri = (x, y, c) => `<ellipse cx="${x}" cy="${y}" rx="20" ry="8" ${VID}/><circle cx="${x - 6}" cy="${y}" r="2.5" ${F(c || C.sol)}/><circle cx="${x + 5}" cy="${y - 2}" r="3" ${F(c || C.sol)}/><circle cx="${x + 2}" cy="${y + 3}" r="2" ${F(c || C.sol)}/>`;
  const celula = (x, y, r, c) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .8}" ${F(c || "#f3c6d4")} stroke="#d78aa5" stroke-width="1.5"/><circle cx="${x + r * .15}" cy="${y - r * .1}" r="${r * .32}" ${F("#a46b9e")}/>`;
  const bacteria = (x, y, rot, c) => `<rect x="${x - 9}" y="${y - 4}" width="18" height="8" rx="4" ${F(c || "#9cc98a")} transform="rotate(${rot || 0} ${x} ${y})"/>`;
  const llave = (x, y) => `<path d="M${x - 14} ${y} h18 v8" ${T("#a7a2b0", 5)}/><rect x="${x - 18}" y="${y - 8}" width="8" height="5" rx="1" ${F("#8b8595")}/>`;
  const gota = (x, y, c) => `<path d="M${x} ${y - 6} q5 6 0 9 q-5 -3 0 -9" ${F(c || C.polar)}/>`;
  const obligatorio = (x, y, icono) => `<circle cx="${x}" cy="${y}" r="17" ${F("#3f7fc0")}/>${icono || ""}`;
  const opcional = (x, y) => `<circle cx="${x}" cy="${y}" r="17" fill="none" stroke="#b9adb8" stroke-width="2" stroke-dasharray="4 4"/>`;
  const delantal = (x, y, c) => `<path d="M${x - 8} ${y - 12} l-6 4 v20 h28 v-20 l-6 -4 l-8 8 z" ${F(c || C.blanco)} stroke="#b8c7d6" stroke-width="1.5"/><path d="M${x} ${y - 4} v16" ${T("#b8c7d6", 1.2)}/>`;
  const encogida = (x, y) => `<path d="M${x - 20} ${y} l-4 -6 M${x + 20} ${y} l4 -6" ${T(C.tinta, 2)}/>`;

  // ---------- Piezas extra (unidad 9) ----------
  const PIEL = "#dcc4d4", ROJO = "#c9506a", AZUL = "#5b7fc4";
  const ZONAS = { head: [0, 12, 13], neck: [0, 24, 6], chest: [0, 38, 11], shoulder: [-17, 30, 7], hip: [-11, 65, 7], arm: [-23, 46, 9], elbow: [-24, 52, 5], wrist: [-26, 72, 5], knee: [-8, 90, 6], ankle: [-8, 108, 5], upper: [0, 32, 26], lower: [0, 90, 24] };
  // Silueta del cuerpo (110 de alto sin escalar); zona = parte destacada
  const cuerpo = (x, y, s, zona, extra) => {
    const z = ZONAS[zona];
    return `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="0" cy="12" r="10" ${F(PIEL)}/><rect x="-4" y="20" width="8" height="8" ${F(PIEL)}/><path d="M-16 28 Q0 24 16 28 L13 68 H-13 Z" ${F(PIEL)}/><path d="M-17 30 L-24 52 L-26 74 M17 30 L24 52 L26 74" ${T(PIEL, 7)}/><path d="M-7 66 L-8 90 L-8 110 M7 66 L8 90 L8 110" ${T(PIEL, 8)}/>${z ? `<circle cx="${z[0]}" cy="${z[1]}" r="${z[2] + 2}" ${F(C.acc)} opacity=".45"/><circle cx="${z[0]}" cy="${z[1]}" r="${z[2] + 2}" fill="none" stroke="${C.acc}" stroke-width="1.5"/>` : ""}${extra || ""}</g>`;
  };
  const corazonOrg = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-4 -14 v-8 M3 -14 q2 -10 10 -10" ${T(ROJO, 5)}/><path d="M0 16 C-22 2 -18 -16 -6 -14 Q0 -13 2 -8 Q6 -15 13 -12 C22 -6 14 8 0 16 Z" ${F(ROJO)}/><path d="M2 -6 q-3 10 0 18" ${T("#a53f58", 1.5)}/></g>`;
  const pulmones = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -20 v14 M0 -8 l-6 6 M0 -8 l6 6" ${T("#d8a7b8", 3)}/><path d="M-5 -8 C-20 -10 -24 12 -20 20 Q-10 24 -4 18 Z" ${F("#f1a9bd")}/><path d="M5 -8 C20 -10 24 12 20 20 Q10 24 4 18 Z" ${F("#f1a9bd")}/></g>`;
  const higado = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22 -4 Q-10 -14 18 -10 Q24 -8 20 0 Q8 12 -16 8 Q-26 4 -22 -4 Z" ${F("#a8584e")}/><path d="M2 -10 q-2 10 -6 18" ${T("#8a443c", 1.2)}/></g>`;
  const rinon = (x, y, s = 1, voltear) => `<g transform="translate(${x} ${y}) scale(${voltear ? -s : s} ${s})"><path d="M0 -14 C-14 -14 -14 14 0 14 C6 14 8 8 4 4 Q2 0 4 -4 C8 -8 6 -14 0 -14 Z" ${F("#b85c6e")}/></g>`;
  const estomago = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-4 -18 v6 C-6 -2 -18 4 -14 14 C-8 22 14 16 16 2 C18 -8 8 -12 4 -10 L4 -18 Z" ${F("#e89aa8")}/></g>`;
  const cerebro = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-20 4 C-24 -10 -12 -20 0 -16 C12 -22 24 -10 20 4 C18 12 6 14 0 10 C-6 14 -18 12 -20 4 Z" ${F("#f2b6c6")}/><path d="M0 -16 v24 M-14 -6 q6 4 2 10 M-8 -14 q4 6 -2 10 M10 -12 q-4 6 2 10 M14 -2 q-6 2 -4 8" ${T("#d88aa2", 1.5)}/></g>`;
  const craneo = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-16 2 C-18 -20 18 -20 16 2 C16 8 10 10 10 14 H-10 C-10 10 -16 8 -16 2 Z" ${F("#f6f0e6")} stroke="#d9cbb8" stroke-width="1.5"/><circle cx="-7" cy="0" r="4.5" ${F("#4a4252")}/><circle cx="7" cy="0" r="4.5" ${F("#4a4252")}/><path d="M0 4 l-2 4 h4 z" ${F("#4a4252")}/><path d="M-6 14 v4 M0 14 v4 M6 14 v4" ${T("#d9cbb8", 1.5)}/></g>`;
  const hueso = (x, y, l, rot, c) => `<g transform="rotate(${rot || 0} ${x} ${y})"><rect x="${x - l / 2}" y="${y - 4}" width="${l}" height="8" ${F(c || "#f6f0e6")}/>${[-1, 1].map(k => `<circle cx="${x + k * l / 2}" cy="${y - 5}" r="6" ${F(c || "#f6f0e6")}/><circle cx="${x + k * l / 2}" cy="${y + 5}" r="6" ${F(c || "#f6f0e6")}/>`).join("")}</g>`;
  const huesoT = (x, y, l, rot, c) => `<g stroke="#d9cbb8" stroke-width="2.4">${hueso(x, y, l, rot, "#d9cbb8")}</g>` + hueso(x, y, l, rot, c);
  const costillas = (x, y) => `<path d="M${x} ${y - 24} v52" ${T("#d9cbb8", 5)}/>` + [0, 1, 2, 3, 4].map(i => `<path d="M${x} ${y - 18 + i * 10} q-22 2 -24 14 M${x} ${y - 18 + i * 10} q22 2 24 14" ${T("#f6f0e6", 4)}/>`).join("");
  const columna = (x, y) => [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect x="${x - 7 + Math.sin(i / 2) * 3}" y="${y - 40 + i * 10}" width="14" height="8" rx="3" ${F("#f6f0e6")} stroke="#d9cbb8"/>`).join("");
  const vaso2 = (x, y, r, grosor, c) => `<circle cx="${x}" cy="${y}" r="${r}" ${F(c)}/><circle cx="${x}" cy="${y}" r="${r - grosor}" ${F("#fbe3e8")}/>`;
  const gotaS = (x, y, s = 1) => `<path d="M${x} ${y - 14 * s} q${11 * s} ${14 * s} 0 ${22 * s} q${-11 * s} ${-8 * s} 0 ${-22 * s}" ${F(ROJO)}/>`;
  const receta = (x, y) => `<rect x="${x - 20}" y="${y - 26}" width="40" height="52" rx="2" ${F(C.blanco)} stroke="#d8c3d6" stroke-width="1.5"/>${texto(x - 9, y - 10, "Rx", { tam: 11, c: C.acc })}<path d="M${x - 12} ${y} h24 M${x - 12} ${y + 8} h24 M${x - 12} ${y + 16} h14" ${T("#cca1c9", 1.2)}/>`;
  const estetoscopio = (x, y) => `<path d="M${x - 10} ${y - 24} v10 q0 12 10 12 q10 0 10 -12 v-10 M${x} ${y - 2} v10 q0 10 12 10" ${T("#4a4252", 2.5)}/><circle cx="${x + 14}" cy="${y + 18}" r="5" ${F("#a7a2b0")}/>`;
  const doctora = (x, y, s, o) => persona(x, y, s, Object.assign({ r: LAB, largo: true }, o || {})) + `<g transform="translate(${x} ${y - 46 * s}) scale(${s * .7}) translate(${-x} ${-y + 24})">${estetoscopio(x, y)}</g>`;
  const mayor = (x, y) => texto(x, y, ">", { tam: 18, c: C.acc });
  const numUno = (x, y) => corona(x, y);

  // ---------- Piezas extra (unidad 10) ----------
  const COBRE = "#d08a4e", GRIS = "#8b8595";
  const bateria = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-12" y="-22" width="24" height="44" rx="3" ${F(C.tinta)}/><rect x="-5" y="-26" width="10" height="5" rx="1" ${F(GRIS)}/><rect x="-12" y="-22" width="24" height="14" rx="3" ${F(C.sol)}/>${texto(0, 8, "+", { tam: 12, c: C.blanco })}</g>`;
  const led = (x, y, c, on) => `${on ? `<circle cx="${x}" cy="${y - 8}" r="14" ${F(c || C.acc)} opacity=".25"/>` : ""}<path d="M${x - 7} ${y} v-10 a7 7 0 0 1 14 0 v10 z" ${F(c || C.acc)} opacity="${on ? 1 : .55}"/><rect x="${x - 9}" y="${y}" width="18" height="3" ${F(c || C.acc)}/><path d="M${x - 3} ${y + 3} v14 M${x + 3} ${y + 3} v10" ${T(GRIS, 1.5)}/>`;
  const resistor = (x, y, rot) => `<g transform="rotate(${rot || 0} ${x} ${y})"><path d="M${x - 30} ${y} h60" ${T(GRIS, 1.8)}/><rect x="${x - 14}" y="${y - 6}" width="28" height="12" rx="5" ${F("#e7cfa3")}/><path d="M${x - 8} ${y - 6} v12 M${x - 2} ${y - 6} v12 M${x + 4} ${y - 6} v12" ${T(C.acc, 2)}/><path d="M${x + 9} ${y - 6} v12" ${T(C.sol, 2)}/></g>`;
  const interruptor = (x, y, on) => `<rect x="${x - 14}" y="${y - 20}" width="28" height="40" rx="4" ${F(C.blanco)} stroke="#d8c3d6" stroke-width="1.5"/><rect x="${x - 6}" y="${on ? y - 14 : y}" width="12" height="14" rx="2" ${F(on ? C.menta : GRIS)}/>`;
  const enchufe = (x, y) => `<rect x="${x - 16}" y="${y - 16}" width="32" height="32" rx="6" ${F(C.blanco)} stroke="#d8c3d6" stroke-width="1.5"/><circle cx="${x - 6}" cy="${y}" r="3" ${F(C.tinta)}/><circle cx="${x + 6}" cy="${y}" r="3" ${F(C.tinta)}/>`;
  const clavija = (x, y, rot) => `<g transform="rotate(${rot || 0} ${x} ${y})"><rect x="${x - 8}" y="${y - 10}" width="16" height="16" rx="3" ${F(C.tinta)}/><path d="M${x - 4} ${y - 10} v-7 M${x + 4} ${y - 10} v-7" ${T(GRIS, 2)}/><path d="M${x} ${y + 6} q0 20 -24 24" ${T(C.tinta, 2.5)}/></g>`;
  const multimetro = (x, y) => `<rect x="${x - 18}" y="${y - 30}" width="36" height="56" rx="5" ${F(C.sol)}/><rect x="${x - 12}" y="${y - 24}" width="24" height="12" rx="1" ${F("#cfe0c8")}/>${texto(x, y - 15, "5.02", { tam: 7, c: C.tinta })}<circle cx="${x}" cy="${y + 4}" r="8" ${F(C.tinta)}/><path d="M${x} ${y + 4} l4 -5" ${T(C.blanco, 1.5)}/><path d="M${x - 8} ${y + 26} q-6 14 -18 16 M${x + 8} ${y + 26} q6 14 18 16" ${T(C.acc, 2)}/>`;
  const cautin = (x, y) => `<rect x="${x - 34}" y="${y - 5}" width="34" height="10" rx="4" ${F(C.denim)}/><path d="M${x} ${y} h22" ${T(GRIS, 4)}/><path d="M${x + 22} ${y} l8 2" ${T(GRIS, 2)}/><path d="M${x + 30} ${y - 4} q-3 -6 0 -10" ${T("#b8c7d6", 1.2)}/>`;
  const destornillador = (x, y, rot) => `<g transform="rotate(${rot || 0} ${x} ${y})"><rect x="${x - 30}" y="${y - 6}" width="26" height="12" rx="5" ${F(C.acc)}/><path d="M${x - 4} ${y} h30" ${T(GRIS, 3)}/></g>`;
  const onda = (x, y, w, tipo, c) => { let d = `M${x} ${y}`; for (let i = 0; i <= w; i += 2) { const t = i / w; let v = Math.sin(t * Math.PI * (tipo === "alta" ? 10 : 4)) * 12; if (tipo === "ruido") v += Math.sin(i * 7.3) * 5 + Math.cos(i * 3.1) * 3; if (tipo === "grande") v *= 1.8; d += ` L${x + i} ${y - v}`; } return `<path d="${d}" ${T(c || C.denim, 2)}/>`; };
  const ecg = (x, y, w, c) => { let d = `M${x} ${y}`; for (let k = 0; k < w; k += 30) d += ` h10 l3 -4 l3 4 l3 6 l3 -24 l3 28 l3 -6 h${30 - 28}`; return `<path d="${d}" ${T(c || C.menta, 2)}/>`; };
  const pantallaMed = (x, y, w, h, dentro) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="5" ${F(C.tinta)}/><rect x="${x - w / 2 + 4}" y="${y - h / 2 + 4}" width="${w - 8}" height="${h - 8}" rx="3" ${F("#2c2733")}/>${dentro || ""}`;
  const chip = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-18" y="-14" width="36" height="28" rx="3" ${F(C.tinta)}/>${[-12, -4, 4, 12].map(d => `<path d="M${d} -14 v-6 M${d} 14 v6" ${T(GRIS, 2)}/>`).join("")}<circle cx="-12" cy="-8" r="2" ${F(GRIS)}/></g>`;
  const rayo = (x, y, s = 1, c) => `<path d="M${x + 4 * s} ${y - 16 * s} l-12 ${18 * s} h${9 * s} l-5 ${14 * s} l14 -${20 * s} h-${9 * s} z" ${F(c || C.sol)}/>`;
  const tierra = (x, y) => `<path d="M${x} ${y - 16} v14 M${x - 12} ${y - 2} h24 M${x - 8} ${y + 4} h16 M${x - 4} ${y + 10} h8" ${T(C.tinta, 2.5)}/>`;
  const foco = (x, y, w) => `<path d="M${x - 6} 0 h12 L${x + w} ${y} H${x - w} Z" fill="${C.sol}" opacity=".22"/><ellipse cx="${x}" cy="${y}" rx="${w}" ry="6" fill="${C.sol}" opacity=".3"/>`;
  const ventilador = (x, y) => `<rect x="${x - 22}" y="${y - 50}" width="44" height="50" rx="5" ${F(C.blanco)} stroke="#d8c3d6" stroke-width="1.5"/>` + pantallaMed(x, y - 36, 34, 22, onda(x - 13, y - 36, 26, "", C.polar)) + `<path d="M${x + 22} ${y - 14} q20 0 22 -24" ${T("#b8c7d6", 4)}/><rect x="${x - 4}" y="${y}" width="8" height="10" ${F(GRIS)}/><rect x="${x - 16}" y="${y + 10}" width="32" height="4" rx="2" ${F(GRIS)}/>`;
  const desfib = (x, y) => `<rect x="${x - 24}" y="${y - 30}" width="48" height="36" rx="5" ${F(C.acc)}/>` + rayo(x, y - 12, .9, C.blanco) + `<rect x="${x - 30}" y="${y + 10}" width="16" height="10" rx="3" ${F(C.tinta)}/><rect x="${x + 14}" y="${y + 10}" width="16" height="10" rx="3" ${F(C.tinta)}/><path d="M${x - 22} ${y + 10} q0 -10 6 -14 M${x + 22} ${y + 10} q0 -10 -6 -14" ${T(C.tinta, 2)}/>`;
  const bomba = (x, y) => `<path d="M${x} ${y - 70} v100" ${T(GRIS, 2.5)}/><path d="M${x - 10} ${y - 70} h20" ${T(GRIS, 2.5)}/><rect x="${x - 26}" y="${y - 66}" width="16" height="24" rx="4" ${F("#e8f2fa")} stroke="#b8c7d6"/><rect x="${x + 2}" y="${y - 30}" width="30" height="24" rx="3" ${F(C.blanco)} stroke="#d8c3d6" stroke-width="1.5"/><rect x="${x + 6}" y="${y - 26}" width="22" height="8" rx="1" ${F(C.tinta)}/>${texto(x + 17, y - 20, "5 ml/h", { tam: 5, c: C.menta })}<path d="M${x - 18} ${y - 42} q0 14 20 18" ${T("#b8c7d6", 1.5)}/>`;
  const engranaje = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" ${F("none")} stroke="${c || GRIS}" stroke-width="${r * .5}" stroke-dasharray="${r * .5} ${r * .38}"/><circle cx="${x}" cy="${y}" r="${r * .7}" ${F(c || GRIS)}/><circle cx="${x}" cy="${y}" r="${r * .28}" ${F(C.blanco)}/>`;

  // ---------- Escenas ----------
  const P = { pelo2: "#3d3446", rubio: "#d9a95b", gris: "#b8b0bd" };
  const E = {
    // Unidad 1 · lección 1
    "nice-meet": () => persona(76, 120, 1, { r: C.rosa, largo: true, brazos: "mano" }) + persona(124, 120, 1, { r: C.denim, p: P.pelo2, brazos: "mano", voltear: true }) + corazon(100, 52, .9),
    "where-from": () => persona(64, 120, 1.05, { r: C.lila, largo: true, cara: "sorpresa" }) + burbuja(84, 32, mundo(108, 45, 9) + texto(124, 50, "?", { tam: 15 }), { w: 48, h: 28, izq: true }) + mundo(150, 104, 14),
    "grew-up": () => casa(62) + arbol(162, .85) + persona(118, 120, .62, { r: C.rosa, largo: true }) + persona(132, 120, .45, { r: C.menta, p: P.pelo2 }) + calendario(140, 16, { t: "1999", hojas: 2, tam: 10 }),
    "currently-studying": () => mesa(118, 62) + laptop(108, 90) + libros(134, 90, 3) + persona(64, 120, 1.05, { r: C.denim, largo: true, brazos: "libro" }) + birrete(64, 46),
    "what-do": () => persona(62, 120, 1, { r: C.libros, largo: true }) + persona(144, 120, 1, { r: C.polar, p: P.pelo2, voltear: true }) + burbuja(76, 30, maletin(97, 46) + texto(113, 50, "?", { tam: 13 }), { w: 46, h: 30, izq: true }),
    // lección 2
    "outgoing": () => persona(100, 120, 1.1, { r: C.acc, largo: true, brazos: "saludo" }) + persona(48, 120, .8, { r: C.polar, cara: "feliz" }) + persona(152, 120, .8, { r: C.menta, p: P.rubio, voltear: true }) + burbuja(112, 22, texto(130, 40, "Hi!"), { w: 36, h: 24, izq: true }) + burbuja(28, 46, texto(46, 63, ":)", { tam: 12 }), { w: 34, h: 22 }),
    "shy": () => arbol(122, 1.25) + persona(104, 120, 1, { r: C.lila, largo: true, sonrojo: true, cara: "serio" }) + persona(166, 120, .85, { r: C.polar, p: P.pelo2, brazos: "saludo", voltear: true }) + `<circle cx="128" cy="65" r="20" ${F(C.verde)}/>`,
    "hardworking": () => luna(166, 28) + mesa(112, 70) + libros(90, 90, 5) + laptop(122, 90) + taza(144, 90) + persona(60, 120, 1, { r: C.denim, largo: true, cara: "serio", brazos: "libro" }) + reloj(150, 40, 11),
    "easygoing": () => sol(166, 26) + arbol(28, .9) + arbol(170, .85) + `<path d="M30 82 Q100 112 168 84" ${T(C.acc, 3)}/><path d="M44 88 Q100 110 156 90 Q100 102 44 88 Z" ${F(C.rosa)}/>` + g(64, 92, 1, `<circle r="8" ${F(C.piel)}/><path d="M-4 1 Q0 4 4 1" ${T(C.tinta, 1.3)}/><path d="M-5 -1.5 L-2 -1.5 M2 -1.5 L5 -1.5" ${T(C.tinta, 1.3)}/>`) + `<path d="M74 95 Q110 104 140 94 Q110 100 74 95 Z" ${F(C.denim)}/>` + taza(146, 118),
    "stubborn": () => persona(56, 120, 1, { r: C.polar, p: P.pelo2, brazos: "mano" }) + mapa(92, 92) + persona(140, 120, 1, { r: C.denim, largo: true, cara: "enojado", brazos: "cruzados", voltear: true }) + burbuja(146, 22, texto(163, 40, "No."), { w: 36, h: 24, izq: true }),
    // lección 3
    "into": () => persona(70, 120, 1.05, { r: C.lila, largo: true }) + guitarra(108, 98, -25) + libros(146, 120, 3) + corazon(100, 40, 1.3) + corazon(124, 28, .8, C.rosa),
    "not-fan": () => tv(132, 82, fantasma(132, 80)) + persona(62, 120, 1, { r: C.menta, largo: true, cara: "triste" }) + texto(88, 44, "meh", { tam: 12, c: C.tinta }),
    "free-time": () => sol(30, 26) + caballete(124) + persona(76, 120, 1, { r: C.rosa, largo: true, brazos: "mano" }) + nube(150, 26),
    "good-at": () => persona(100, 120, 1.1, { r: C.denim, largo: true, brazos: "arriba" }) + medalla(100, 98) + texto(52, 50, "★", { c: C.sol, tam: 18 }) + texto(150, 40, "★", { c: C.sol, tam: 14 }),
    "cant-stand": () => fila(78, 5) + persona(44, 120, 1, { r: C.lila, largo: true, cara: "enojado", brazos: "cruzados" }) + reloj(44, 34, 5),
    // lección 4
    "siblings": () => persona(66, 120, .8, { r: C.rosa, largo: true }) + persona(100, 120, .7, { r: C.polar, p: P.pelo2 }) + persona(132, 120, .6, { r: C.menta, largo: true, p: P.rubio }) + casa(170, .6),
    "get-along": () => persona(76, 120, 1, { r: C.lila, largo: true, cara: "feliz" }) + persona(124, 120, 1, { r: C.menta, p: P.rubio, cara: "feliz", voltear: true }) + corazon(100, 46) + nota(70, 40) + nota(132, 36),
    "close-friend": () => persona(86, 120, 1, { r: C.rosa, largo: true, brazos: "mano" }) + persona(114, 120, 1, { r: C.polar, largo: true, p: P.pelo2, brazos: "mano", voltear: true }) + corazon(100, 34, 1.2) + texto(46, 40, "BFF", { tam: 12, c: C.lila }),
    "look-like": () => persona(70, 120, 1.05, { r: C.lila, largo: true }) + persona(116, 120, .78, { r: C.lila, largo: true }) + espejo(164) + texto(94, 40, "=", { tam: 18 }),
    "take-after": () => persona(70, 120, 1.05, { r: C.denim, p: P.pelo2, cara: "enojado", brazos: "cruzados" }) + persona(126, 120, .78, { r: C.denim, largo: true, p: P.pelo2, cara: "enojado", brazos: "cruzados", voltear: true }) + burbuja(140, 32, texto(157, 50, "No."), { w: 36, h: 24, izq: true }),
    // lección 5
    "been-living": () => casa(76) + persona(138, 120, 1, { r: C.rosa, largo: true, brazos: "saludo" }) + calendario(140, 14, { t: "2 años", hojas: 3, tam: 10 }),
    "used-to": () => marcoRecuerdo(20, 18, 120, 106, piano(88) + persona(58, 120, .6, { r: C.menta, largo: true, cara: "feliz" }) + nota(108, 52) + nota(120, 40)) + texto(80, 14, "antes", { tam: 10, c: C.lila }) + persona(166, 120, .95, { r: C.lila, largo: true, cara: "relajada" }),
    "planning-to": () => persona(62, 120, 1.05, { r: C.polar, largo: true, brazos: "mano" }) + mapa(98, 90) + avion(150, 40) + calendario(130, 74, { t: "Dic", tam: 10 }),

    // Unidad 1 · lección 6: tu carrera
    "year-of": () => persona(70, 120, 1.05, { r: C.lila, largo: true, brazos: "libro" }) + calendario(116, 30, { t: "2° año", hojas: 2, tam: 10 }) + libros(160, 120, 4),
    "take-class": () => pizarra(130, 30, "H₂O") + mesa(130, 50) + libros(130, 90, 1) + persona(62, 120, 1, { r: C.polar, largo: true, brazos: "libro" }),
    "degree": () => persona(68, 120, 1.05, { r: C.menta, largo: true, p: P.pelo2, brazos: "mano" }) + diploma(104, 92) + birrete(68, 50) + texto(150, 60, "★", { c: C.sol, tam: 20 }),
    "graduate": () => persona(100, 120, 1.1, { r: C.tinta, largo: true, brazos: "arriba" }) + birrete(100, 46) + estrellas([[50, 40, 14], [150, 30, 16], [160, 70, 10], [40, 80, 10]]) + diploma(140, 104),
    "passionate": () => persona(62, 120, 1.05, { r: C.lila, largo: true }) + mesa(128, 54) + monitor(128, 72) + corazon(70, 40, 1.4) + corazon(92, 28, .8, C.rosa),
    // lección 7: dónde vives
    "live-with": () => casa(150, .9) + persona(44, 120, 1, { r: C.denim, p: P.pelo2 }) + persona(76, 120, .95, { r: C.rosa, largo: true }) + persona(104, 120, .7, { r: C.menta, p: P.pelo2 }),
    "neighborhood": () => casa(50, .7) + casa(112, .6) + arbol(170, .8) + farol(84) + sol(160, 24, 10),
    "roommate": () => sofa(100) + persona(80, 112, .8, { r: C.lila, largo: true, cara: "feliz" }) + persona(120, 112, .8, { r: C.menta, largo: true, p: P.rubio, cara: "feliz", voltear: true }) + taza(100, 92) + `<rect x="40" y="22" width="34" height="28" rx="3" ${F(C.polar)} stroke="#d8c3d6" stroke-width="2"/><path d="M57 22 v28 M40 36 h34" ${T("#d8c3d6", 2)}/>`,
    "move-to": () => persona(52, 120, 1, { r: C.rosa, largo: true, brazos: "mano" }) + caja(84, 120, 24) + caja(84, 101, 18) + maleta(110) + flecha(122, 80, 150, 80) + casa(170, .55),
    "close-far": () => casa(38, .6) + persona(70, 120, .9, { r: C.lila, largo: true }) + `<path d="M84 118 Q120 108 150 110" ${T("#d8c3d6", 2)} stroke-dasharray="3 5"/>` + micro(124) + edificio(176, .55) + texto(176, 40, "U", { tam: 12, c: C.tinta }),
    // lección 8: describir a otras personas
    "friendly": () => persona(70, 120, 1, { r: C.menta, largo: true, brazos: "saludo", cara: "feliz", sonrojo: true }) + persona(140, 120, .95, { r: C.polar, p: P.pelo2, cara: "feliz", voltear: true }) + burbuja(80, 22, texto(98, 40, "Hi!"), { w: 36, h: 24, izq: true }) + corazon(110, 70, .7, C.rosa),
    "funny": () => persona(66, 120, 1, { r: C.sol, p: P.pelo2, cara: "feliz" }) + persona(136, 120, 1, { r: C.lila, largo: true, cara: "relajada", voltear: true }) + texto(146, 44, "ha ha", { tam: 12, c: C.acc }) + texto(56, 40, "♪", { tam: 14, c: C.lila }),
    "smart": () => persona(84, 120, 1.05, { r: C.denim, largo: true, cara: "sorpresa" }) + ampolleta(84, 30) + libros(150, 120, 5) + texto(150, 80, "A+", { tam: 12, c: C.acc }),
    "in-twenties": () => persona(64, 120, 1.05, { r: C.rosa, largo: true, cara: "feliz" }) + mesa(132, 54) + torta(132, 90, "25") + estrellas([[110, 34, 10], [160, 28, 12]], C.lila),
    "seem": () => persona(56, 120, 1, { r: C.polar, p: P.pelo2, cara: "serio" }) + burbuja(66, 24, texto(84, 42, "?", { tam: 15 }), { w: 34, h: 24, izq: true }) + persona(142, 120, 1, { r: C.lila, largo: true, cara: "dormida", voltear: true }) + zzz(158, 54),
    // lección 9: mantener la conversación
    "what-about": () => persona(60, 120, 1, { r: C.rosa, largo: true, brazos: "mano" }) + persona(140, 120, 1, { r: C.polar, p: P.pelo2, voltear: true }) + burbuja(26, 22, taza(44, 40) + corazon(56, 34, .5), { w: 40, h: 26 }) + burbuja(110, 24, texto(128, 42, "& you?", { tam: 10 }), { w: 46, h: 24, izq: true }),
    "me-too": () => persona(70, 120, 1, { r: C.menta, largo: true, brazos: "arriba", cara: "feliz" }) + persona(130, 120, 1, { r: C.lila, largo: true, p: P.rubio, brazos: "arriba", cara: "feliz", voltear: true }) + corazon(70, 40, 1, C.acc) + corazon(130, 40, 1, C.acc),
    "me-neither": () => persona(70, 120, 1, { r: C.polar, p: P.pelo2, cara: "serio", brazos: "cruzados" }) + persona(130, 120, 1, { r: C.rosa, largo: true, cara: "serio", brazos: "cruzados", voltear: true }) + tv(100, 40, fantasma(100, 38)) + texto(58, 44, "✕", { tam: 14, c: C.acc }) + texto(142, 44, "✕", { tam: 14, c: C.acc }),
    "by-the-way": () => persona(80, 120, 1.05, { r: C.lila, largo: true, brazos: "saludo" }) + burbuja(96, 22, texto(114, 40, "!", { tam: 16 }), { w: 34, h: 24, izq: true }) + libros(150, 120, 2) + texto(150, 98, "lun", { tam: 9, c: C.tinta }),
    "sounds-great": () => persona(62, 120, 1, { r: C.rosa, largo: true }) + persona(140, 120, 1, { r: C.menta, p: P.pelo2, brazos: "arriba", cara: "feliz", voltear: true }) + calendario(78, 20, { t: "Vie", tam: 11 }) + estrellas([[150, 40, 16], [168, 56, 10]]),
    // lección 10: planes y metas
    "goal": () => hospital(152) + persona(60, 120, 1, { r: C.menta, largo: true }) + diana(98, 54),
    "someday": () => luna(166, 26) + estrellas([[40, 30, 12], [120, 22, 10], [90, 46, 8], [140, 54, 9]], C.sol) + persona(70, 120, 1, { r: C.lila, largo: true, cara: "relajada" }) + avion(150, 76),
    "look-forward": () => persona(58, 120, 1, { r: C.rosa, largo: true, cara: "feliz", brazos: "arriba" }) + calendario(96, 22, { dias: 7 }) + sol(166, 28) + maleta(140) + `<path d="M120 120 q20 -10 40 0 q20 -10 40 0" ${F(C.polar)}/>`,
    "get-better": () => escalera(70) + persona(150, 78, .85, { r: C.lila, largo: true, brazos: "arriba", cara: "feliz" }) + flecha(40, 100, 64, 70, C.menta) + texto(40, 60, "A", { tam: 12, c: C.tinta }) + texto(176, 30, "A+", { tam: 12, c: C.acc }),
    "abroad": () => mundo(140, 62, 30) + avion(120, 30) + persona(56, 120, 1, { r: C.polar, largo: true, brazos: "mano" }) + maleta(84),
    // Diálogo de la unidad 1: en la biblioteca
    "dl-u1": () => estante(34, 52) + estante(140, 52) + mesa(100, 74) + libros(88, 90, 2) + laptop(116, 90) + persona(46, 120, 1, { r: C.polar, p: P.pelo2, brazos: "mano" }) + persona(156, 120, 1, { r: C.lila, largo: true, cara: "feliz", voltear: true }),

    // ===== Unidad 2 · Rutina diaria =====
    "wake-up": () => sol(170, 34) + cama(118) + persona(56, 120, 1, { r: C.lila, largo: true, cara: "sorpresa" }) + despertador(150, 62, true),
    "get-up": () => sol(166, 30) + cama(130) + persona(64, 120, 1.05, { r: C.lila, largo: true, brazos: "arriba", cara: "relajada" }),
    "snooze": () => cama(108) + persona(108, 100, .55, { r: C.lila, largo: true, cara: "dormida" }) + despertador(166, 76) + texto(166, 50, "+5", { tam: 13 }) + zzz(130, 60),
    "get-dressed": () => persona(70, 120, 1.05, { r: C.rosa, largo: true, brazos: "mano" }) + camisa(108, 86, C.polar) + espejo(162),
    "running-late": () => persona(70, 120, 1.05, { r: C.lila, largo: true, cara: "sorpresa", brazos: "arriba" }) + reloj(140, 50, 8) + texto(162, 40, "!", { tam: 18 }) + `<path d="M30 96 h-14 M32 106 h-18" ${T("#d8c3d6", 2)}/>`,
    "catch-bus": () => micro(130) + persona(70, 120, 1, { r: C.lila, largo: true, brazos: "saludo" }) + reloj(170, 40, 8),
    "miss-bus": () => micro(150) + `<path d="M112 100 h-14 M112 108 h-20" ${T("#d8c3d6", 2)}/>` + persona(56, 120, 1, { r: C.lila, largo: true, cara: "triste" }) + reloj(56, 30, 8),
    "traffic-jam": () => auto(40, C.rosa) + auto(88, C.polar) + auto(136, C.menta) + micro(178) + nube(70, 30) + texto(120, 50, "!", { tam: 15 }),
    "on-my-way": () => persona(52, 120, 1, { r: C.rosa, largo: true }) + celular(74, 92) + flecha(90, 104, 132, 104) + casa(166, .6),
    "commute": () => micro(64) + persona(120, 120, 1, { r: C.lila, largo: true, brazos: "libro" }) + reloj(168, 40, 7) + flecha(30, 60, 70, 60, C.menta),
    "dishes": () => persona(62, 120, 1, { r: C.menta, largo: true, brazos: "mano" }) + mesa(130, 54) + platos(124, 88),
    "laundry": () => lavadora(128) + persona(62, 120, 1, { r: C.polar, largo: true, brazos: "mano" }) + camisa(170, 70, C.rosa),
    "tidy-up": () => persona(70, 120, 1, { r: C.lila, largo: true }) + escoba(96) + caja(146, 120, 26) + libros(146, 99, 2),
    "trash": () => persona(66, 120, 1, { r: C.denim, p: P.pelo2, brazos: "mano" }) + bolsaBasura(102) + puerta(160),
    "errands": () => persona(56, 120, 1, { r: C.rosa, largo: true }) + checklist(100, 24, 3, 1) + tienda(158, "BANCO") + bolsa(96),
    "hang-out": () => mesa(100, 52) + taza(90, 90) + taza(112, 90) + persona(50, 120, 1, { r: C.lila, largo: true, cara: "feliz" }) + persona(152, 120, 1, { r: C.menta, largo: true, p: P.rubio, cara: "feliz", voltear: true }),
    "unwind": () => sofa(80) + persona(80, 112, .85, { r: C.lila, largo: true, cara: "relajada" }) + tv(160, 70) + taza(46, 96),
    "stay-up": () => luna(168, 26) + mesa(118, 60) + laptop(118, 90) + persona(62, 120, 1, { r: C.denim, largo: true, cara: "serio" }) + reloj(150, 50, 2),
    "fall-asleep": () => mesa(110, 70) + libros(96, 90, 3) + persona(130, 104, .7, { r: C.lila, largo: true, cara: "dormida" }) + zzz(150, 50) + luna(30, 26),
    "get-rest": () => cama(110) + persona(110, 100, .55, { r: C.polar, largo: true, cara: "relajada" }) + zzz(142, 62) + luna(170, 26),
    "every-other": () => persona(52, 120, 1, { r: C.menta, largo: true }) + `<rect x="90" y="30" width="88" height="62" rx="6" ${F(C.blanco)} stroke="#d8c3d6" stroke-width="1.5"/><rect x="90" y="30" width="88" height="12" rx="5" ${F(C.lila)}/>` + [0,1,2,3,4,5,6,7,8,9,10,11,12,13].map(i => `<rect x="${96 + (i % 7) * 11.5}" y="${50 + Math.floor(i / 7) * 18}" width="8" height="12" rx="2" ${F(i % 2 ? "#f4e6ea" : C.acc)}/>`).join(""),
    "once-while": () => persona(64, 120, 1.05, { r: C.rosa, largo: true, cara: "feliz", brazos: "mano" }) + helado(104, 90) + calendario(130, 24, { dias: 1 }),
    "hardly-ever": () => tv(140, 70, "") + tachado(140, 68, 22) + persona(60, 120, 1, { r: C.lila, largo: true, brazos: "libro" }),
    "used-to-ing": () => sol(160, 50, 14) + persona(76, 120, 1.05, { r: C.lila, largo: true, cara: "relajada" }) + reloj(130, 34, 6) + taza(118, 100),
    "habit": () => persona(56, 120, 1, { r: C.menta, largo: true, cara: "feliz" }) + botella(96, 100, C.polar) + checklist(150, 30, 5, 4),
    "work-out": () => persona(90, 120, 1.05, { r: C.acc, largo: true, brazos: "arriba", cara: "feliz" }) + pesa(90, 58) + botella(160, 120, C.polar),
    "take-nap": () => sol(170, 26) + sofa(96) + persona(96, 112, .85, { r: C.lila, largo: true, cara: "dormida" }) + zzz(126, 56),
    "enough-sleep": () => luna(170, 26) + cama(100) + persona(100, 100, .55, { r: C.polar, largo: true, cara: "relajada" }) + texto(40, 50, "8h", { tam: 16, c: C.acc }) + zzz(132, 64),
    "drink-water": () => sol(166, 30) + persona(76, 120, 1.05, { r: C.menta, largo: true, brazos: "mano" }) + botella(110, 98, C.polar),
    "take-break": () => mesa(132, 54) + laptop(126, 90) + taza(146, 90) + persona(62, 120, 1, { r: C.lila, largo: true, cara: "relajada", brazos: "arriba" }) + reloj(150, 40, 4),
    "busy": () => persona(70, 120, 1, { r: C.denim, largo: true, cara: "serio" }) + papeles(130, 120, 8) + celular(170, 96) + reloj(140, 40, 10) + texto(52, 46, "!", { tam: 15 }),
    "on-my-plate": () => persona(60, 120, 1, { r: C.lila, largo: true, cara: "sorpresa" }) + mesa(132, 56) + plato(132, 90, "vacio") + papeles(132, 88, 7),
    "deadline": () => calendario(110, 24, { t: "Vie", tam: 12 }) + `<circle cx="132" cy="49" r="16" ${F("none")} stroke="#c9607a" stroke-width="2.5"/>` + reloj(170, 92, 11) + papeles(50, 120, 6) + texto(50, 80, "!", { tam: 15 }),
    "plan-ahead": () => persona(60, 120, 1, { r: C.menta, largo: true, cara: "feliz" }) + checklist(112, 26, 4, 2) + calendario(150, 40, { dias: 3 }),
    "put-off": () => sofa(70) + persona(70, 112, .85, { r: C.lila, largo: true, cara: "relajada" }) + papeles(150, 120, 9) + texto(150, 70, "después", { tam: 9, c: C.tinta }) + tv(160, 40),
    "hand-in": () => persona(60, 120, 1, { r: C.lila, largo: true, brazos: "mano" }) + papeles(96, 92, 3) + persona(146, 120, 1, { r: C.tinta, p: P.gris, voltear: true }),
    "show-up": () => puerta(110) + persona(110, 120, 1, { r: C.rosa, largo: true, brazos: "saludo", cara: "feliz" }) + texto(160, 50, "Hi!", { tam: 13 }),
    "late-for": () => pizarra(146, 28, "9:00") + puerta(60) + persona(60, 120, 1, { r: C.lila, largo: true, cara: "sorpresa" }) + reloj(100, 40, 9),
    "catch-up": () => persona(58, 120, 1, { r: C.lila, largo: true, brazos: "mano" }) + persona(146, 120, 1, { r: C.menta, largo: true, p: P.rubio, brazos: "mano", voltear: true }) + `<rect x="92" y="86" width="16" height="12" rx="1" ${F(C.acc)}/>` + calendario(80, 16, { dias: 5 }),
    "study-for": () => persona(60, 120, 1, { r: C.lila, largo: true, brazos: "libro" }) + mesa(136, 52) + laptop(136, 90) + calendario(118, 24, { t: "Prueba", tam: 9 }),
    "sleep-in": () => sol(150, 30, 14) + cama(104) + persona(104, 100, .55, { r: C.lila, largo: true, cara: "dormida" }) + reloj(40, 40, 10) + zzz(136, 64),
    "go-out": () => luna(170, 24) + estrellas([[40, 24, 10], [120, 18, 9]]) + edificio(150, .7) + persona(56, 120, 1, { r: C.acc, largo: true, cara: "feliz" }) + persona(96, 120, 1, { r: C.polar, p: P.pelo2, cara: "feliz" }),
    "stay-home": () => lluvia(130, 26) + casa(150, .8) + sofa(60) + persona(60, 112, .85, { r: C.lila, largo: true, cara: "relajada" }),
    "up-to": () => persona(70, 120, 1.05, { r: C.rosa, largo: true }) + celular(94, 90) + burbuja(100, 24, texto(122, 42, "?", { tam: 15 }), { w: 44, h: 26, izq: true }),
    "chill": () => sofa(100) + persona(100, 112, .85, { r: C.menta, largo: true, cara: "relajada" }) + taza(150, 96) + texto(150, 60, "♪", { tam: 14, c: C.lila }),
    "how-day": () => luna(170, 24) + persona(60, 120, 1, { r: C.rosa, largo: true, brazos: "saludo" }) + persona(140, 120, 1, { r: C.lila, largo: true, p: P.rubio, cara: "serio", voltear: true }) + burbuja(24, 24, sol(44, 38, 6) + texto(56, 43, "?", { tam: 12 }), { w: 40, h: 26 }),
    "exhausting": () => persona(80, 120, 1.05, { r: C.lila, largo: true, cara: "dormida" }) + papeles(130, 120, 6) + luna(166, 26) + `<path d="M106 48 q3 6 0 10 M112 52 q3 6 0 10" ${T(C.polar, 2)}/>`,
    "productive": () => checklist(140, 24, 5, 5) + persona(70, 120, 1.05, { r: C.menta, largo: true, brazos: "arriba", cara: "feliz" }) + estrellas([[30, 40, 12], [104, 30, 10]]),
    "long-day": () => sol(30, 28, 9) + flecha(46, 28, 150, 28, C.lila) + luna(170, 28) + persona(90, 120, 1.05, { r: C.lila, largo: true, cara: "triste" }) + reloj(150, 80, 9),
    "so-far": () => persona(60, 120, 1, { r: C.lila, largo: true, cara: "feliz" }) + checklist(140, 26, 5, 2) + flecha(106, 60, 118, 46, C.menta),
    // Gramática unidad 2 (antes / ahora)
    "u2-wake-a": () => marcoRecuerdo(16, 18, 120, 106, cama(76) + persona(76, 100, .5, { r: C.lila, largo: true, cara: "dormida" })) + texto(76, 14, "antes", { tam: 10, c: C.lila }) + reloj(166, 50, 10),
    "u2-wake-b": () => sol(160, 34) + persona(80, 120, 1.05, { r: C.lila, largo: true, cara: "feliz", brazos: "arriba" }) + reloj(140, 70, 6),
    "u2-bus-a": () => marcoRecuerdo(16, 18, 120, 106, micro(76) + persona(40, 120, .6, { r: C.rosa, largo: true })) + texto(76, 14, "antes", { tam: 10, c: C.lila }) + `<circle cx="160" cy="110" r="9" ${F("none")} stroke="${"#4a4252"}" stroke-width="2.5"/><circle cx="184" cy="110" r="9" ${F("none")} stroke="${"#4a4252"}" stroke-width="2.5"/><path d="M160 110 l10 -14 l14 14 M170 96 h8" ${T(C.acc, 2.5)}/>`,
    "u2-bus-b": () => micro(130) + persona(64, 120, 1, { r: C.rosa, largo: true, cara: "relajada" }) + calendario(150, 16, { dias: 8 }),
    "u2-beach-a": () => marcoRecuerdo(16, 18, 140, 106, `<path d="M18 112 q30 -8 60 0 q30 -8 70 0" ${F(C.polar)}/>` + casa(110, .5) + persona(56, 116, .55, { r: C.menta, largo: true })) + texto(86, 14, "antes", { tam: 10, c: C.lila }),
    "u2-beach-b": () => `<path d="M0 116 q40 -10 80 0 q40 -10 120 0 v4 h-200 z" ${F(C.polar)}/>` + casa(150, .65) + persona(64, 120, 1, { r: C.menta, largo: true, cara: "relajada" }) + sol(36, 28),
    "u2-coffee-a": () => marcoRecuerdo(16, 30, 80, 80, taza(56, 90) + persona(56, 112, .5, { r: C.denim, p: P.pelo2 })) + texto(56, 26, "antes", { tam: 10, c: C.lila }) + persona(150, 120, 1, { r: C.denim, p: P.pelo2, brazos: "mano" }) + taza(178, 92) + texto(178, 72, "té", { tam: 9, c: C.tinta }),
    "u2-coffee-b": () => luna(166, 26) + persona(74, 120, 1.05, { r: C.denim, p: P.pelo2, cara: "relajada", brazos: "mano" }) + taza(104, 94) + zzz(140, 70),
    "u2-study-a": () => marcoRecuerdo(16, 18, 120, 106, persona(60, 120, .7, { r: C.lila, largo: true, brazos: "libro" }) + libros(104, 120, 3)) + texto(76, 14, "antes", { tam: 10, c: C.lila }),
    "u2-study-b": () => mesa(100, 70) + libros(100, 90, 3) + persona(40, 120, .9, { r: C.lila, largo: true, cara: "feliz" }) + persona(160, 120, .9, { r: C.menta, p: P.rubio, cara: "feliz", voltear: true }) + persona(100, 86, .55, { r: C.polar, p: P.pelo2, cara: "feliz" }),
    // Diálogo unidad 2
    "dl-u2": () => sol(170, 26) + despertador(40, 40, true) + mesa(100, 50) + plato(96, 90) + taza(114, 90) + persona(52, 120, 1, { r: C.menta, largo: true, p: P.pelo2, brazos: "mano" }) + persona(152, 120, 1, { r: C.lila, largo: true, cara: "sorpresa", voltear: true }),

    // ===== Unidad 3 · Comida y compras =====
    "boil": () => olla(100, 96, true) + `<rect x="70" y="96" width="60" height="6" rx="2" ${F(C.tinta)}/><path d="M86 108 q4 -5 0 -10 M100 108 q4 -5 0 -10 M114 108 q4 -5 0 -10" ${T("#f0a35e", 2)}/>` + persona(36, 120, .9, { r: C.rosa, largo: true }),
    "chop": () => mesa(118, 70) + tabla(118, 90) + persona(52, 120, 1, { r: C.menta, largo: true, brazos: "mano" }),
    "stir": () => olla(116, 96, true) + `<path d="M126 70 L112 92" ${T(C.cafe, 3)}/>` + persona(54, 120, 1, { r: C.lila, largo: true, brazos: "mano" }),
    "leftovers": () => tupper(110, 96) + plato(150, 104, "vacio") + persona(52, 120, 1, { r: C.rosa, largo: true }) + `<rect x="84" y="104" width="86" height="4" ${F(C.cafe)}/>`,
    "run-out": () => `<rect x="110" y="64" width="26" height="40" rx="2" ${F(C.blanco)} stroke="#d8c3d6" stroke-width="2"/><path d="M110 64 l13 -10 l13 10" ${F(C.polar)}/>` + texto(123, 90, "0", { tam: 14, c: C.acc }) + persona(60, 120, 1, { r: C.lila, largo: true, cara: "triste" }) + taza(160, 104),
    "id-like": () => persona(60, 120, 1, { r: C.rosa, largo: true, brazos: "saludo" }) + carta(104, 92) + mesero(158, { voltear: true }),
    "check": () => mesa(100, 60) + taza(88, 90) + plato(116, 90, "vacio") + persona(44, 120, 1, { r: C.lila, largo: true, brazos: "saludo" }) + boleta(160, 60) + texto(160, 92, "$", { tam: 14, c: C.tinta }),
    "order": () => persona(60, 120, 1, { r: C.menta, largo: true }) + carta(96, 92) + mesero(150, { voltear: true }),
    "tip": () => mesa(100, 70) + taza(80, 90) + billete(112, 86) + corazon(140, 50, 1, C.rosa) + persona(40, 120, .9, { r: C.lila, largo: true, cara: "feliz" }),
    "here-go": () => mesa(70, 50) + taza(70, 90) + texto(70, 60, "aquí", { tam: 10, c: C.tinta }) + tazaVaso(150, 100) + texto(150, 66, "llevar", { tam: 10, c: C.tinta }) + `<path d="M108 40 v80" ${T("#d8c3d6", 1.5)} stroke-dasharray="3 4"/>`,
    "spicy": () => aji(130, 60) + persona(70, 120, 1.05, { r: C.rosa, largo: true, cara: "sorpresa" }) + texto(100, 50, "!!", { tam: 15 }) + `<path d="M150 40 q6 -8 0 -16 M160 44 q6 -8 0 -16" ${T("#d9534f", 2)}/>`,
    "bland": () => mesa(120, 60) + plato(120, 90, "sopa") + persona(58, 120, 1, { r: C.lila, largo: true, cara: "serio" }) + texto(120, 60, "…", { tam: 18, c: C.tinta }),
    "tasty": () => mesa(120, 60) + plato(120, 90) + persona(58, 120, 1, { r: C.rosa, largo: true, cara: "feliz" }) + estrellas([[100, 50, 12], [140, 44, 14]]),
    "starving": () => persona(70, 120, 1.05, { r: C.lila, largo: true, cara: "triste" }) + mesa(140, 50) + plato(140, 90, "vacio") + texto(110, 50, "!", { tam: 16 }) + reloj(150, 40, 2),
    "full": () => persona(70, 120, 1.05, { r: C.menta, largo: true, cara: "relajada" }) + mesa(140, 50) + plato(140, 90, "vacio") + torta(140, 62) + tachado(140, 50, 20),
    "how-much": () => persona(56, 120, 1, { r: C.lila, largo: true, cara: "sorpresa" }) + vestido(120, 76, C.polar) + etiqueta(160, 54, "?"),
    "on-sale": () => etiqueta(120, 40, "-50%") + bolsa(80, C.rosa) + bolsa(110, C.menta) + persona(160, 120, 1, { r: C.lila, largo: true, cara: "feliz", brazos: "arriba", voltear: true }),
    "try-on": () => persona(76, 120, 1.05, { r: C.rosa, largo: true, cara: "feliz" }) + vestido(116, 80, C.lila) + espejo(166),
    "out-stock": () => gondola(130, true) + persona(56, 120, 1, { r: C.lila, largo: true, cara: "triste" }) + texto(130, 74, "✕", { tam: 20, c: C.acc }),
    "bargain": () => etiqueta(130, 50, "$5") + vestido(100, 92, C.menta) + persona(160, 120, .95, { r: C.rosa, largo: true, cara: "feliz", voltear: true }) + estrellas([[60, 40, 14]]),
    "cash-card": () => persona(56, 120, 1, { r: C.lila, largo: true, brazos: "mano" }) + tarjeta(112, 76) + billete(150, 96) + texto(132, 50, "?", { tam: 14 }),
    "receipt": () => boleta(110, 70) + bolsa(160, C.libros) + persona(50, 120, 1, { r: C.menta, largo: true }),
    "return": () => tienda(150, "TIENDA") + bolsa(90, C.rosa) + flecha(110, 80, 130, 80) + persona(46, 120, 1, { r: C.lila, largo: true }),
    "refund": () => billete(120, 60) + billete(140, 74) + flecha(160, 100, 120, 100, C.menta) + persona(60, 120, 1, { r: C.rosa, largo: true, cara: "feliz" }),
    "afford": () => persona(60, 120, 1, { r: C.lila, largo: true, cara: "triste" }) + laptop(136, 86) + etiqueta(146, 54, "$$$") + `<rect x="80" y="96" width="16" height="12" rx="2" ${F(C.cafe)}/>`,
    "grocery": () => tienda(130, "MARKET") + carro(46),
    "aisle": () => gondola(44) + gondola(156) + persona(100, 120, 1, { r: C.lila, largo: true, cara: "serio" }) + texto(100, 34, "5", { tam: 14, c: C.tinta }),
    "shopping-list": () => persona(52, 120, 1, { r: C.rosa, largo: true, brazos: "mano" }) + checklist(96, 40, 4, 2) + carro(156),
    "checkout": () => cajaReg(120) + persona(52, 120, 1, { r: C.menta, largo: true }) + bolsa(160, C.rosa) + persona(178, 120, .8, { r: C.tinta, p: P.pelo2, voltear: true }),
    "bottle-of": () => persona(66, 120, 1.05, { r: C.lila, largo: true, brazos: "mano" }) + botella(104, 104, C.polar) + gondola(160),
    "slice": () => mesa(120, 60) + torta(110, 90) + plato(146, 90, "vacio") + `<path d="M140 86 l10 -4 v4 z" ${F(C.rosa)}/>` + persona(50, 120, 1, { r: C.rosa, largo: true, cara: "feliz" }),
    "a-few": () => manzana(90, 100, "#e06a5a") + manzana(108, 104, "#e06a5a") + manzana(126, 100, "#e06a5a") + `<rect x="150" y="84" width="12" height="20" rx="3" ${F(C.blanco)} stroke="#d8c3d6"/><circle cx="153" cy="88" r="1" ${F(C.tinta)}/><circle cx="158" cy="88" r="1" ${F(C.tinta)}/>` + persona(46, 120, .9, { r: C.lila, largo: true }) + `<rect x="78" y="108" width="94" height="4" ${F(C.cafe)}/>`,
    "how-many-much": () => huevo(100, 96) + huevo(118, 96) + huevo(109, 88) + `<rect x="140" y="62" width="22" height="34" rx="2" ${F(C.blanco)} stroke="#d8c3d6"/>` + texto(110, 60, "?", { tam: 16 }) + persona(50, 120, 1, { r: C.menta, largo: true, cara: "sorpresa" }) + `<rect x="82" y="100" width="94" height="4" ${F(C.cafe)}/>`,
    "enough": () => mesa(100, 110) + [70, 100, 130].map(x => `<ellipse cx="${x}" cy="86" rx="10" ry="6" ${F("#d9a95b")}/>`).join("") + persona(40, 120, .8, { r: C.rosa, largo: true, cara: "feliz" }) + persona(100, 76, .5, { r: C.polar, p: P.pelo2 }) + persona(162, 120, .8, { r: C.menta, largo: true, voltear: true }),
    "a-couple": () => persona(60, 120, 1, { r: C.lila, largo: true, brazos: "mano" }) + manzana(110, 90, "#e8d65a") + manzana(128, 92, "#e8d65a") + texto(120, 70, "2", { tam: 14, c: C.tinta }),
    "recipe": () => `<path d="M90 70 l30 6 l30 -6 v34 l-30 6 l-30 -6 z" ${F(C.blanco)} stroke="#d8c3d6" stroke-width="1.5"/><path d="M120 76 v34 M96 82 h18 M96 90 h14 M126 84 h18 M126 92 h12" ${T("#cca1c9", 1.5)}/>` + olla(160, 120) + persona(46, 120, .9, { r: C.rosa, largo: true }),
    "bake": () => horno(140) + persona(62, 120, 1, { r: C.menta, largo: true, brazos: "mano", cara: "feliz" }) + [128, 140, 152].map(x => `<circle cx="${x}" cy="97" r="4" ${F("#d9a95b")}/>`).join(""),
    "fry": () => `<rect x="94" y="96" width="60" height="6" rx="2" ${F(C.tinta)}/>` + sarten(116, 92) + huevo(116, 89) + persona(52, 120, 1, { r: C.lila, largo: true, brazos: "mano" }),
    "heat-up": () => microondas(130, 80) + plato(124, 80) + persona(54, 120, 1, { r: C.polar, largo: true }) + `<rect x="100" y="92" width="64" height="4" ${F(C.cafe)}/>` + texto(140, 50, "1:00", { tam: 9, c: C.tinta }),
    "ingredients": () => huevo(70, 100) + `<rect x="92" y="78" width="20" height="26" rx="2" ${F(C.blanco)} stroke="#d8c3d6"/>` + `<path d="M124 104 v-18 q10 -8 20 0 v18 z" ${F("#e8dfd0")}/>` + manzana(162, 98) + zanahoria(46, 98) + `<rect x="30" y="104" width="150" height="4" ${F(C.cafe)}/>`,
    "could-i-have": () => persona(56, 120, 1, { r: C.rosa, largo: true, brazos: "saludo" }) + mesero(150, { voltear: true }) + `<path d="M92 104 h12 l-2 16 h-8 z" ${F(C.polar)} opacity=".8"/>`,
    "not-ordered": () => mesa(120, 60) + plato(120, 90) + persona(58, 120, 1, { r: C.lila, largo: true, cara: "sorpresa" }) + burbuja(80, 18, hamburguesa(98, 40), { w: 40, h: 30, izq: true }) + tachado(98, 33, 12),
    "split-bill": () => boleta(100, 60) + `<path d="M100 38 v40" ${T(C.acc, 2)} stroke-dasharray="3 3"/>` + persona(50, 120, 1, { r: C.lila, largo: true, brazos: "mano" }) + persona(150, 120, 1, { r: C.polar, p: P.pelo2, brazos: "mano", voltear: true }),
    "takeout": () => sofa(70) + persona(70, 112, .85, { r: C.lila, largo: true, cara: "feliz" }) + `<rect x="124" y="98" width="40" height="8" rx="1" ${F("#d9b98f")}/>` + bolsa(164, C.libros) + celular(130, 76),
    "recommend": () => mesero(140, { voltear: true }) + carta(100, 80) + estrellas([[100, 50, 14]]) + persona(44, 120, .95, { r: C.rosa, largo: true }),
    "healthy": () => persona(60, 120, 1.05, { r: C.menta, largo: true, cara: "feliz" }) + `<path d="M106 92 h44 q-4 18 -22 18 q-18 0 -22 -18 z" ${F(C.blanco)} stroke="#d8c3d6"/><circle cx="118" cy="90" r="6" ${F("#8fbfa8")}/><circle cx="130" cy="88" r="6" ${F("#a9d0a0")}/><circle cx="140" cy="91" r="4" ${F(C.acc)}/>` + manzana(168, 104),
    "junk-food": () => hamburguesa(116, 90) + papas(150, 104) + persona(54, 120, 1, { r: C.lila, largo: true, cara: "sorpresa" }) + `<rect x="94" y="104" width="76" height="4" ${F(C.cafe)}/>`,
    "vegetarian": () => zanahoria(100, 96) + `<circle cx="124" cy="92" r="10" ${F("#8fbfa8")}/>` + manzana(146, 98, "#7fb57a") + persona(52, 120, 1, { r: C.menta, largo: true, cara: "feliz" }) + texto(124, 60, "✓", { tam: 16, c: "#4f9a74" }) + `<rect x="84" y="104" width="80" height="4" ${F(C.cafe)}/>`,
    "allergic": () => mani(124, 70) + tachado(124, 70, 18) + persona(60, 120, 1.05, { r: C.lila, largo: true, cara: "serio", brazos: "cruzados" }),
    "cut-down": () => [0, 1, 2].map(i => `<rect x="${110 + i * 14}" y="64" width="11" height="11" rx="1" ${F(C.blanco)} stroke="#d8c3d6"/>`).join("") + flecha(140, 82, 140, 110, C.acc) + persona(60, 120, 1, { r: C.menta, largo: true, cara: "serio" }) + taza(168, 104),
    // Gramática unidad 3 (like / would like)
    "u3-coffee-a": () => taza(130, 92) + corazon(130, 56, 1.4) + persona(64, 120, 1, { r: C.rosa, largo: true, cara: "relajada" }),
    "u3-coffee-b": () => `<rect x="110" y="88" width="80" height="32" rx="3" ${F(C.cafe)}/>` + mesero(160, { voltear: true }) + persona(64, 120, 1, { r: C.rosa, largo: true, brazos: "saludo" }) + taza(124, 88),
    "u3-pizza-a": () => pizza(130, 70) + corazon(150, 40, 1) + persona(64, 120, 1, { r: C.lila, largo: true, cara: "feliz" }),
    "u3-pizza-b": () => persona(64, 120, 1, { r: C.lila, largo: true, cara: "triste" }) + burbuja(84, 20, pizza(104, 42), { w: 40, h: 34, izq: true }) + reloj(160, 60, 1) + plato(150, 108, "vacio"),
    "u3-tea-a": () => persona(60, 120, 1, { r: C.polar, p: P.pelo2 }) + burbuja(76, 22, taza(94, 44) + texto(106, 40, "?", { tam: 12 }), { w: 40, h: 28, izq: true }) + persona(150, 120, 1, { r: C.rosa, largo: true, voltear: true }),
    "u3-tea-b": () => sofa(140) + persona(140, 112, .85, { r: C.rosa, largo: true, voltear: true }) + persona(60, 120, 1, { r: C.polar, p: P.pelo2, brazos: "mano", cara: "feliz" }) + taza(92, 94),
    "u3-restaurant-a": () => tienda(120, "RESTAURANT") + corazon(120, 30, 1.2) + persona(40, 120, .9, { r: C.lila, largo: true, cara: "feliz" }),
    "u3-restaurant-b": () => mesero(150, { voltear: true }) + persona(46, 120, 1, { r: C.lila, largo: true, brazos: "saludo" }) + persona(80, 120, .95, { r: C.polar, p: P.pelo2 }) + texto(112, 50, "2", { tam: 18, c: C.acc }),
    "u3-shopping-a": () => persona(80, 120, 1.05, { r: C.acc, p: P.pelo2, cara: "feliz", brazos: "arriba" }) + bolsa(130, C.rosa) + bolsa(160, C.menta) + corazon(60, 40, 1),
    "u3-shopping-b": () => persona(70, 120, 1.05, { r: C.acc, p: P.pelo2, brazos: "mano" }) + camisa(110, 86, C.menta) + espejo(166),
    // Diálogo unidad 3
    "dl-u3": () => mesa(100, 64) + taza(84, 90) + plato(110, 90) + persona(44, 120, 1, { r: C.polar, p: P.pelo2, cara: "feliz" }) + persona(158, 120, 1, { r: C.lila, largo: true, cara: "feliz", voltear: true }) + carta(100, 40),

    // ===== Unidad 4 · Planes y tiempo libre =====
    "want-to": () => persona(60, 120, 1, { r: C.polar, p: P.pelo2, brazos: "mano" }) + persona(144, 120, 1, { r: C.lila, largo: true, voltear: true }) + burbuja(22, 22, taza(40, 42) + texto(56, 40, "?", { tam: 13 }), { w: 46, h: 28 }),
    "love-to": () => persona(70, 120, 1, { r: C.polar, p: P.pelo2, brazos: "mano" }) + persona(140, 120, 1.05, { r: C.lila, largo: true, brazos: "arriba", cara: "feliz", voltear: true }) + corazon(140, 36, 1.2) + corazon(162, 50, .7, C.rosa),
    "cant-make": () => persona(64, 120, 1, { r: C.lila, largo: true, cara: "triste" }) + calendario(116, 30, { t: "Hoy", tam: 11 }) + tachado(138, 52, 22),
    "how-about": () => persona(70, 120, 1.05, { r: C.rosa, largo: true, cara: "feliz" }) + ampolleta(70, 30) + burbuja(100, 30, pizza(120, 52) + texto(140, 52, "?", { tam: 12 }), { w: 50, h: 34, izq: true }),
    "lets": () => sol(168, 28) + `<path d="M0 118 q50 -10 100 0 q50 -10 100 0 v2 h-200 z" ${F(C.polar)}/>` + persona(56, 120, 1, { r: C.rosa, largo: true, brazos: "arriba", cara: "feliz" }) + persona(96, 120, 1, { r: C.menta, largo: true, p: P.rubio, cara: "feliz" }) + flecha(118, 90, 150, 90),
    "be-free": () => persona(56, 120, 1, { r: C.menta, largo: true, cara: "relajada" }) + `<rect x="96" y="30" width="80" height="58" rx="6" ${F(C.blanco)} stroke="#d8c3d6" stroke-width="1.5"/><rect x="96" y="30" width="80" height="12" rx="5" ${F(C.lila)}/>` + texto(136, 72, "✓", { tam: 22, c: "#4f9a74" }),
    "make-plans": () => persona(46, 120, .95, { r: C.lila, largo: true }) + persona(154, 120, .95, { r: C.polar, p: P.pelo2, voltear: true }) + checklist(100, 30, 3, 1) + calendario(84, 78, { t: "Sáb", tam: 9 }),
    "cancel": () => lluvia(40, 24) + calendario(98, 30, { t: "Vie", tam: 12 }) + texto(120, 72, "✕", { tam: 34, c: C.acc }) + persona(166, 120, .95, { r: C.lila, largo: true, cara: "triste", voltear: true }),
    "reschedule": () => calendario(24, 40, { t: "Lun", tam: 11 }) + flecha(78, 60, 112, 60) + calendario(124, 40, { t: "Jue", tam: 11 }) + persona(100, 120, .8, { r: C.menta, largo: true, cara: "feliz" }),
    "meet-up": () => pin(100, 40) + persona(56, 120, 1, { r: C.rosa, largo: true, brazos: "saludo", cara: "feliz" }) + persona(144, 120, 1, { r: C.polar, p: P.pelo2, brazos: "saludo", cara: "feliz", voltear: true }) + mesa(100, 40),
    "hobby": () => caballete(110) + guitarra(160, 96, -15) + persona(54, 120, 1, { r: C.lila, largo: true, cara: "feliz" }),
    "draw": () => persona(60, 120, 1, { r: C.rosa, largo: true, brazos: "mano" }) + mesa(130, 60) + `<rect x="104" y="72" width="44" height="18" rx="2" ${F(C.blanco)} stroke="#d8c3d6"/>` + texto(118, 87, "★", { tam: 12, c: C.sol }) + `<path d="M134 88 q6 -10 10 -4" ${T(C.acc, 1.5)}/><path d="M150 68 l-10 18" ${T("#d9a95b", 3)}/>`,
    "go-walk": () => sol(166, 28) + arbol(30, .8) + arbol(176, .7) + `<path d="M60 120 q40 -14 90 -30" ${T("#e8dfd0", 10)}/>` + persona(96, 116, .9, { r: C.menta, largo: true, cara: "feliz" }),
    "binge-watch": () => sofa(70) + persona(70, 112, .85, { r: C.lila, largo: true, cara: "relajada" }) + palomitas(40, 104) + tv(156, 66) + reloj(156, 24, 2) + luna(30, 24),
    "board-games": () => mesa(100, 70) + tablero(100, 86) + dado(80, 82, 3) + dado(122, 80, 2) + persona(40, 120, .9, { r: C.rosa, largo: true, cara: "feliz" }) + persona(160, 120, .9, { r: C.polar, p: P.pelo2, cara: "feliz", voltear: true }),
    "trip": () => montana(150, 90, 64) + auto(62, C.menta) + maleta(100) + sol(40, 30),
    "pack": () => `<rect x="96" y="96" width="60" height="24" rx="4" ${F("#e8c39b")}/><path d="M96 96 l-6 -20 h60 l6 20" ${F("#d9b98f")}/>` + camisa(120, 104, C.polar) + persona(52, 120, 1, { r: C.lila, largo: true, brazos: "mano" }),
    "book": () => persona(56, 120, 1, { r: C.rosa, largo: true, brazos: "mano" }) + `<rect x="86" y="44" width="40" height="66" rx="6" ${F(C.tinta)}/><rect x="90" y="50" width="32" height="52" rx="2" ${F(C.blanco)}/>` + casa(106, .28).replace('translate(106 120)', 'translate(106 82)') + texto(106, 96, "✓", { tam: 12, c: "#4f9a74" }) + arbol(166, .8),
    "day-off": () => sol(168, 28) + calendario(104, 20, { t: "♥", tam: 14 }) + sofa(60) + persona(60, 112, .85, { r: C.menta, largo: true, cara: "relajada" }),
    "sightseeing": () => monumento(140) + persona(60, 120, 1, { r: C.lila, largo: true, brazos: "mano" }) + camara(90, 88),
    "sunny": () => sol(140, 42, 22) + `<path d="M140 10 v-6 M172 42 h6 M162 20 l4 -4 M108 42 h-6 M118 20 l-4 -4" ${T(C.sol, 3)}/>` + persona(64, 120, 1.05, { r: C.rosa, largo: true, cara: "feliz", brazos: "arriba" }),
    "cloudy": () => nube(40, 30) + nube(100, 24) + nube(140, 40) + `<rect x="0" y="0" width="200" height="118" ${F("#9aa3b3")} opacity=".12"/>` + persona(96, 120, 1, { r: C.polar, largo: true, cara: "serio" }),
    "pouring": () => lluvia(50, 20) + lluvia(120, 16) + `<path d="M30 50 l-6 14 M70 56 l-6 14 M100 46 l-6 14 M150 54 l-6 14 M176 44 l-6 14" ${T(C.denim, 2)}/>` + paraguas(100, 70) + persona(100, 120, .9, { r: C.lila, largo: true, cara: "sorpresa" }),
    "forecast": () => persona(60, 120, 1.05, { r: C.menta, largo: true, brazos: "mano" }) + `<rect x="100" y="30" width="54" height="84" rx="8" ${F(C.tinta)}/><rect x="105" y="38" width="44" height="68" rx="3" ${F(C.polar)}/>` + sol(118, 56, 7) + nube(124, 62) + texto(127, 96, "18°", { tam: 12, c: C.tinta }),
    "chilly": () => viento(120, 50) + nube(130, 24) + persona(76, 120, 1.05, { r: C.denim, largo: true, cara: "serio" }) + bufanda(76, 82),
    "concert": () => escenario() + microfono(100, 54) + persona(100, 96, .8, { r: C.acc, largo: true, brazos: "arriba", cara: "feliz" }) + nota(62, 60) + nota(140, 50) + persona(40, 120, .45, { r: C.polar }) + persona(70, 120, .45, { r: C.menta, largo: true }) + persona(130, 120, .45, { r: C.lila, largo: true }) + persona(160, 120, .45, { r: C.rosa }),
    "ticket": () => entrada(120, 56, "VIP") + persona(56, 120, 1, { r: C.rosa, largo: true, cara: "feliz", brazos: "arriba" }) + estrellas([[160, 30, 12], [90, 28, 10]]),
    "sold-out": () => entrada(110, 56) + tachado(110, 56, 30) + texto(110, 104, "agotado", { tam: 12, c: C.acc }) + persona(172, 120, .8, { r: C.lila, largo: true, cara: "triste", voltear: true }),
    "birthday-party": () => globo(30, 40, C.rosa) + globo(48, 30, C.polar) + globo(170, 36, C.menta) + mesa(100, 70) + torta(100, 90) + persona(52, 120, .9, { r: C.lila, largo: true, cara: "feliz" }) + persona(150, 120, .9, { r: C.sol, p: P.pelo2, cara: "feliz", voltear: true }),
    "celebrate": () => persona(60, 120, 1, { r: C.rosa, largo: true, brazos: "arriba", cara: "feliz" }) + persona(140, 120, 1, { r: C.menta, p: P.pelo2, brazos: "arriba", cara: "feliz", voltear: true }) + estrellas([[100, 30, 16], [40, 26, 10], [168, 30, 12], [100, 64, 9]], C.sol) + texto(100, 50, "✦", { tam: 12, c: C.lila }),
    "team": () => persona(50, 120, .95, { r: C.acc }) + persona(100, 120, 1, { r: C.acc, largo: true }) + persona(150, 120, .95, { r: C.acc, p: P.rubio }) + pelota(100, 34, 10),
    "match": () => arco(140) + pelota(110, 112) + persona(56, 120, 1, { r: C.acc, largo: true, brazos: "mano" }),
    "win": () => trofeo(130, 60) + persona(66, 120, 1.05, { r: C.acc, largo: true, brazos: "arriba", cara: "feliz" }) + estrellas([[160, 30, 12], [100, 30, 10]]),
    "lose": () => marcador(140, 40, "0 - 1") + pelota(150, 112) + persona(70, 120, 1.05, { r: C.acc, largo: true, cara: "triste" }),
    "cheer-for": () => persona(50, 120, .95, { r: C.polar, largo: true, brazos: "arriba", cara: "feliz" }) + persona(100, 120, .95, { r: C.polar, p: P.pelo2, brazos: "arriba", cara: "feliz" }) + persona(150, 120, .95, { r: C.polar, largo: true, p: P.rubio, brazos: "arriba", cara: "feliz" }) + banderin(30, 30) + banderin(166, 30, C.menta) + texto(100, 30, "!!!", { tam: 15 }),
    "spoiler": () => tv(140, 70) + persona(60, 120, 1.05, { r: C.lila, largo: true, cara: "sorpresa" }) + burbuja(84, 22, texto(102, 40, "shh", { tam: 11 }), { w: 36, h: 24, izq: true }),
    "plot": () => `<path d="M60 70 l40 8 l40 -8 v40 l-40 8 l-40 -8 z" ${F(C.blanco)} stroke="#d8c3d6" stroke-width="1.5"/><path d="M100 78 v40" ${T("#d8c3d6", 1.5)}/>` + `<path d="M100 60 q-30 -30 0 -36 q30 -6 10 20 q-14 14 -24 -4" ${T(C.lila, 2.5)}/>` + `<path d="M84 40 l-4 -6 l7 0" ${T(C.lila, 2.5)}/>`,
    "character": () => persona(100, 120, 1.15, { r: C.lila, largo: true, cara: "feliz" }) + corona(100, 50) + estrellas([[60, 40, 12], [140, 40, 12]]) + `<path d="M86 84 q-20 20 -10 36 h48 q10 -16 -10 -36" ${F(C.acc)} opacity=".6"/>`,
    "season": () => tv(110, 70, texto(110, 76, "T2", { tam: 14, c: C.blanco })) + calendario(144, 16, { dias: 4 }) + persona(40, 120, .9, { r: C.rosa, largo: true, cara: "feliz" }),
    "scary": () => tv(136, 66, fantasma(136, 64)) + persona(60, 120, 1.05, { r: C.lila, largo: true, cara: "sorpresa", brazos: "arriba" }) + texto(98, 40, "!", { tam: 18 }),
    "sounds-fun": () => persona(60, 120, 1, { r: C.rosa, largo: true, brazos: "mano" }) + persona(140, 120, 1, { r: C.menta, largo: true, p: P.rubio, cara: "feliz", brazos: "arriba", voltear: true }) + burbuja(22, 22, dado(40, 36) + pelota(56, 36, 6), { w: 46, h: 26 }) + estrellas([[150, 36, 14]]),
    "next-time": () => persona(70, 120, 1.05, { r: C.lila, largo: true, brazos: "saludo", cara: "serio" }) + calendario(110, 30, { dias: 2 }) + flecha(140, 96, 176, 96, C.lila),
    "let-know": () => persona(60, 120, 1.05, { r: C.polar, largo: true, brazos: "mano" }) + celular(92, 90) + burbuja(110, 30, texto(130, 48, "…", { tam: 16, c: C.tinta }), { w: 40, h: 26, izq: true }),
    "count-me": () => persona(80, 120, 1.05, { r: C.menta, largo: true, brazos: "arriba", cara: "feliz" }) + texto(140, 70, "✓", { tam: 28, c: "#4f9a74" }) + checklist(160, 30, 2, 2),
    "not-sure-yet": () => persona(70, 120, 1.05, { r: C.lila, largo: true, cara: "serio" }) + texto(70, 34, "?", { tam: 18, c: C.acc }) + relojArena(140, 80),
    "this-weekend": () => `<rect x="86" y="28" width="90" height="56" rx="6" ${F(C.blanco)} stroke="#d8c3d6" stroke-width="1.5"/><rect x="86" y="28" width="90" height="12" rx="5" ${F(C.lila)}/>` + texto(111, 70, "Sáb", { tam: 12, c: C.acc }) + texto(151, 70, "Dom", { tam: 12, c: C.acc }) + persona(50, 120, 1, { r: C.rosa, largo: true, cara: "feliz", brazos: "arriba" }),
    "next-week": () => calendario(40, 40, { dias: 6 }) + flecha(92, 60, 120, 60) + calendario(130, 40, { t: "→", tam: 14 }) + persona(100, 120, .7, { r: C.lila, largo: true }),
    "later": () => reloj(140, 50, 3) + flecha(140, 74, 140, 100, C.lila) + reloj(140, 108, 6).replace(/cy="108"/, 'cy="108"') + persona(60, 120, 1.05, { r: C.polar, largo: true, brazos: "mano" }) + celular(92, 90),
    "in-a-while": () => relojArena(140, 70) + persona(66, 120, 1.05, { r: C.menta, largo: true, cara: "relajada" }) + taza(100, 104),
    "soon": () => reloj(140, 44, 11) + estrellas([[170, 30, 12], [116, 26, 9]]) + persona(70, 120, 1.05, { r: C.rosa, largo: true, brazos: "saludo", cara: "feliz" }) + casa(160, .5),
    // Gramática unidad 4 (will / going to)
    "u4-help-a": () => persona(60, 120, 1, { r: C.polar, p: P.pelo2, cara: "sorpresa" }) + caja(90, 120, 26) + caja(90, 99, 20) + persona(140, 120, 1, { r: C.lila, largo: true, brazos: "saludo", cara: "feliz", voltear: true }) + texto(166, 40, "!", { tam: 16 }),
    "u4-help-b": () => calendario(120, 16, { t: "Sáb", tam: 11 }) + caja(64, 120, 24) + caja(64, 100, 18) + persona(110, 120, .95, { r: C.lila, largo: true }) + persona(160, 120, .95, { r: C.menta, largo: true, p: P.rubio, voltear: true }),
    "u4-rain-a": () => persona(70, 120, 1.05, { r: C.rosa, largo: true, cara: "serio" }) + burbuja(96, 20, `<g ${F("#9aa3b3")}><circle cx="110" cy="38" r="6"/><circle cx="118" cy="34" r="8"/><circle cx="127" cy="38" r="6"/></g><path d="M112 47 l-3 6 M122 47 l-3 6 M131 47 l-3 6" ${T(C.denim, 1.5)}/>`, { w: 48, h: 40, izq: true }) + sol(170, 80, 10),
    "u4-rain-b": () => `<g ${F("#8c94a6")}><circle cx="60" cy="34" r="14"/><circle cx="82" cy="28" r="18"/><circle cx="106" cy="34" r="14"/><circle cx="130" cy="30" r="16"/></g>` + persona(96, 120, 1.05, { r: C.rosa, largo: true, cara: "sorpresa" }) + texto(130, 74, "!", { tam: 16 }),
    "u4-soup-a": () => persona(56, 120, 1, { r: C.polar, p: P.pelo2, brazos: "saludo" }) + carta(96, 90) + mesero(156, { voltear: true }),
    "u4-soup-b": () => bolsa(150, C.menta) + olla(100, 104) + `<path d="M140 96 v-14 M146 96 v-18 M152 96 v-12" ${T("#e8c39b", 2.5)}/>` + persona(46, 120, .95, { r: C.polar, p: P.pelo2, cara: "feliz" }) + calendario(110, 20, { t: "Hoy", tam: 10 }),
    "u4-call-a": () => persona(56, 120, 1, { r: C.lila, largo: true, brazos: "saludo", cara: "feliz" }) + persona(144, 120, 1, { r: C.rosa, largo: true, p: P.rubio, cara: "triste", voltear: true }) + celular(100, 60),
    "u4-call-b": () => calendario(30, 20, { t: "Dom", tam: 11 }) + persona(80, 120, 1, { r: C.lila, largo: true, brazos: "mano" }) + celular(104, 86) + persona(160, 120, .9, { r: C.libros, largo: true, p: P.gris, cara: "feliz", voltear: true }),
    "u4-abroad-a": () => regalo(110, 100) + persona(60, 120, 1, { r: C.rosa, largo: true }) + burbuja(78, 20, corazon(98, 36, 1), { w: 40, h: 28, izq: true }),
    "u4-abroad-b": () => avion(150, 34) + persona(70, 120, 1.05, { r: C.lila, largo: true, cara: "feliz" }) + maleta(110) + `<rect x="126" y="70" width="26" height="32" rx="2" ${F(C.blanco)} stroke="#d8c3d6"/>` + texto(139, 92, "✓", { tam: 14, c: "#4f9a74" }),
    // Diálogo unidad 4
    "dl-u4": () => montana(140, 120, 84) + montana(60, 90, 56, "#b8c6d6") + sol(170, 26) + persona(70, 120, 1, { r: C.polar, p: P.pelo2, brazos: "saludo", cara: "feliz" }) + persona(110, 120, 1, { r: C.lila, largo: true, cara: "feliz" }),

    // ===== Unidad 5 · Emociones y opiniones =====
    "excited": () => persona(80, 120, 1.1, { r: C.rosa, largo: true, brazos: "arriba", cara: "sorpresa", sonrojo: true }) + estrellas([[40, 40, 14], [130, 30, 12], [150, 60, 10]]) + maleta(150),
    "nervous": () => persona(80, 120, 1.1, { r: C.lila, largo: true, cara: "serio", brazos: "libro" }) + sudor(98, 52) + sudor(62, 56) + pizarra(156, 24, "Hoy") + `<path d="M140 70 l4 4 l-4 4 l4 4" ${T(C.acc, 1.6)}/>`,
    "upset": () => persona(80, 120, 1.1, { r: C.denim, largo: true, cara: "triste", brazos: "cruzados" }) + lagrima(74, 70) + celular(150, 96) + texto(150, 72, "0", { tam: 11, c: C.acc }),
    "relieved": () => persona(76, 120, 1.1, { r: C.menta, largo: true, cara: "relajada", sonrojo: true }) + `<path d="M104 58 q10 -4 16 2 q-8 0 -10 6" ${T("#b8c6d6", 2)}/>` + papeles(150, 120, 2) + texto(150, 90, "7,0", { tam: 13, c: "#4f9a74" }),
    "proud": () => persona(60, 120, 1, { r: C.lila, largo: true, cara: "feliz", brazos: "mano" }) + persona(130, 120, .8, { r: C.tinta, largo: true, cara: "feliz", voltear: true }) + birrete(130, 64) + corazon(96, 40, 1) + medalla(158, 100),
    "stressed-out": () => persona(76, 120, 1.1, { r: C.lila, largo: true, cara: "serio" }) + sudor(94, 50) + papeles(150, 120, 9) + reloj(150, 40, 11) + texto(44, 40, "!!", { tam: 15 }),
    "overwhelmed": () => ola(110, 76) + persona(76, 120, 1.05, { r: C.lila, largo: true, cara: "sorpresa", brazos: "arriba" }) + papeles(160, 58, 4),
    "calm-down": () => persona(100, 120, 1.1, { r: C.menta, largo: true, cara: "relajada" }) + `<path d="M60 70 q-10 0 -10 10 M140 70 q10 0 10 10" ${T(C.menta, 2.5)}/>` + `<circle cx="100" cy="28" r="7" ${F("none")} stroke="${"#cca1c9"}" stroke-width="2"/><circle cx="100" cy="28" r="13" ${F("none")} stroke="${"#cca1c9"}" stroke-width="1.5" opacity=".6"/>`,
    "freak-out": () => persona(90, 120, 1.1, { r: C.rosa, largo: true, cara: "sorpresa", brazos: "arriba" }) + texto(50, 46, "!!", { tam: 18 }) + texto(134, 40, "?!", { tam: 16 }) + `<circle cx="150" cy="104" r="5" ${F(C.tinta)}/><path d="M144 100 l-6 -4 M144 104 h-7 M144 108 l-6 4 M156 100 l6 -4 M156 104 h7 M156 108 l6 4" ${T(C.tinta, 1.2)}/>`,
    "take-easy": () => sol(168, 26) + `<path d="M30 98 q70 20 140 0" ${T(C.acc, 3)}/>` + sofa(100) + persona(100, 112, .85, { r: C.polar, largo: true, cara: "relajada" }) + taza(150, 96),
    "i-think": () => persona(70, 120, 1.05, { r: C.lila, largo: true, cara: "serio" }) + burbuja(96, 22, ampolleta(118, 42), { w: 44, h: 38, izq: true }),
    "in-my-opinion": () => persona(60, 120, 1.05, { r: C.rosa, largo: true, brazos: "saludo" }) + burbuja(78, 20, texto(98, 38, "I…", { tam: 12 }), { w: 40, h: 26, izq: true }) + persona(150, 120, .95, { r: C.polar, p: P.pelo2, voltear: true }) + persona(180, 120, .8, { r: C.menta, largo: true, voltear: true }),
    "agree": () => persona(60, 120, 1, { r: C.lila, largo: true, cara: "feliz", brazos: "mano" }) + persona(140, 120, 1, { r: C.menta, p: P.rubio, cara: "feliz", brazos: "mano", voltear: true }) + pulgar(100, 50) + texto(100, 30, "✓", { tam: 14, c: "#4f9a74" }),
    "disagree": () => persona(60, 120, 1, { r: C.lila, largo: true, cara: "serio", brazos: "cruzados" }) + persona(140, 120, 1, { r: C.polar, p: P.pelo2, cara: "serio", voltear: true }) + pulgar(100, 50, true) + texto(100, 30, "✕", { tam: 14, c: C.acc }),
    "up-to-you": () => persona(60, 120, 1, { r: C.rosa, largo: true, brazos: "mano" }) + persona(150, 120, 1, { r: C.lila, largo: true, p: P.pelo2, voltear: true }) + pizza(96, 40) + texto(116, 40, "/", { tam: 16, c: C.tinta }) + `<circle cx="134" cy="36" r="8" ${F(C.blanco)} stroke="#d8c3d6"/><circle cx="134" cy="36" r="4" ${F("#f0a35e")}/>`,
    "awesome": () => persona(70, 120, 1.05, { r: C.lila, largo: true, brazos: "arriba", cara: "sorpresa", sonrojo: true }) + estrellas([[130, 40, 18], [160, 64, 12], [110, 70, 10]]) + texto(150, 100, "!", { tam: 16 }),
    "what-shame": () => persona(80, 120, 1.05, { r: C.polar, largo: true, cara: "triste" }) + entrada(150, 50) + tachado(150, 50, 24) + lluvia(30, 24),
    "no-way": () => persona(70, 120, 1.1, { r: C.rosa, largo: true, cara: "sorpresa", brazos: "arriba" }) + burbuja(100, 20, microfono(124, 30).replace(/v30/, "v12").replace(/h16"/, 'h0"') + estrellas([[136, 40, 10]]), { w: 46, h: 30, izq: true }) + texto(160, 90, "!!", { tam: 16 }),
    "sorry-hear": () => persona(60, 120, 1, { r: C.lila, largo: true, cara: "triste", brazos: "mano" }) + persona(140, 120, 1, { r: C.polar, p: P.pelo2, cara: "triste", voltear: true }) + lagrima(134, 70) + corazon(100, 46, .9, C.rosa),
    "good-for-you": () => persona(60, 120, 1, { r: C.menta, largo: true, cara: "feliz", brazos: "arriba" }) + persona(140, 120, 1, { r: C.rosa, largo: true, p: P.rubio, cara: "feliz", voltear: true }) + medalla(140, 96) + estrellas([[100, 36, 14]]),
    "crazy-about": () => persona(76, 120, 1.05, { r: C.rosa, largo: true, cara: "feliz", sonrojo: true }) + nota(130, 60) + nota(150, 44) + corazon(110, 40, 1) + corazon(130, 28, .7, C.rosa) + corazon(160, 70, .8),
    "fed-up": () => persona(80, 120, 1.1, { r: C.lila, largo: true, cara: "enojado", brazos: "cruzados" }) + enojo(108, 44) + `<path d="M140 50 q6 -6 12 0 q6 6 12 0 M140 64 q6 -6 12 0 q6 6 12 0" ${T(C.tinta, 2)}/>`,
    "good-mood": () => sol(160, 34, 16) + persona(80, 120, 1.1, { r: C.sol, largo: true, cara: "feliz" }) + nota(40, 60) + texto(130, 90, "♪", { tam: 14, c: C.lila }),
    "bad-mood": () => `<g ${F("#8c94a6")}><circle cx="60" cy="30" r="12"/><circle cx="78" cy="24" r="15"/><circle cx="96" cy="30" r="12"/></g>` + `<path d="M84 42 l-6 10 h8 l-6 10" ${T(C.sol, 2.5)}/>` + persona(80, 120, 1.1, { r: C.denim, largo: true, cara: "enojado" }),
    "cheer-up": () => persona(60, 120, 1, { r: C.lila, largo: true, cara: "triste" }) + persona(140, 120, 1, { r: C.menta, largo: true, p: P.rubio, cara: "feliz", brazos: "mano", voltear: true }) + globo(110, 40, C.rosa) + globo(124, 34, C.sol),
    "dont-worry": () => persona(60, 120, 1, { r: C.lila, largo: true, cara: "serio" }) + persona(132, 120, 1, { r: C.rosa, largo: true, p: P.pelo2, cara: "feliz", brazos: "mano", voltear: true }) + burbuja(140, 20, `<path d="M156 30 q4 6 8 0 q4 6 8 0" ${T(C.menta, 2.5)}/>`, { w: 40, h: 24, izq: true }),
    "got-this": () => persona(80, 120, 1.1, { r: C.acc, largo: true, cara: "feliz", brazos: "arriba" }) + texto(140, 60, "✓", { tam: 26, c: "#4f9a74" }) + estrellas([[40, 40, 12], [150, 30, 10]]),
    "here-for-you": () => persona(86, 120, 1, { r: C.lila, largo: true, cara: "triste", brazos: "mano" }) + persona(114, 120, 1, { r: C.rosa, largo: true, p: P.pelo2, cara: "relajada", brazos: "mano", voltear: true }) + corazon(100, 36, 1.4),
    "give-advice": () => persona(60, 120, 1, { r: C.libros, largo: true, p: P.gris, cara: "feliz", brazos: "saludo" }) + burbuja(76, 18, ampolleta(98, 40), { w: 42, h: 38, izq: true }) + persona(150, 120, .9, { r: C.lila, largo: true, voltear: true }),
    "feel-better": () => persona(64, 120, 1.05, { r: C.menta, largo: true, cara: "feliz" }) + sol(150, 40, 16) + `<path d="M120 100 q20 -30 40 -10" ${T(C.menta, 2.5)}/><path d="M160 90 l-2 -8 l-6 6" ${T(C.menta, 2.5)}/>` + curita(66, 106),
    "annoying": () => persona(66, 120, 1.05, { r: C.lila, largo: true, cara: "enojado" }) + `<rect x="120" y="70" width="30" height="40" rx="4" ${F(C.tinta)}/><circle cx="135" cy="86" r="10" ${F("#4a4252")}/>` + `<path d="M156 76 q6 10 0 20 M164 70 q10 16 0 32" ${T(C.acc, 2)}/>`,
    "on-my-nerves": () => persona(56, 120, 1.05, { r: C.lila, largo: true, cara: "enojado", brazos: "cruzados" }) + enojo(80, 44) + `<path d="M100 60 l6 -8 l6 8 l6 -8 l6 8 l6 -8 l6 8" ${T(C.sol, 2.5)}/>` + persona(160, 120, .8, { r: C.polar, p: P.pelo2, cara: "feliz", brazos: "arriba", voltear: true }) + nota(132, 40),
    "frustrated": () => persona(64, 120, 1.05, { r: C.denim, largo: true, cara: "enojado" }) + mesa(136, 54) + laptop(136, 90) + texto(136, 66, "✕", { tam: 14, c: C.acc }) + enojo(90, 46),
    "complain": () => persona(56, 120, 1, { r: C.lila, largo: true, cara: "enojado", brazos: "saludo" }) + burbuja(74, 18, enojo(92, 34), { w: 36, h: 30, izq: true }) + mesero(150, { voltear: true }) + plato(120, 108),
    "unfair": () => balanza(100, 50) + persona(44, 120, .95, { r: C.lila, largo: true, cara: "enojado" }) + texto(160, 100, "!", { tam: 16 }),
    "confused": () => persona(80, 120, 1.1, { r: C.lila, largo: true, cara: "serio" }) + texto(60, 40, "?", { tam: 18, c: C.acc }) + texto(104, 30, "?", { tam: 14, c: C.lila }) + mapa(150, 90),
    "surprised": () => persona(76, 120, 1.1, { r: C.rosa, largo: true, cara: "sorpresa", brazos: "arriba" }) + regalo(140, 112) + texto(140, 62, "!", { tam: 18 }),
    "make-sense": () => persona(60, 120, 1.05, { r: C.lila, largo: true, cara: "serio" }) + `<rect x="104" y="40" width="60" height="44" rx="3" ${F(C.blanco)} stroke="#d8c3d6"/>` + garabato(134, 62) + texto(170, 40, "?", { tam: 16 }),
    "figure-out": () => persona(60, 120, 1.05, { r: C.menta, largo: true, cara: "feliz" }) + ampolleta(60, 30) + `<rect x="110" y="70" width="18" height="18" ${F(C.rosa)}/><rect x="130" y="70" width="18" height="18" ${F(C.polar)}/><rect x="110" y="90" width="18" height="18" ${F(C.sol)}/><rect x="134" y="94" width="18" height="18" ${F(C.menta)} transform="rotate(10 143 103)"/>`,
    "no-idea": () => persona(90, 120, 1.1, { r: C.polar, largo: true, cara: "serio", brazos: "arriba" }) + texto(50, 50, "?", { tam: 16 }) + texto(130, 50, "?", { tam: 16 }) + `<path d="M140 100 h24" ${T("#d8c3d6", 2)}/>`,
    "kind-of": () => persona(70, 120, 1.05, { r: C.lila, largo: true, cara: "serio" }) + `<rect x="114" y="52" width="60" height="10" rx="5" ${F("#e8dfe6")}/><rect x="114" y="52" width="30" height="10" rx="5" ${F(C.sol)}/>` + texto(144, 82, "más o menos", { tam: 9, c: C.tinta }),
    "pretty": () => persona(70, 120, 1.05, { r: C.menta, largo: true, cara: "feliz" }) + `<rect x="114" y="52" width="60" height="10" rx="5" ${F("#e8dfe6")}/><rect x="114" y="52" width="46" height="10" rx="5" ${F(C.menta)}/>` + pulgar(144, 90),
    "really": () => persona(70, 120, 1.05, { r: C.rosa, largo: true, cara: "feliz", brazos: "arriba" }) + `<rect x="114" y="52" width="60" height="10" rx="5" ${F(C.acc)}/>` + texto(144, 90, "!!!", { tam: 16 }),
    "a-bit": () => persona(70, 120, 1.05, { r: C.polar, largo: true, cara: "serio" }) + `<rect x="114" y="52" width="60" height="10" rx="5" ${F("#e8dfe6")}/><rect x="114" y="52" width="14" height="10" rx="5" ${F(C.lila)}/>` + `<path d="M130 90 h6 M140 90 h0" ${T(C.tinta, 3)}/>`,
    "totally": () => persona(70, 120, 1.05, { r: C.lila, largo: true, cara: "feliz" }) + `<rect x="114" y="52" width="60" height="10" rx="5" ${F("#4f9a74")}/>` + texto(144, 92, "100%", { tam: 14, c: "#4f9a74" }),
    "sorry-for": () => persona(60, 120, 1, { r: C.lila, largo: true, cara: "triste", brazos: "mano" }) + reloj(60, 30, 9) + persona(150, 120, 1, { r: C.polar, p: P.pelo2, cara: "serio", brazos: "cruzados", voltear: true }),
    "my-fault": () => persona(70, 120, 1.05, { r: C.rosa, largo: true, cara: "triste", brazos: "saludo" }) + taza(140, 112) + `<path d="M126 116 q-10 -2 -20 2" ${T(C.cafe, 3)}/>` + texto(140, 76, "!", { tam: 16 }),
    "no-worries": () => persona(60, 120, 1, { r: C.lila, largo: true, cara: "triste" }) + persona(140, 120, 1, { r: C.menta, largo: true, p: P.rubio, cara: "relajada", brazos: "mano", voltear: true }) + burbuja(110, 22, texto(130, 40, "OK", { tam: 11, c: "#4f9a74" }), { w: 40, h: 24, izq: true }),
    "apologize": () => persona(80, 120, 1.05, { r: C.polar, p: P.pelo2, cara: "triste", brazos: "mano" }) + `<path d="M96 76 q8 -4 10 4" ${T(C.tinta, 1.5)}/>` + corazon(110, 70, .7, C.rosa) + persona(156, 120, .95, { r: C.lila, largo: true, voltear: true }),
    "forgive": () => persona(70, 120, 1, { r: C.lila, largo: true, cara: "feliz", brazos: "mano" }) + persona(130, 120, 1, { r: C.rosa, largo: true, p: P.pelo2, cara: "relajada", brazos: "mano", voltear: true }) + `<path d="M90 40 q10 -14 20 0 q10 -14 20 0" ${T(C.blanco, 4)}/><path d="M90 40 q10 -14 20 0 q10 -14 20 0" ${T("#b8c6d6", 1.5)}/>` + corazon(110, 58, .8, C.rosa),
    // Gramática unidad 5 (-ed / -ing)
    "u5-bored-a": () => persona(90, 120, 1.15, { r: C.lila, largo: true, cara: "dormida" }) + zzz(118, 44) + reloj(160, 50, 4),
    "u5-bored-b": () => pizarra(100, 18, "zzz") + persona(50, 120, .75, { r: C.polar, cara: "dormida" }) + persona(100, 120, .75, { r: C.menta, largo: true, cara: "dormida" }) + persona(150, 120, .75, { r: C.rosa, largo: true, p: P.rubio, cara: "dormida" }),
    "u5-interest-a": () => persona(70, 120, 1.1, { r: C.lila, largo: true, cara: "sorpresa", sonrojo: true }) + robot(140, 90) + estrellas([[100, 40, 12]]),
    "u5-interest-b": () => `<path d="M60 70 l40 8 l40 -8 v40 l-40 8 l-40 -8 z" ${F(C.blanco)} stroke="#d8c3d6" stroke-width="1.5"/><path d="M100 78 v40" ${T("#d8c3d6", 1.5)}/>` + estrellas([[80, 50, 14], [120, 44, 16], [100, 30, 10]]) + persona(170, 120, .7, { r: C.lila, largo: true, brazos: "libro", cara: "feliz", voltear: true }),
    "u5-tired-a": () => persona(70, 120, 1.05, { r: C.lila, largo: true, cara: "dormida" }) + persona(120, 120, 1.05, { r: C.polar, p: P.pelo2, cara: "dormida" }) + maleta(160) + zzz(140, 50),
    "u5-tired-b": () => `<path d="M0 116 Q60 80 100 100 T200 70" ${T("#d8cfd8", 10)}/>` + micro(60) + sol(30, 28) + luna(170, 28) + texto(150, 110, "12 h", { tam: 12, c: C.acc }),
    "u5-confused-a": () => persona(80, 120, 1.1, { r: C.denim, p: P.pelo2, cara: "serio" }) + texto(56, 40, "?", { tam: 18 }) + texto(108, 34, "?", { tam: 14, c: C.lila }) + `<rect x="130" y="80" width="30" height="36" rx="2" ${F(C.blanco)} stroke="#d8c3d6"/>`,
    "u5-confused-b": () => `<rect x="50" y="24" width="100" height="90" rx="4" ${F(C.blanco)} stroke="#d8c3d6" stroke-width="1.5"/>` + garabato(80, 50) + garabato(116, 74) + flecha(70, 96, 120, 90) + flecha(130, 40, 90, 70, C.lila) + texto(160, 30, "?", { tam: 16 }),
    "u5-excited-a": () => persona(80, 120, 1.1, { r: C.rosa, largo: true, cara: "sorpresa", brazos: "arriba", sonrojo: true }) + entrada(150, 60) + estrellas([[40, 40, 12]]),
    "u5-excited-b": () => arco(150) + pelota(120, 70) + `<path d="M60 100 Q90 60 118 70" ${T("#d8c3d6", 2)} stroke-dasharray="3 4"/>` + estrellas([[40, 30, 16], [90, 26, 12], [170, 40, 12]]) + texto(60, 70, "GOL!", { tam: 13, c: C.acc }),
    // Diálogo unidad 5
    "dl-u5": () => sofa(100) + persona(80, 112, .85, { r: C.lila, largo: true, cara: "triste" }) + persona(122, 112, .85, { r: C.menta, largo: true, p: P.pelo2, cara: "feliz", voltear: true }) + helado(170, 96) + papeles(36, 120, 3) + texto(36, 96, "3,2", { tam: 11, c: C.acc }),

    // ===== Unidad 6 · En la universidad =====
    "campus": () => edificio(60, .8) + edificio(150, .9) + arbol(104, .8) + persona(104, 120, .6, { r: C.lila, largo: true }) + mochila(116, 112),
    "lecture": () => pizarra(100, 18, "Bio 101") + persona(150, 80, .55, { r: C.tinta, p: P.gris, brazos: "saludo", voltear: true }) + auditorio() + [50, 80, 110, 140].map((x, i) => persona(x, 92 + (i % 2) * 2, .45, { r: [C.polar, C.lila, C.menta, C.rosa][i], largo: i % 2 === 1 })).join(""),
    "lab": () => mesa(110, 90) + microscopio(80, 90) + matraz(116, 90) + matraz(140, 90, C.rosa) + persona(170, 120, .85, { r: "#e6eef5", largo: true, voltear: true }) + `<path d="M163 92 v28 M177 92 v28" ${T("#c8d3df", 1.5)}/>`,
    "cafeteria": () => mesa(100, 80) + plato(84, 90) + taza(114, 90) + plato(130, 90, "ensalada") + persona(44, 120, .9, { r: C.lila, largo: true, cara: "feliz" }) + persona(160, 120, .9, { r: C.polar, p: P.pelo2, cara: "feliz", voltear: true }) + `<rect x="60" y="20" width="80" height="16" rx="3" ${F(C.acc)}/>` + texto(100, 32, "CASINO", { tam: 9, c: C.blanco }),
    "office-hours": () => puerta(60) + `<rect x="74" y="54" width="30" height="16" rx="2" ${F(C.blanco)} stroke="#d8c3d6"/>` + texto(89, 66, "14-16", { tam: 7, c: C.tinta }) + persona(130, 120, .95, { r: C.lila, largo: true, brazos: "saludo" }) + reloj(170, 40, 3),
    "professor": () => pizarra(130, 26, "E=mc²") + persona(70, 120, 1.05, { r: C.tinta, p: P.gris, brazos: "saludo", cara: "feliz" }),
    "syllabus": () => `<rect x="80" y="22" width="56" height="74" rx="3" ${F(C.blanco)} stroke="#d8c3d6" stroke-width="1.5"/>` + texto(108, 36, "Programa", { tam: 8, c: C.acc }) + `<path d="M88 46 h40 M88 56 h34 M88 66 h40 M88 76 h28 M88 86 h36" ${T("#cca1c9", 1.5)}/>` + persona(160, 120, .9, { r: C.lila, largo: true, cara: "serio", voltear: true }) + persona(40, 120, .8, { r: C.polar, p: P.pelo2 }),
    "attendance": () => checklist(110, 22, 5, 4) + persona(56, 120, 1, { r: C.tinta, p: P.gris, brazos: "mano" }) + persona(160, 120, .85, { r: C.rosa, largo: true, brazos: "saludo", voltear: true }),
    "take-notes": () => pupitre(110) + `<rect x="94" y="86" width="30" height="10" rx="1" ${F(C.blanco)} stroke="#d8c3d6"/><path d="M118 86 l8 -12" ${T("#d9a95b", 2.5)}/>` + persona(70, 120, 1, { r: C.lila, largo: true, brazos: "mano" }) + pizarra(156, 24, "ADN"),
    "pay-attention": () => pizarra(150, 24, "!!") + persona(64, 120, 1.05, { r: C.menta, largo: true, cara: "sorpresa" }) + `<path d="M84 64 l40 -10" ${T("#d8c3d6", 1.5)} stroke-dasharray="3 4"/>` + pupitre(96),
    "quiz": () => pupitre(100) + `<rect x="88" y="84" width="24" height="12" ${F(C.blanco)} stroke="#d8c3d6"/>` + persona(60, 120, 1, { r: C.lila, largo: true, cara: "serio", brazos: "mano" }) + reloj(150, 50, 1) + texto(150, 80, "15 min", { tam: 10, c: C.acc }),
    "midterm": () => calendario(30, 20, { t: "Mié", tam: 11 }) + hojaNota(140, 70, "C1", C.tinta) + persona(90, 120, 1, { r: C.lila, largo: true, cara: "serio", brazos: "libro" }) + sudor(108, 52),
    "final-exam": () => auditorio() + [56, 86, 116, 146].map((x, i) => pupitre(x).replace(/y="96"/, 'y="104"')).join("") + persona(100, 64, .6, { r: C.tinta, p: P.gris, voltear: true }) + pizarra(160, 14, "Examen"),
    "grade": () => hojaNota(120, 62, "6,8", "#4f9a74") + persona(60, 120, 1.05, { r: C.rosa, largo: true, cara: "feliz", brazos: "mano" }) + estrellas([[156, 36, 12]]),
    "pass-fail": () => hojaNota(70, 58, "5,5", "#4f9a74") + texto(70, 96, "✓", { tam: 16, c: "#4f9a74" }) + `<path d="M100 30 v80" ${T("#d8c3d6", 1.5)} stroke-dasharray="3 4"/>` + hojaNota(140, 58, "3,1", C.acc) + texto(140, 96, "✕", { tam: 16, c: C.acc }),
    "assignment": () => papeles(130, 112, 5) + calendario(110, 24, { t: "Vie", tam: 11 }) + persona(60, 120, 1, { r: C.lila, largo: true, brazos: "mano" }),
    "group-project": () => mesa(100, 76) + laptop(100, 90) + persona(46, 120, .85, { r: C.lila, largo: true, cara: "feliz" }) + persona(154, 120, .85, { r: C.polar, p: P.pelo2, cara: "feliz", voltear: true }) + persona(100, 82, .5, { r: C.menta, largo: true, p: P.rubio, cara: "feliz" }) + texto(100, 30, "30%", { tam: 12, c: C.acc }),
    "essay": () => `<rect x="100" y="26" width="56" height="80" rx="3" ${F(C.blanco)} stroke="#d8c3d6" stroke-width="1.5"/><path d="M108 40 h40 M108 48 h40 M108 56 h36 M108 64 h40 M108 72 h40 M108 80 h30 M108 88 h40" ${T("#cca1c9", 1.3)}/>` + persona(56, 120, 1, { r: C.lila, largo: true, brazos: "mano", cara: "serio" }),
    "due-date": () => calendario(96, 24, { t: "Mañana", tam: 8 }) + `<circle cx="118" cy="49" r="18" ${F("none")} stroke="#c9607a" stroke-width="2.5"/>` + reloj(170, 50, 11) + persona(50, 120, 1, { r: C.lila, largo: true, cara: "sorpresa" }) + papeles(150, 120, 3),
    "in-pairs": () => mesa(70, 50) + mesa(150, 50) + persona(52, 120, .8, { r: C.lila, largo: true }) + persona(88, 120, .8, { r: C.rosa, largo: true, voltear: true }) + persona(132, 120, .8, { r: C.polar }) + persona(168, 120, .8, { r: C.menta, largo: true, voltear: true }) + texto(70, 40, "2", { tam: 14, c: C.acc }) + texto(150, 40, "2", { tam: 14, c: C.acc }),
    "repeat-that": () => persona(56, 120, 1, { r: C.lila, largo: true, brazos: "saludo" }) + burbuja(74, 20, `<path d="M90 32 a8 8 0 1 1 -2 8" ${T(C.acc, 2)}/><path d="M86 26 l2 6 l6 -2" ${T(C.acc, 2)}/>`, { w: 36, h: 28, izq: true }) + persona(150, 120, 1, { r: C.tinta, p: P.gris, voltear: true }),
    "what-mean": () => pizarra(130, 26, "enzyme") + persona(56, 120, 1, { r: C.lila, largo: true, cara: "serio", brazos: "saludo" }) + texto(130, 90, "?", { tam: 20, c: C.acc }),
    "have-question": () => persona(70, 120, 1.05, { r: C.rosa, largo: true, brazos: "saludo", cara: "feliz" }) + texto(96, 34, "?", { tam: 18, c: C.acc }) + pupitre(130) + persona(170, 120, .8, { r: C.tinta, p: P.gris, voltear: true }),
    "can-explain": () => pizarra(110, 20, "x²+y²") + persona(160, 120, 1, { r: C.tinta, p: P.gris, brazos: "saludo", voltear: true }) + persona(50, 120, .95, { r: C.lila, largo: true, cara: "serio" }) + ampolleta(50, 40),
    "didnt-catch": () => persona(60, 120, 1, { r: C.lila, largo: true, cara: "serio" }) + `<path d="M84 64 q6 -4 6 4" ${T(C.tinta, 2)}/>` + persona(150, 120, 1, { r: C.polar, p: P.pelo2, brazos: "saludo", voltear: true }) + `<path d="M118 60 q-6 4 -12 2 q-6 4 -12 2" ${T(C.acc, 1.5)}/>` + texto(100, 44, "?", { tam: 14 }),
    "review": () => persona(56, 120, 1, { r: C.lila, largo: true, brazos: "libro" }) + `<rect x="100" y="40" width="60" height="44" rx="3" ${F(C.blanco)} stroke="#d8c3d6"/>` + `<path d="M108 52 h40 M108 62 h34 M108 72 h40" ${T(C.sol, 4)} opacity=".7"/>` + `<path d="M150 30 a10 10 0 1 1 -3 7" ${T(C.menta, 2)}/>`,
    "memorize": () => persona(70, 120, 1.05, { r: C.lila, largo: true, cara: "relajada" }) + burbuja(96, 18, `<path d="M116 34 v10 M114 30 h4 M110 40 l6 -2 l6 2" ${T("#d9cbb8", 3)}/>` + texto(132, 42, "206", { tam: 9, c: C.tinta }), { w: 50, h: 34, izq: true }),
    "flashcards": () => tarjetas(124, 76) + tarjetas(150, 96) + persona(60, 120, 1, { r: C.rosa, largo: true, brazos: "mano", cara: "feliz" }),
    "cram": () => luna(170, 26) + persona(70, 120, 1.05, { r: C.lila, largo: true, cara: "serio" }) + sudor(88, 52) + papeles(130, 120, 10) + reloj(140, 40, 3) + taza(160, 112),
    "study-group": () => mesa(100, 80) + libros(80, 90, 2) + laptop(116, 90) + persona(40, 120, .85, { r: C.lila, largo: true, cara: "feliz" }) + persona(160, 120, .85, { r: C.polar, p: P.pelo2, cara: "feliz", voltear: true }) + persona(80, 84, .5, { r: C.menta, largo: true }) + persona(120, 84, .5, { r: C.rosa, largo: true, p: P.rubio }),
    "good-grade": () => hojaNota(130, 64, "7,0", "#4f9a74") + persona(64, 120, 1.05, { r: C.menta, largo: true, cara: "feliz", brazos: "arriba" }) + estrellas([[166, 36, 14], [100, 30, 10]]),
    "average": () => persona(56, 120, 1, { r: C.lila, largo: true }) + `<rect x="96" y="34" width="80" height="60" rx="5" ${F(C.tinta)}/>` + texto(136, 58, "Promedio", { tam: 9, c: C.blanco }) + texto(136, 82, "5,8", { tam: 18, c: C.sol }),
    "retake": () => hojaNota(80, 58, "3,5", C.acc) + flecha(100, 60, 120, 60, C.lila) + hojaNota(140, 58, "5,2", "#4f9a74") + calendario(98, 86, { t: "Ene", tam: 9 }),
    "scholarship": () => persona(60, 120, 1.05, { r: C.lila, largo: true, cara: "feliz", brazos: "mano" }) + `<rect x="96" y="54" width="56" height="38" rx="3" ${F(C.blanco)} stroke="#d9a95b" stroke-width="2"/>` + texto(124, 72, "BECA", { tam: 11, c: "#d9a95b" }) + medalla(124, 104) + birrete(150, 34),
    "improve": () => `<path d="M90 106 l20 -14 l18 6 l26 -32" ${T("#4f9a74", 3)}/><path d="M154 66 l-8 0 M154 66 l0 8" ${T("#4f9a74", 3)}/>` + texto(96, 120, "4", { tam: 9, c: C.tinta }) + texto(156, 58, "6", { tam: 9, c: C.tinta }) + persona(50, 120, 1, { r: C.lila, largo: true, cara: "feliz" }),
    "sign-up": () => persona(60, 120, 1.05, { r: C.lila, largo: true, brazos: "mano" }) + checklist(126, 34, 4, 1) + `<path d="M142 70 l14 -20" ${T("#d9a95b", 3)}/>`,
    "enrollment": () => edificio(150, .7) + persona(66, 120, 1.05, { r: C.rosa, largo: true, cara: "feliz" }) + `<rect x="96" y="80" width="30" height="20" rx="2" ${F(C.blanco)} stroke="#d8c3d6"/>` + texto(111, 94, "2027", { tam: 8, c: C.acc }),
    "credits": () => [0, 1, 2, 3, 4, 5].map(i => `<rect x="${92 + (i % 3) * 22}" y="${46 + Math.floor(i / 3) * 24}" width="18" height="18" rx="4" ${F(i < 4 ? C.menta : "#e8dfe6")}/>`).join("") + texto(124, 112, "créditos", { tam: 9, c: C.tinta }) + persona(50, 120, 1, { r: C.lila, largo: true }),
    "elective": () => caballete(76) + camara(130, 96) + nota(160, 70) + persona(176, 120, .7, { r: C.lila, largo: true, voltear: true }) + texto(110, 40, "+", { tam: 18, c: C.acc }),
    "prerequisite": () => `<rect x="30" y="56" width="50" height="30" rx="5" ${F(C.polar)}/>` + texto(55, 75, "Cálculo", { tam: 9, c: C.tinta }) + flecha(84, 70, 114, 70) + `<rect x="120" y="56" width="50" height="30" rx="5" ${F(C.lila)}/>` + texto(145, 75, "Física", { tam: 9, c: C.tinta }) + `<path d="M140 46 v-6 a5 5 0 0 1 10 0 v6" ${T(C.tinta, 2)}/><rect x="137" y="46" width="16" height="10" rx="2" ${F(C.tinta)}/>`,
    "classmate": () => pupitre(70) + pupitre(130) + persona(70, 120, .9, { r: C.lila, largo: true, cara: "feliz" }) + persona(130, 120, .9, { r: C.menta, largo: true, p: P.rubio, cara: "feliz", voltear: true }) + pizarra(100, 14, ""),
    "freshman": () => edificio(150, .9) + persona(70, 120, .9, { r: C.sol, largo: true, cara: "sorpresa" }) + mochila(92, 110, C.acc) + mapa(70, 40) + texto(110, 40, "?", { tam: 14 }),
    "drop-class": () => `<rect x="94" y="40" width="40" height="30" rx="3" ${F(C.polar)}/>` + texto(114, 59, "Química", { tam: 8, c: C.tinta }) + flecha(114, 74, 114, 98, C.acc) + `<path d="M100 98 h28 l-3 22 h-22 z" ${F("#a7a2b0")}/><rect x="98" y="94" width="32" height="5" rx="2" ${F("#8b8595")}/>` + persona(52, 120, 1, { r: C.lila, largo: true, cara: "serio", brazos: "mano" }),
    "extracurricular": () => persona(50, 120, .9, { r: C.acc, largo: true, brazos: "arriba", cara: "feliz" }) + pelota(84, 112) + guitarra(130, 94, -20) + `<circle cx="166" cy="60" r="12" ${F(C.sol)}/><path d="M160 60 q6 6 12 0" ${T(C.tinta, 1.5)}/><circle cx="162" cy="56" r="1.3" ${F(C.tinta)}/><circle cx="170" cy="56" r="1.3" ${F(C.tinta)}/>`,
    "semester-break": () => sol(166, 28) + `<path d="M0 116 q40 -10 80 0 q40 -10 120 0 v4 h-200 z" ${F(C.polar)}/>` + persona(80, 120, 1, { r: C.rosa, largo: true, cara: "relajada", brazos: "arriba" }) + mochila(116, 118, C.menta) + calendario(130, 30, { dias: 0 }),
    "email": () => persona(56, 120, 1, { r: C.lila, largo: true, brazos: "mano" }) + laptop(110, 94) + sobre(140, 50) + flecha(124, 70, 136, 60, C.lila),
    "extension": () => calendario(40, 30, { t: "Vie", tam: 11 }) + flecha(92, 50, 118, 50) + calendario(124, 30, { t: "Lun", tam: 11 }) + relojArena(100, 92) + persona(160, 120, .7, { r: C.lila, largo: true, cara: "feliz", voltear: true }),
    "feedback": () => `<rect x="90" y="28" width="56" height="74" rx="3" ${F(C.blanco)} stroke="#d8c3d6" stroke-width="1.5"/><path d="M98 42 h40 M98 52 h40 M98 62 h30" ${T("#cca1c9", 1.3)}/>` + burbuja(122, 66, texto(140, 82, "✓ !", { tam: 9, c: C.acc }), { w: 36, h: 22 }) + persona(46, 120, .95, { r: C.tinta, p: P.gris, brazos: "mano" }),
    "meet-with": () => mesa(100, 60) + persona(54, 120, 1, { r: C.lila, largo: true, brazos: "mano" }) + persona(146, 120, 1, { r: C.tinta, p: P.gris, brazos: "mano", voltear: true }) + calendario(78, 16, { t: "Lun", tam: 10 }),
    "thanks-time": () => persona(70, 120, 1.05, { r: C.lila, largo: true, cara: "feliz", brazos: "mano" }) + corazon(104, 50, .8, C.rosa) + persona(150, 120, 1, { r: C.tinta, p: P.gris, cara: "feliz", voltear: true }) + reloj(150, 30, 4),
    // Gramática unidad 6 (make / do)
    "u6-mistake-a": () => hojaNota(130, 62, "✕", C.acc) + persona(64, 120, 1.05, { r: C.lila, largo: true, cara: "triste" }) + `<path d="M120 70 h20" ${T(C.acc, 2)}/>`,
    "u6-mistake-b": () => luna(170, 24) + mesa(120, 60) + libros(110, 90, 2) + checklist(146, 44, 3, 3) + persona(58, 120, 1, { r: C.lila, largo: true, brazos: "libro", cara: "feliz" }),
    "u6-decision-a": () => persona(100, 120, 1.1, { r: C.polar, p: P.pelo2, cara: "serio" }) + `<path d="M60 50 h-24 M140 50 h24" ${T(C.acc, 2)}/>` + texto(30, 46, "A", { tam: 12, c: C.tinta }) + texto(172, 46, "B", { tam: 12, c: C.tinta }) + texto(100, 32, "?", { tam: 16 }),
    "u6-decision-b": () => libros(140, 120, 5) + laptop(110, 100) + persona(56, 120, 1, { r: C.polar, p: P.pelo2, brazos: "libro" }) + `<circle cx="150" cy="54" r="10" ${F("none")} stroke="${"#4a4252"}" stroke-width="2.5"/><path d="M157 61 l8 8" ${T("#4a4252", 3)}/>`,
    "u6-dinner-a": () => `<rect x="94" y="96" width="60" height="6" rx="2" ${F(C.tinta)}/>` + olla(124, 96, true) + persona(56, 120, 1, { r: C.denim, p: P.pelo2, brazos: "mano", cara: "feliz" }),
    "u6-dinner-b": () => mesa(130, 54) + platos(124, 88) + persona(62, 120, 1, { r: C.denim, p: P.pelo2, brazos: "mano", cara: "serio" }),
    "u6-noise-a": () => estante(30, 52) + persona(100, 120, 1, { r: C.rosa, largo: true, cara: "sorpresa" }) + texto(130, 50, "!!", { tam: 16 }) + `<path d="M150 70 q8 10 0 20 M160 64 q12 16 0 32" ${T(C.acc, 2)}/>`,
    "u6-noise-b": () => mesa(100, 70) + libros(84, 90, 2) + `<rect x="104" y="84" width="22" height="6" ${F(C.blanco)} stroke="#d8c3d6"/>` + persona(44, 120, .9, { r: C.lila, largo: true, brazos: "mano" }) + persona(156, 120, .9, { r: C.menta, largo: true, p: P.rubio, brazos: "mano", voltear: true }),
    "u6-friends-a": () => persona(60, 120, .95, { r: C.lila, largo: true, cara: "feliz" }) + persona(100, 120, .95, { r: C.rosa, largo: true, p: P.rubio, cara: "feliz" }) + persona(140, 120, .95, { r: C.polar, p: P.pelo2, cara: "feliz" }) + corazon(80, 40, .9) + corazon(120, 40, .9),
    "u6-friends-b": () => hospital(140) + persona(64, 120, 1.05, { r: "#e6eef5", largo: true, cara: "feliz", brazos: "mano" }) + `<rect x="82" y="88" width="16" height="10" rx="1" ${F(C.polar)}/>`,
    // Diálogo unidad 6
    "dl-u6": () => puerta(30) + estante(150, 46) + mesa(100, 70) + libros(86, 90, 2) + laptop(116, 90) + persona(62, 120, .95, { r: C.lila, largo: true, brazos: "mano" }) + persona(146, 120, .95, { r: C.tinta, p: P.gris, cara: "feliz", voltear: true }),

    // ===== Unidad 7 · Trabajos, presentaciones y papers =====
    "slide": () => proyeccion(110, 26, `<rect x="84" y="34" width="52" height="5" rx="1" ${F(C.acc)}/>` + barras(88, 64, [8, 14, 20], [C.polar, C.lila, C.menta]) + `<path d="M126 46 h8 M126 52 h8 M126 58 h6" ${T("#cca1c9", 1.5)}/>`) + texto(110, 92, "1 / 12", { tam: 8, c: C.tinta }),
    "present": () => escenario() + proyeccion(130, 34, barras(116, 72, [10, 18, 26], C.denim)) + persona(58, 96, .9, { r: C.lila, largo: true, brazos: "saludo", cara: "feliz" }),
    "audience": () => escenario().replace(/<path[^>]*opacity=".85"\/>/, "") + [36, 68, 100, 132, 164].map((x, i) => persona(x, 128, .55, { r: [C.polar, C.lila, C.menta, C.rosa, C.sol][i], largo: i % 2 === 0, voltear: i > 2 })).join("") + persona(100, 92, .5, { r: C.acc, largo: true, brazos: "saludo" }),
    "rehearse": () => espejo(150, 30) + persona(70, 120, 1.05, { r: C.lila, largo: true, brazos: "saludo", cara: "serio" }) + reloj(30, 30, 9) + `<rect x="94" y="80" width="18" height="12" rx="1" ${F(C.sol)}/><path d="M97 85 h12" ${T(C.tinta, 1)}/>`,
    "qa": () => persona(150, 120, 1, { r: C.lila, largo: true, brazos: "mano", cara: "feliz", voltear: true }) + microfono(124, 100) + [36, 70].map((x, i) => persona(x, 120, .8, { r: [C.polar, C.menta][i], largo: i === 1, brazos: i === 0 ? "saludo" : undefined })).join("") + texto(54, 30, "?", { tam: 18, c: C.acc }) + texto(130, 36, "!", { tam: 14, c: "#4f9a74" }),
    "talk-about": () => proyeccion(140, 22, texto(140, 44, "Hoy:", { tam: 8, c: C.acc }) + mundo(140, 56, 8)) + persona(60, 120, 1.05, { r: C.lila, largo: true, brazos: "saludo", cara: "feliz" }),
    "first-of-all": () => proyeccion(140, 22, texto(140, 52, "1", { tam: 22, c: C.acc })) + persona(60, 120, 1.05, { r: C.lila, largo: true, brazos: "saludo" }) + `<path d="M76 54 l-2 -10" ${T(C.tinta, 2.5)}/>`,
    "move-on": () => proyeccion(92, 22, texto(92, 52, "2", { tam: 18, c: C.tinta })) + flecha(132, 45, 152, 45, C.lila) + `<rect x="156" y="26" width="32" height="38" rx="2" ${F(C.blanco)} stroke="#d8c3d6"/>` + texto(172, 51, "3", { tam: 14, c: C.acc }) + persona(40, 120, .85, { r: C.lila, largo: true, brazos: "mano" }),
    "sum-up": () => proyeccion(130, 22, checklist(130, 28, 3, 3)) + persona(52, 120, 1.05, { r: C.lila, largo: true, brazos: "saludo", cara: "feliz" }),
    "thanks-listening": () => escenario() + persona(100, 96, .9, { r: C.lila, largo: true, brazos: "arriba", cara: "feliz" }) + `<path d="M40 70 l-6 -6 M46 66 l2 -8 M156 66 l-2 -8 M162 70 l6 -6" ${T(C.sol, 2)}/>` + corazon(150, 44, .7, C.rosa),
    "paper": () => paperDoc(108, 66, "Ultrasound…") + persona(46, 120, .85, { r: C.lila, largo: true, brazos: "libro" }) + texto(160, 40, "pdf", { tam: 9, c: C.acc }),
    "abstract": () => paperDoc(80, 66) + `<rect x="58" y="40" width="44" height="30" rx="2" ${F(C.sol)} opacity=".45"/>` + lupa(140, 52) + texto(140, 88, "resumen", { tam: 8, c: C.tinta }),
    "author": () => paperDoc(130, 66, "") + `<path d="M114 50 h32" ${T(C.tinta, 1.5)}/>` + texto(130, 47, "Soto, A.", { tam: 7, c: C.tinta }) + persona(56, 120, 1.05, { r: C.polar, p: P.pelo2, cara: "feliz", brazos: "mano" }),
    "journal": () => `<rect x="72" y="22" width="60" height="80" rx="3" ${F(C.denim)}/><rect x="80" y="30" width="44" height="8" rx="1" ${F(C.blanco)}/>` + texto(102, 37, "Journal", { tam: 6, c: C.denim }) + texto(102, 72, "Vol. 12", { tam: 8, c: C.blanco }) + `<rect x="138" y="30" width="44" height="72" rx="3" ${F(C.lila)} opacity=".8"/><rect x="30" y="34" width="38" height="68" rx="3" ${F(C.polar)} opacity=".8"/>`,
    "peer-review": () => paperDoc(100, 64) + persona(40, 120, .8, { r: C.tinta, p: P.gris, cara: "serio" }) + persona(166, 120, .8, { r: C.menta, largo: true, cara: "serio", voltear: true }) + lupa(68, 46) + `<path d="M116 50 l6 6 l10 -12" ${T("#4f9a74", 2.5)}/>`,
    "introduction": () => paperDoc(100, 64) + `<rect x="78" y="54" width="44" height="12" rx="2" ${F("none")} stroke="${C.acc}" stroke-width="2"/>` + texto(100, 112, "1. Introducción", { tam: 8, c: C.acc }),
    "methods": () => matraz(70, 96) + microscopio(110, 96) + checklist(158, 30, 4, 2) + texto(110, 116, "¿Cómo?", { tam: 9, c: C.acc }),
    "results": () => barras(70, 96, [16, 28, 44, 34], [C.polar, C.lila, C.menta, C.rosa]) + lineaGraf(130, 96, true) + texto(100, 116, "Resultados", { tam: 9, c: C.acc }),
    "discussion": () => barras(30, 90, [14, 26, 36], C.denim) + persona(110, 120, .85, { r: C.lila, largo: true, brazos: "saludo" }) + persona(164, 120, .85, { r: C.polar, p: P.pelo2, voltear: true }) + burbuja(84, 10, ampolleta(102, 34), { w: 36, h: 34, izq: true }),
    "references": () => `<rect x="56" y="20" width="88" height="86" rx="2" ${F(C.blanco)} stroke="#d8c3d6" stroke-width="1.5"/>` + [0, 1, 2, 3, 4].map(i => texto(68, 38 + i * 15, `[${i + 1}]`, { tam: 7, c: C.acc }) + `<path d="M80 ${35 + i * 15} h54" ${T("#cca1c9", 1.3)}/>`).join(""),
    "research": () => libros(40, 120, 4) + persona(100, 120, 1, { r: C.lila, largo: true, brazos: "libro", cara: "serio" }) + lupa(150, 50) + paperDoc(160, 98).replace(/x="138"/, 'x="138"'),
    "data": () => `<rect x="56" y="26" width="90" height="66" rx="2" ${F(C.blanco)} stroke="#d8c3d6"/>` + [0, 1, 2, 3, 4].map(f => [0, 1, 2].map(c => `<rect x="${60 + c * 29}" y="${30 + f * 12}" width="25" height="8" rx="1" ${F(f === 0 ? C.denim : (f % 2 ? "#f1e8ee" : "#faf5f8"))}/>`).join("")).join("") + texto(101, 108, "12, 7, 31…", { tam: 9, c: C.tinta }),
    "survey": () => persona(56, 120, 1, { r: C.lila, largo: true, brazos: "mano" }) + `<rect x="92" y="26" width="58" height="76" rx="3" ${F(C.blanco)} stroke="#d8c3d6" stroke-width="1.5"/>` + [0, 1, 2].map(i => texto(106, 44 + i * 20, "○ ○ ●", { tam: 8, c: C.acc })).join("") + persona(172, 120, .8, { r: C.polar, p: P.pelo2, cara: "feliz", voltear: true }),
    "sample": () => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => `<circle cx="${40 + (i % 6) * 18}" cy="${46 + Math.floor(i / 6) * 22}" r="7" ${F([2, 5, 9].includes(i) ? C.acc : "#e2d6df")}/>`).join("") + flecha(146, 57, 164, 57, C.acc) + [0, 1, 2].map(i => `<circle cx="178" cy="${38 + i * 18}" r="7" ${F(C.acc)}/>`).join("") + texto(178, 102, "n = 3", { tam: 8, c: C.tinta }),
    "collect": () => papeles(150, 116, 6) + persona(70, 120, 1.05, { r: C.lila, largo: true, brazos: "mano", cara: "feliz" }) + [0, 1, 2].map(i => `<rect x="${104 + i * 10}" y="${50 - i * 12}" width="16" height="12" rx="1" ${F(C.blanco)} stroke="#d8c3d6" transform="rotate(${-10 + i * 12} ${112 + i * 10} ${56 - i * 12})"/>`).join("") + flecha(140, 40, 150, 90, C.lila),
    "draft": () => `<rect x="84" y="24" width="60" height="78" rx="2" ${F(C.blanco)} stroke="#d8c3d6" stroke-width="1.5"/><path d="M92 38 h44 M92 48 h30 M92 58 h44 M92 68 h20 M92 78 h40" ${T("#cca1c9", 1.3)}/><path d="M118 46 l8 4 M96 66 q10 -6 20 2" ${T(C.acc, 1.8)}/>` + texto(114, 18, "v1", { tam: 9, c: C.acc }) + persona(44, 120, .9, { r: C.lila, largo: true, brazos: "mano", cara: "serio" }),
    "cite": () => paperDoc(70, 64) + comillas(130, 50) + texto(150, 80, "(Soto, 2024)", { tam: 8, c: C.tinta }) + flecha(96, 64, 116, 64, C.lila),
    "proofread": () => `<rect x="70" y="24" width="64" height="78" rx="2" ${F(C.blanco)} stroke="#d8c3d6" stroke-width="1.5"/><path d="M78 38 h48 M78 50 h48 M78 62 h48 M78 74 h48 M78 86 h30" ${T("#cca1c9", 1.3)}/><circle cx="104" cy="50" r="7" ${F("none")} stroke="${C.acc}" stroke-width="1.8"/>` + lupa(146, 60) + texto(30, 52, "Teh → The", { tam: 7, c: C.acc }).replace(/x="30"/, 'x="36"'),
    "word-count": () => laptop(84, 98) + `<rect x="120" y="36" width="64" height="32" rx="5" ${F(C.tinta)}/>` + texto(152, 52, "1.487", { tam: 11, c: C.sol }) + texto(152, 63, "/ 1.500", { tam: 7, c: C.blanco }),
    "plagiarism": () => paperDoc(64, 64) + texto(100, 66, "=", { tam: 18, c: C.acc }) + paperDoc(136, 64) + tachado(100, 62, 30),
    "chart": () => barras(40, 100, [20, 34, 28, 50], [C.polar, C.lila, C.menta, C.rosa]) + `<circle cx="146" cy="68" r="28" ${F(C.polar)}/><path d="M146 68 V40 A28 28 0 0 1 172 78 Z" ${F(C.acc)}/><path d="M146 68 L172 78 A28 28 0 0 1 134 93 Z" ${F(C.sol)}/>`,
    "table": () => `<rect x="44" y="30" width="112" height="70" rx="2" ${F(C.blanco)} stroke="#d8c3d6"/>` + [0, 1, 2, 3].map(f => `<path d="M44 ${30 + (f + 1) * 14} h112" ${T("#d8c3d6", 1)}/>`).join("") + `<rect x="44" y="30" width="112" height="14" ${F(C.lila)}/><path d="M82 30 v70 M120 30 v70" ${T("#d8c3d6", 1)}/>` + texto(63, 41, "Grupo", { tam: 7, c: C.blanco }) + texto(101, 41, "n", { tam: 7, c: C.blanco }) + texto(138, 41, "%", { tam: 7, c: C.blanco }),
    "increase": () => lineaGraf(56, 100, true) + `<path d="M140 90 v-50 M130 52 l10 -14 l10 14" ${T("#4f9a74", 4)}/>` + texto(140, 108, "+40%", { tam: 10, c: "#4f9a74" }),
    "decrease": () => lineaGraf(56, 100, false) + `<path d="M140 40 v50 M130 78 l10 14 l10 -14" ${T(C.acc, 4)}/>` + texto(140, 108, "−15%", { tam: 10, c: C.acc }),
    "trend": () => `<path d="M30 100 h150" ${T(C.tinta, 1.2)}/>` + [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<circle cx="${40 + i * 18}" cy="${92 - i * 7 + (i % 2 ? 8 : -4)}" r="3" ${F(C.denim)}/>`).join("") + `<path d="M36 94 L172 40" ${T(C.acc, 2)} stroke-dasharray="5 4"/>`,
    "split-work": () => `<rect x="80" y="20" width="44" height="30" rx="3" ${F(C.sol)}/>` + texto(102, 39, "Trabajo", { tam: 7, c: C.tinta }) + flecha(90, 54, 50, 74, C.lila) + flecha(102, 54, 102, 74, C.lila) + flecha(114, 54, 154, 74, C.lila) + persona(44, 128, .6, { r: C.lila, largo: true }) + persona(102, 128, .6, { r: C.polar, p: P.pelo2 }) + persona(160, 128, .6, { r: C.menta, largo: true, p: P.rubio }),
    "meet-deadline": () => calendario(30, 26, { t: "Vie", tam: 11 }) + `<path d="M48 54 l6 6 l12 -14" ${T("#4f9a74", 3)}/>` + persona(120, 120, 1.05, { r: C.lila, largo: true, brazos: "arriba", cara: "feliz" }) + papeles(166, 120, 3),
    "keep-posted": () => persona(50, 120, 1, { r: C.lila, largo: true, brazos: "mano" }) + celular(82, 80) + `<path d="M94 64 q30 -24 60 0" ${T("#d8c3d6", 1.5)} stroke-dasharray="3 4"/>` + sobre(124, 44) + persona(160, 120, 1, { r: C.polar, p: P.pelo2, voltear: true, cara: "feliz" }),
    "same-page": () => persona(56, 120, 1, { r: C.lila, largo: true, cara: "feliz", brazos: "mano" }) + persona(144, 120, 1, { r: C.polar, p: P.pelo2, cara: "feliz", brazos: "mano", voltear: true }) + `<rect x="84" y="56" width="32" height="40" rx="2" ${F(C.blanco)} stroke="#d8c3d6" stroke-width="1.5"/><path d="M90 66 h20 M90 74 h20 M90 82 h14" ${T("#cca1c9", 1.3)}/>` + texto(100, 36, "✓ ✓", { tam: 11, c: "#4f9a74" }),
    "contribute": () => `<rect x="80" y="56" width="40" height="40" rx="4" ${F(C.lila)} opacity=".35"/>` + [0, 1, 2].map(i => `<rect x="${84 + i * 12}" y="${80 - i * 10}" width="10" height="${12 + i * 10}" rx="1" ${F([C.polar, C.menta, C.rosa][i])}/>`).join("") + persona(40, 120, .8, { r: C.polar, p: P.pelo2, brazos: "mano" }) + persona(160, 120, .8, { r: C.rosa, largo: true, brazos: "mano", voltear: true }) + persona(100, 52, .45, { r: C.menta, largo: true, cara: "feliz" }),
    "evidence": () => paperDoc(60, 64) + barras(110, 92, [14, 24, 36], C.denim) + lupa(160, 48) + texto(160, 76, "✓", { tam: 14, c: "#4f9a74" }),
    "support": () => `<rect x="70" y="24" width="60" height="22" rx="3" ${F(C.lila)}/>` + texto(100, 39, "Idea", { tam: 9, c: C.blanco }) + [76, 100, 124].map(x => `<rect x="${x - 4}" y="46" width="8" height="38" ${F(C.polar)}/>`).join("") + [72, 100, 128].map((x, i) => `<rect x="${x - 12}" y="86" width="24" height="16" rx="2" ${F([C.menta, C.sol, C.rosa][i])}/>`).join("") + texto(100, 116, "datos", { tam: 8, c: C.tinta }),
    "however": () => `<rect x="30" y="44" width="56" height="36" rx="5" ${F(C.menta)}/>` + texto(58, 67, "A ✓", { tam: 10, c: C.tinta }) + `<path d="M96 62 q8 -16 16 0" ${T(C.acc, 2.5)}/><path d="M108 58 l4 4 l4 -4" ${T(C.acc, 2.5)}/>` + `<rect x="120" y="44" width="56" height="36" rx="5" ${F(C.rosa)}/>` + texto(148, 67, "pero…", { tam: 10, c: C.tinta }),
    "therefore": () => `<rect x="30" y="44" width="56" height="36" rx="5" ${F(C.polar)}/>` + texto(58, 67, "causa", { tam: 9, c: C.tinta }) + flecha(92, 62, 118, 62, C.acc) + `<rect x="120" y="44" width="56" height="36" rx="5" ${F(C.sol)}/>` + texto(148, 67, "efecto", { tam: 9, c: C.tinta }),
    "other-hand": () => balanza(100, 100) + `<rect x="54" y="40" width="28" height="18" rx="3" ${F(C.menta)}/>` + texto(68, 53, "+", { tam: 12, c: C.tinta }) + `<rect x="118" y="40" width="28" height="18" rx="3" ${F(C.rosa)}/>` + texto(132, 53, "−", { tam: 12, c: C.tinta }),
    "revise": () => `<rect x="40" y="30" width="44" height="58" rx="2" ${F(C.blanco)} stroke="#d8c3d6"/><path d="M46 42 h32 M46 52 h32 M46 62 h24" ${T("#cca1c9", 1.2)}/><path d="M48 50 l26 6 M50 64 l20 -4" ${T(C.acc, 1.6)}/>` + texto(62, 100, "v1", { tam: 8, c: C.acc }) + flecha(92, 58, 112, 58, C.lila) + `<rect x="118" y="30" width="44" height="58" rx="2" ${F(C.blanco)} stroke="#d8c3d6"/><path d="M124 42 h32 M124 52 h32 M124 62 h32 M124 72 h20" ${T("#cca1c9", 1.2)}/>` + texto(140, 100, "v2", { tam: 8, c: "#4f9a74" }),
    "suggestion": () => persona(56, 120, 1, { r: C.tinta, p: P.gris, brazos: "saludo", cara: "feliz" }) + burbuja(78, 16, ampolleta(98, 40), { w: 40, h: 40, izq: true }) + persona(156, 120, 1, { r: C.lila, largo: true, voltear: true }),
    "strength": () => paperDoc(70, 64) + `<rect x="50" y="52" width="40" height="14" rx="2" ${F(C.menta)} opacity=".5"/>` + persona(146, 120, 1, { r: C.menta, largo: true, brazos: "arriba", cara: "feliz", voltear: true }) + pulgar(110, 40),
    "weakness": () => paperDoc(70, 64) + `<rect x="50" y="64" width="40" height="14" rx="2" ${F(C.rosa)} opacity=".55"/>` + persona(146, 120, 1, { r: C.lila, largo: true, cara: "serio", voltear: true }) + pulgar(110, 50, true),
    "point-out": () => pizarra(130, 24, "p < 0,05") + persona(56, 120, 1.05, { r: C.lila, largo: true, brazos: "saludo", cara: "serio" }) + `<ellipse cx="144" cy="45" rx="17" ry="10" ${F("none")} stroke="${C.sol}" stroke-width="2"/>` + flecha(84, 60, 104, 60, C.sol),
    // Gramática unidad 7 (presente perfecto / pasado simple)
    "u7-slides-a": () => lineaTiempo("hasta", 60) + laptop(120, 100) + `<path d="M110 88 l6 6 l12 -12" ${T("#4f9a74", 3)}/>` + persona(56, 120, .9, { r: C.lila, largo: true, cara: "relajada" }),
    "u7-slides-b": () => lineaTiempo("punto", 120, "ayer") + laptop(120, 100) + `<path d="M110 88 l6 6 l12 -12" ${T("#4f9a74", 3)}/>` + persona(56, 120, .9, { r: C.lila, largo: true, brazos: "mano" }) + luna(168, 60),
    "u7-ever-a": () => lineaTiempo("hasta", 30, "nacer") + escenario().replace(/<path[^>]*opacity=".85"\/>/, "") + persona(100, 96, .7, { r: C.polar, p: P.pelo2, brazos: "saludo" }) + texto(140, 66, "?", { tam: 18, c: C.acc }),
    "u7-ever-b": () => lineaTiempo("punto", 110, "sem. pasada") + escenario().replace(/<path[^>]*opacity=".85"\/>/, "") + persona(100, 96, .7, { r: C.polar, p: P.pelo2, brazos: "saludo" }) + texto(140, 66, "?", { tam: 18, c: C.acc }),
    "u7-papers-a": () => lineaTiempo("hasta", 40, "carrera") + paperDoc(108, 80) + paperDoc(118, 84) + paperDoc(128, 88) + persona(52, 120, .85, { r: C.lila, largo: true, cara: "feliz" }) + texto(174, 70, "×3", { tam: 12, c: C.acc }),
    "u7-papers-b": () => lineaTiempo("punto", 100, "2024") + paperDoc(124, 86) + persona(56, 120, .85, { r: C.lila, largo: true, cara: "feliz" }),
    "u7-data-a": () => lineaTiempo("hasta", 70) + `<rect x="100" y="60" width="64" height="44" rx="2" ${F(C.blanco)} stroke="#d8c3d6"/>` + [0, 1, 2].map(f => `<rect x="104" y="${64 + f * 13}" width="56" height="9" rx="1" ${F(f ? "#f1e8ee" : C.denim)}/>`).join("") + texto(176, 88, "✓", { tam: 16, c: "#4f9a74" }) + persona(56, 120, .9, { r: C.polar, p: P.pelo2, cara: "feliz" }),
    "u7-data-b": () => lineaTiempo("punto", 80, "marzo") + `<rect x="100" y="60" width="64" height="44" rx="2" ${F(C.blanco)} stroke="#d8c3d6"/>` + [0, 1, 2].map(f => `<rect x="104" y="${64 + f * 13}" width="56" height="9" rx="1" ${F(f ? "#f1e8ee" : C.denim)}/>`).join("") + persona(56, 120, .9, { r: C.polar, p: P.pelo2, brazos: "mano" }),
    "u7-known-a": () => lineaTiempo("hasta", 60, "2 años") + persona(80, 120, .85, { r: C.lila, largo: true, cara: "feliz" }) + persona(130, 120, .85, { r: C.polar, p: P.pelo2, cara: "feliz", voltear: true }) + corazon(105, 60, .7, C.rosa),
    "u7-known-b": () => lineaTiempo("punto", 60, "hace 2 años") + persona(80, 120, .85, { r: C.lila, largo: true, brazos: "mano", cara: "sorpresa" }) + persona(130, 120, .85, { r: C.polar, p: P.pelo2, brazos: "mano", cara: "feliz", voltear: true }) + texto(105, 62, "Hi!", { tam: 9, c: C.acc }),
    // Diálogo unidad 7
    "dl-u7": () => mesa(100, 70) + laptop(100, 90) + proyeccion(150, 14, barras(136, 52, [8, 16, 24], C.denim)) + persona(48, 120, .9, { r: C.polar, p: P.pelo2, brazos: "mano" }) + persona(152, 120, .9, { r: C.lila, largo: true, cara: "feliz", voltear: true }) + papeles(100, 120, 3),

    // ===== Unidad 8 · Laboratorio =====
    "beaker": () => mesa(100, 80) + vaso(100, 90, C.polar, 18) + texto(100, 34, "250 ml", { tam: 9, c: C.tinta }),
    "test-tube": () => `<rect x="62" y="80" width="76" height="10" rx="2" ${F(C.cafe)}/>` + [76, 100, 124].map((x, i) => tubo(x, 96, [C.rosa, C.menta, C.sol][i])).join(""),
    "pipette": () => pipeta(100, 70) + vaso(140, 110, C.menta, 12) + persona(52, 120, .85, { r: LAB, largo: true, brazos: "mano" }) + gota(100, 82),
    "microscope": () => mesa(100, 80) + microscopio(100, 90) + persona(160, 120, .85, { r: LAB, largo: true, voltear: true, cara: "serio" }),
    "gloves": () => guante(80, 100) + `<g transform="translate(240 0) scale(-1 1)">${guante(120, 100)}</g>`,
    "lab-coat": () => persona(100, 120, 1.15, { r: LAB, largo: true, cara: "feliz" }) + `<path d="M93 ${120 - 46} v46 M107 ${120 - 46} v46" ${T("#c8d3df", 1.5)}/><rect x="106" y="82" width="8" height="10" rx="1" ${F("none")} stroke="#c8d3df"/>`,
    "goggles": () => `<g transform="translate(-100 -50) scale(2)">${antiparras(100, 50)}</g>`,
    "wear": () => persona(90, 120, 1.15, { r: LAB, largo: true, cara: "feliz", brazos: "arriba" }) + antiparras(90, 56).replace(/x="(\d+)" y="49"/, 'x="$1" y="49"') + guante(140, 104),
    "hazard": () => peligro(100, 56, "!") + `<path d="M60 96 h80" ${T(C.acc, 4)} stroke-dasharray="10 6"/>` + tubo(150, 96, "#9cc98a"),
    "spill": () => mesa(100, 80) + tubo(80, 88, C.polar, 75) + mancha(118, 90) + persona(164, 120, .8, { r: LAB, largo: true, cara: "sorpresa", voltear: true }),
    "measure": () => probeta(100, 100, C.menta, 30) + `<path d="M84 70 h-12" ${T(C.acc, 2)}/>` + persona(160, 120, .85, { r: LAB, largo: true, cara: "serio", voltear: true }),
    "volume": () => probeta(76, 100, C.polar, 18) + probeta(124, 100, C.polar, 40) + texto(76, 116, "10 ml", { tam: 8, c: C.tinta }) + texto(124, 116, "30 ml", { tam: 8, c: C.tinta }),
    "weight": () => pesa2(100, 100, "12.5 g") + `<circle cx="96" cy="76" r="6" ${F(C.sol)}/>` + texto(100, 46, "g", { tam: 16, c: C.acc }),
    "temperature": () => termometro(100, 100, 34) + texto(132, 60, "37 °C", { tam: 11, c: C.acc }),
    "accurate": () => diana(80, 60) + `<path d="M120 60 l-36 0" ${T(C.tinta, 2)}/><path d="M84 60 l8 -4 M84 60 l8 4" ${T(C.tinta, 2)}/>` + pesa2(150, 106, "5.00") + texto(150, 80, "✓", { tam: 14, c: "#4f9a74" }),
    "step": () => [0, 1, 2].map(i => `<circle cx="${50 + i * 50}" cy="64" r="16" ${F(i === 1 ? C.acc : C.lila)}/>` + texto(50 + i * 50, 70, String(i + 1), { tam: 14, c: C.blanco })).join("") + flecha(68, 64, 82, 64) + flecha(118, 64, 132, 64),
    "mix": () => vaso(100, 100, C.lila, 20) + `<path d="M104 60 l-8 36" ${T("#b8c7d6", 3)}/><path d="M86 70 q14 -10 28 0" ${T(C.acc, 1.8)}/><path d="M112 66 l4 4 l-5 2" ${T(C.acc, 1.8)}/>` + persona(160, 120, .85, { r: LAB, largo: true, brazos: "mano", voltear: true }),
    "heat": () => mechero(100, 110) + `<path d="M80 64 h40" ${T("#8b8595", 2)}/>` + vaso(100, 62, C.polar, 16) + `<path d="M92 28 q-4 -6 0 -12 M100 26 q-4 -6 0 -12 M108 28 q-4 -6 0 -12" ${T("#b8c7d6", 1.5)}/>`,
    "add": () => tubo(84, 64, C.rosa, 40) + gota(100, 74, C.rosa) + vaso(110, 110, C.polar, 14) + texto(150, 80, "+", { tam: 20, c: C.acc }),
    "rinse": () => llave(100, 40) + `<path d="M104 52 v24" ${T(C.polar, 3)} stroke-dasharray="4 3"/>` + vaso(104, 104, "#dfeef8", 8) + persona(160, 120, .8, { r: LAB, largo: true, brazos: "mano", voltear: true }),
    "make-sure": () => checklist(130, 30, 4, 4) + persona(56, 120, 1.05, { r: LAB, largo: true, brazos: "saludo", cara: "serio" }) + lupa(170, 92),
    "careful-not": () => mesa(110, 80) + vaso(96, 90, C.polar, 18) + tubo(130, 90, C.rosa) + persona(46, 120, 1, { r: LAB, largo: true, cara: "sorpresa", brazos: "saludo" }) + peligro(170, 40),
    "dont-touch": () => mechero(130, 104) + tachado(80, 60, 18) + guante(80, 72, "#f3c6a8") + persona(176, 120, .7, { r: LAB, largo: true, voltear: true }),
    "wait-until": () => mechero(80, 108) + vaso(80, 62, C.polar, 16) + relojArena(140, 70) + persona(176, 120, .7, { r: LAB, largo: true, cara: "relajada", voltear: true }),
    "label": () => tubo(80, 100, C.menta) + `<rect x="86" y="74" width="34" height="14" rx="2" ${F(C.blanco)} stroke="#d8c3d6"/>` + texto(103, 84, "A-01", { tam: 7, c: C.acc }) + persona(160, 120, .9, { r: LAB, largo: true, brazos: "mano", voltear: true }),
    "record": () => `<rect x="94" y="40" width="50" height="60" rx="3" ${F(C.sol)} opacity=".35"/><path d="M100 54 h38 M100 64 h38 M100 74 h30 M100 84 h36" ${T(C.tinta, 1.2)}/><path d="M136 80 l12 -18" ${T("#d9a95b", 3)}/>` + persona(56, 120, 1, { r: LAB, largo: true, brazos: "mano" }),
    "observation": () => microscopio(124, 98) + persona(70, 120, 1, { r: LAB, largo: true, cara: "sorpresa" }) + burbuja(140, 10, celula(162, 32, 10), { w: 46, h: 40 }),
    "error": () => pesa2(100, 104, "9.1") + texto(100, 70, "✕", { tam: 20, c: C.acc }) + texto(150, 60, "10?", { tam: 11, c: C.tinta }) + persona(40, 120, .8, { r: LAB, largo: true, cara: "triste" }),
    "repeat": () => tubo(84, 96, C.rosa) + tubo(116, 96, C.rosa) + `<path d="M150 46 a16 16 0 1 1 -5 12" ${T(C.acc, 2.5)}/><path d="M143 44 l3 8 l8 -3" ${T(C.acc, 2.5)}/>` + texto(100, 30, "×2", { tam: 12, c: C.acc }),
    "outcome": () => vaso(60, 96, C.polar, 14) + flecha(80, 76, 108, 76) + vaso(134, 96, "#c99ad8", 22) + estrellas([[160, 40, 10]]),
    "solution": () => vaso(76, 96, C.polar, 18) + texto(116, 72, "+", { tam: 16 }) + `<circle cx="140" cy="68" r="2.5" ${F(C.tinta)}/><circle cx="148" cy="72" r="2.5" ${F(C.tinta)}/>` + texto(76, 114, "agua + sal", { tam: 8, c: C.tinta }),
    "mixture": () => vaso(100, 100, "#efe2c8", 24) + [[92, 86], [104, 82], [110, 90], [96, 92]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5" ${F(C.cafe)}/>`).join("") + `<rect x="98" y="88" width="5" height="5" ${F(C.menta)}/>`,
    "liquid": () => vaso(80, 100, C.polar, 22) + gota(130, 64) + gota(144, 84) + gota(124, 96),
    "solid": () => [0, 1, 2].map(i => `<rect x="${70 + i * 22}" y="${80 - (i === 1 ? 20 : 0)}" width="20" height="20" rx="2" ${F("#cfe8f3")} stroke="#8fb8d0" stroke-width="1.5"/>`).join("") + `<path d="M70 100 h66" ${T(C.tinta, 1.5)}/>`,
    "gas": () => vaso(80, 110, C.polar, 10) + [[80, 64, 6], [96, 50, 8], [74, 40, 5], [112, 34, 7], [92, 24, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" ${F("none")} stroke="#b8c7d6" stroke-width="1.5"/>`).join(""),
    "cell": () => celula(100, 64, 34),
    "tissue": () => [0, 1, 2, 3, 4, 5, 6, 7].map(i => celula(56 + (i % 4) * 30, 50 + Math.floor(i / 4) * 30 + (i % 2) * 4, 14)).join(""),
    "bacteria": () => bacteria(80, 60, 20) + bacteria(110, 50, -30) + bacteria(130, 78, 10) + bacteria(94, 86, 60) + lupa(150, 50).replace(/fill-opacity=".5"/, 'fill-opacity="0"'),
    "culture": () => petri(100, 80) + petri(150, 96, "#9cc98a") + etiqueta(60, 50, "C-3"),
    "grow": () => petri(52, 90) + flecha(76, 86, 92, 86) + `<ellipse cx="130" cy="90" rx="20" ry="8" ${VID}/>` + [[-8, 0], [0, -2], [6, 2], [-3, 3], [9, -2], [-12, 1], [3, -4]].map(([dx, dy]) => `<circle cx="${130 + dx}" cy="${90 + dy}" r="3" ${F(C.sol)}/>`).join("") + lineaGraf(140, 56, true).replace(/M140 56 v-34 M140 56 h50/, ""),
    "broken": () => `<path d="M76 70 h24 v28 q0 2 -2 2 h-20 q-2 0 -2 -2 z" ${VID}/><path d="M86 70 l4 10 l-6 8 l6 12" ${T(C.acc, 2)}/>` + `<path d="M118 96 l8 -6 l4 8 z M134 100 l6 -4 l2 6 z" ${VID}/>` + persona(170, 120, .7, { r: LAB, largo: true, cara: "triste", voltear: true }),
    "leak": () => tubo(100, 70, C.polar) + gota(102, 82) + gota(102, 96) + mancha(108, 112, C.polar),
    "contaminate": () => petri(90, 90) + bacteria(76, 66, 30, "#a7a2b0") + bacteria(108, 60, -20, "#a7a2b0") + flecha(130, 44, 104, 80, C.acc) + texto(150, 40, "✕", { tam: 14, c: C.acc }),
    "calibrate": () => pesa2(100, 104, "0.00") + `<path d="M140 60 a12 12 0 1 1 -4 9" ${T(C.denim, 2.5)}/>` + texto(100, 60, "0", { tam: 18, c: C.acc }) + persona(40, 120, .8, { r: LAB, largo: true, brazos: "mano" }),
    "out-of-order": () => microscopio(100, 100) + `<rect x="114" y="62" width="56" height="22" rx="3" ${F(C.acc)}/>` + texto(142, 77, "NO USAR", { tam: 8, c: C.blanco }) + `<path d="M116 62 l-10 -10 M168 62 l10 -10" ${T(C.tinta, 1.5)}/>`,
    "lab-report": () => paperDoc(100, 64, "Informe") + matraz(150, 106) + persona(40, 120, .8, { r: LAB, largo: true, brazos: "libro" }),
    "aim": () => diana(100, 62) + flecha(160, 30, 108, 58, C.acc) + texto(100, 112, "Objetivo", { tam: 9, c: C.tinta }),
    "hypothesis": () => persona(60, 120, 1.05, { r: LAB, largo: true, cara: "serio" }) + burbuja(84, 14, texto(118, 40, "Si A → B", { tam: 9, c: C.acc }), { w: 66, h: 36, izq: true }) + matraz(160, 116),
    "conclusion": () => paperDoc(100, 64) + `<rect x="80" y="74" width="40" height="12" rx="2" ${F(C.menta)} opacity=".6"/>` + texto(150, 60, "✓", { tam: 18, c: "#4f9a74" }),
    "compare": () => vaso(60, 100, C.polar, 14) + texto(100, 74, "vs", { tam: 12, c: C.acc }) + vaso(140, 100, C.polar, 26) + balanza(100, 50).replace(/<path/, `<path opacity="0"`).slice(0, 0),
    // Gramática unidad 8 (have to / don't have to)
    "u8-goggles-a": () => obligatorio(160, 40, `<g transform="translate(64 16) scale(.6)">${antiparras(160, 40).replace(/#4a4252/g, "#fff")}</g>`) + persona(80, 120, 1.05, { r: LAB, largo: true, cara: "serio" }) + antiparras(80, 56),
    "u8-goggles-b": () => opcional(160, 40) + `<g opacity=".5">${delantal(160, 42)}</g>` + persona(80, 120, 1.05, { r: C.lila, largo: true, cara: "relajada" }) + encogida(80, 80),
    "u8-label-a": () => obligatorio(170, 34, `<rect x="161" y="28" width="18" height="12" rx="2" ${F(C.blanco)}/>`) + [60, 84, 108].map(x => tubo(x, 110, C.menta) + `<rect x="${x - 6}" y="88" width="12" height="7" ${F(C.blanco)} stroke="#d8c3d6"/>`).join("") + persona(150, 120, .8, { r: LAB, largo: true, brazos: "mano", voltear: true }),
    "u8-label-b": () => opcional(170, 34) + `<g opacity=".4">${tubo(170, 46, C.rosa)}</g>` + `<path d="M50 40 a12 12 0 1 1 -4 9" ${T("#b9adb8", 2)} stroke-dasharray="3 3"/>` + texto(84, 50, "✓ ok", { tam: 10, c: "#4f9a74" }) + persona(110, 120, 1, { r: LAB, largo: true, cara: "relajada" }),
    "u8-report-a": () => obligatorio(166, 34, texto(166, 39, "HOY", { tam: 8, c: C.blanco })) + paperDoc(110, 76) + persona(54, 120, 1, { r: C.rosa, largo: true, brazos: "mano", cara: "serio" }),
    "u8-report-b": () => opcional(166, 34) + texto(166, 38, "Sáb", { tam: 8, c: "#b9adb8" }) + persona(80, 120, 1.05, { r: C.rosa, largo: true, cara: "relajada", brazos: "arriba" }) + sol(30, 26) + encogida(80, 78),
    "u8-hands-a": () => obligatorio(166, 34, `<path d="M158 34 q8 -10 16 0" ${T(C.blanco, 2.5)}/>` + gota(166, 44, C.blanco)) + llave(126, 60) + `<path d="M130 72 v20" ${T(C.polar, 3)} stroke-dasharray="3 3"/><rect x="112" y="94" width="34" height="8" rx="3" ${F("#d6d1db")}/>` + persona(70, 120, 1, { r: LAB, largo: true, brazos: "mano" }),
    "u8-hands-b": () => opcional(166, 34) + `<g opacity=".4">${guante(166, 46)}</g>` + `<rect x="40" y="70" width="40" height="30" rx="3" ${F(C.polar)}/>` + texto(60, 89, "Guantes", { tam: 7, c: C.tinta }) + persona(120, 120, 1, { r: LAB, largo: true, cara: "feliz" }),
    "u8-scale-a": () => obligatorio(166, 34, texto(166, 39, "0", { tam: 14, c: C.blanco })) + pesa2(90, 104, "0.00") + persona(40, 120, .8, { r: LAB, brazos: "mano" }) + persona(140, 120, .8, { r: LAB, largo: true, brazos: "mano", voltear: true }),
    "u8-scale-b": () => opcional(166, 34) + `<g opacity=".4">${microscopio(166, 50)}</g>` + persona(60, 120, .9, { r: LAB, cara: "relajada" }) + persona(110, 120, .9, { r: LAB, largo: true, cara: "relajada" }) + encogida(85, 84),
    // Diálogo unidad 8
    "dl-u8": () => mesa(100, 70) + microscopio(80, 90) + vaso(116, 90, C.polar, 14) + antiparras(156, 30) + persona(40, 120, .9, { r: LAB, p: P.pelo2, brazos: "saludo", cara: "feliz" }) + persona(164, 120, .9, { r: C.lila, largo: true, cara: "sorpresa", voltear: true }),

    // ===== Unidad 9 · Anatomía =====
    "head": () => cuerpo(100, 10, .95, "head"),
    "skull": () => craneo(100, 62, 2.2),
    "brain": () => cerebro(100, 62, 2),
    "jaw": () => craneo(100, 56, 2).replace(/<path d="M-6 14 v4/, `<path d="M-12 12 q12 10 24 0" stroke="${C.acc}" stroke-width="3" fill="none"/><path d="M-6 14 v4`),
    "neck": () => cuerpo(100, 10, .95, "neck"),
    "chest": () => cuerpo(100, 10, .95, "chest"),
    "ribs": () => costillas(100, 62),
    "spine": () => columna(100, 64) + cuerpo(150, 20, .7, "", `<path d="M0 26 v40" ${T(C.acc, 3)}/>`),
    "shoulder": () => cuerpo(100, 10, .95, "shoulder"),
    "hip": () => cuerpo(100, 10, .95, "hip"),
    "arm": () => cuerpo(100, 10, .95, "arm"),
    "elbow": () => cuerpo(100, 10, .95, "elbow"),
    "wrist": () => cuerpo(100, 10, .95, "wrist"),
    "knee": () => cuerpo(100, 10, .95, "knee"),
    "ankle": () => cuerpo(100, 10, .95, "ankle"),
    "heart": () => corazonOrg(100, 66, 2.2),
    "lungs": () => pulmones(100, 64, 2),
    "liver": () => higado(100, 64, 2.3),
    "kidneys": () => rinon(76, 64, 1.8) + rinon(124, 64, 1.8, true) + `<path d="M80 88 q6 14 20 20 M120 88 q-6 14 -20 20" ${T("#e6c1c9", 2)}/>`,
    "stomach": () => estomago(100, 64, 2.2),
    "nervous-sys": () => cuerpo(100, 10, .95, "", `<circle cx="0" cy="12" r="6" ${F("#f2b6c6")}/><path d="M0 18 v48 M0 30 L-22 50 M0 30 L22 50 M0 66 L-8 106 M0 66 L8 106 M0 44 l-10 6 M0 44 l10 6" ${T("#e0b13d", 1.6)}/>`),
    "circulatory-sys": () => cuerpo(100, 10, .95, "", `<path d="M-2 36 C-10 40 -18 50 -24 70 M2 36 C10 40 18 50 24 70 M-2 38 L-7 106 M2 38 L7 106 M0 36 v-24" ${T(ROJO, 1.6)}/><path d="M-4 40 L-9 106 M4 40 L9 106" ${T(AZUL, 1.2)}/>` + corazonOrg(0, 36, .3)),
    "respiratory-sys": () => cuerpo(100, 10, .95, "", pulmones(0, 42, .55) + `<path d="M0 16 v10" ${T("#d8a7b8", 2)}/>`),
    "digestive-sys": () => cuerpo(100, 10, .95, "", estomago(2, 46, .4) + `<path d="M-8 54 q-4 8 4 8 q10 0 10 6 q-2 6 -10 4" ${T("#e89aa8", 2.5)}/><path d="M0 18 v20" ${T("#e89aa8", 1.5)}/>`),
    "immune-sys": () => `<path d="M100 28 l34 12 v24 q0 30 -34 44 q-34 -14 -34 -44 v-24 z" ${F(C.menta)}/>` + bacteria(52, 40, 20, "#a7a2b0") + bacteria(150, 100, -30, "#a7a2b0") + texto(100, 80, "+", { tam: 26, c: C.blanco }),
    "muscle": () => `<path d="M30 96 H112" ${T("#e8b7a0", 18)}/><path d="M112 100 V44" ${T("#e8b7a0", 16)}/><circle cx="112" cy="38" r="11" ${F("#e8b7a0")}/><ellipse cx="78" cy="84" rx="26" ry="14" ${F("#e58c8a")}/><path d="M60 84 q18 -8 36 0" ${T("#c96a6a", 1.5)}/>` + estrellas([[80, 52, 8]]),
    "bone": () => huesoT(100, 64, 80, -20),
    "joint": () => huesoT(70, 44, 40, 40) + huesoT(124, 84, 40, 40) + `<circle cx="97" cy="64" r="12" ${F("none")} stroke="${C.acc}" stroke-width="2"/>`,
    "tendon": () => huesoT(70, 70, 50, 0) + `<path d="M40 60 q30 -10 60 -2" ${F("none")} stroke="#e58c8a" stroke-width="12"/><path d="M100 58 q20 2 40 12" ${T("#f6ead6", 4)}/>` + `<circle cx="146" cy="72" r="8" ${F("#f6f0e6")} stroke="#d9cbb8"/>`,
    "stretch": () => persona(100, 120, 1.1, { r: C.menta, largo: true, brazos: "arriba", cara: "relajada" }) + `<path d="M70 30 l-6 -6 M130 30 l6 -6" ${T(C.acc, 2)}/>`,
    "blood": () => gotaS(80, 60, 2) + vaso2(140, 70, 14, 0, ROJO).replace(/<circle cx="140" cy="70" r="14"[^>]*\/>/, `<ellipse cx="140" cy="70" rx="14" ry="10" ${F(ROJO)}/>`).replace(/<circle[^>]*r="14"[^>]*\/>$/, "") + `<ellipse cx="140" cy="70" rx="5" ry="3" fill="#a53f58"/>`,
    "vein": () => vaso2(100, 64, 30, 4, AZUL) + texto(100, 112, "vena", { tam: 9, c: AZUL }),
    "artery": () => vaso2(100, 64, 30, 10, ROJO) + texto(100, 112, "arteria", { tam: 9, c: ROJO }),
    "blood-pressure": () => persona(60, 120, 1, { r: C.lila, largo: true }) + `<rect x="74" y="72" width="18" height="12" rx="2" ${F("#4a4252")}/>` + `<path d="M92 78 q14 0 20 -12" ${T("#4a4252", 2)}/><rect x="112" y="40" width="50" height="34" rx="4" ${F(C.tinta)}/>` + texto(137, 56, "120/80", { tam: 9, c: C.menta }) + texto(137, 68, "mmHg", { tam: 6, c: C.blanco }),
    "heart-rate": () => monitor(100, 56).replace(/<rect x="97"[^>]*\/>/, "") + corazonOrg(150, 96, .6) + texto(100, 100, "72 lpm", { tam: 10, c: C.acc }),
    "pain": () => persona(100, 120, 1.1, { r: C.lila, largo: true, cara: "triste", brazos: "mano" }) + `<path d="M118 84 l8 -4 l-2 6 l8 -2" ${T(C.acc, 2)}/>` + `<path d="M128 74 l6 -6 M134 84 l8 0 M130 94 l6 6" ${T(C.acc, 2)}/>`,
    "hurt": () => persona(80, 120, 1.05, { r: C.polar, p: P.pelo2, cara: "triste" }) + cuerpo(150, 20, .7, "knee") + curita(146, 86),
    "dizzy": () => persona(100, 120, 1.1, { r: C.lila, largo: true, cara: "serio" }) + `<path d="M84 28 a16 6 0 1 0 32 0 a16 6 0 1 0 -32 0" ${T(C.acc, 1.5)}/>` + estrellas([[78, 22, 6], [122, 20, 6]]),
    "swollen": () => cuerpo(80, 10, .95, "", `<ellipse cx="-8" cy="106" rx="10" ry="8" ${F("#e9a2a8")}/>`) + texto(140, 96, "!", { tam: 20, c: C.acc }) + `<path d="M116 104 q8 -4 12 0" ${T(C.acc, 2)}/>`,
    "fever": () => persona(80, 120, 1.05, { r: C.lila, largo: true, cara: "triste" }) + sudor(98, 52) + termometro(150, 104, 40) + texto(150, 40, "39°", { tam: 11, c: C.acc }),
    "patient": () => `<rect x="30" y="88" width="140" height="14" rx="4" ${F(C.polar)}/><rect x="36" y="78" width="30" height="12" rx="5" ${F(C.blanco)}/>` + persona(60, 100, .55, { r: C.lila, largo: true, cara: "relajada" }).replace(/^/, "") + doctora(150, 120, .9, { voltear: true }),
    "appointment": () => calendario(30, 20, { t: "10:30", tam: 10 }) + hospital(140) + persona(90, 120, .9, { r: C.lila, largo: true }),
    "examine": () => doctora(140, 120, 1, { voltear: true, brazos: "mano" }) + persona(64, 120, 1, { r: C.lila, largo: true, cara: "serio" }),
    "diagnosis": () => doctora(56, 120, 1, { brazos: "mano", cara: "serio" }) + `<rect x="100" y="30" width="50" height="66" rx="3" ${F(C.blanco)} stroke="#d8c3d6" stroke-width="1.5"/><rect x="114" y="24" width="22" height="8" rx="2" ${F("#a7a2b0")}/>` + texto(125, 52, "Dx:", { tam: 9, c: C.acc }) + `<path d="M108 62 h34 M108 72 h34 M108 82 h24" ${T("#cca1c9", 1.2)}/>`,
    "prescription": () => receta(120, 64) + persona(56, 120, 1, { r: LAB, largo: true, brazos: "mano" }) + `<rect x="152" y="86" width="16" height="24" rx="3" ${F(C.acc)}/><rect x="150" y="82" width="20" height="6" rx="2" ${F(C.blanco)}/>`,
    "left-side": () => cuerpo(100, 10, .95, "", `<rect x="-30" y="0" width="30" height="112" fill="${C.acc}" opacity=".18"/>`) + flecha(60, 60, 40, 60, C.acc) + texto(36, 80, "L", { tam: 12, c: C.acc }),
    "upper": () => cuerpo(100, 10, .95, "upper"),
    "lower": () => cuerpo(100, 10, .95, "lower"),
    "inside": () => cuerpo(100, 10, .95, "", corazonOrg(-3, 38, .32) + pulmones(0, 40, .5).replace(/f1a9bd/g, "f1a9bd") ) + lupa(150, 46),
    "between": () => huesoT(60, 64, 30, 90) + `<circle cx="100" cy="64" r="12" ${F(C.acc)} opacity=".5"/>` + huesoT(140, 64, 30, 90) + flecha(100, 100, 100, 82, C.acc),
    // Gramática unidad 9 (comparativo / superlativo)
    "u9-femur-a": () => huesoT(60, 56, 70, 90) + mayor(100, 64) + huesoT(140, 64, 46, 90) + texto(60, 116, "fémur", { tam: 8, c: C.tinta }) + texto(140, 116, "húmero", { tam: 8, c: C.tinta }),
    "u9-femur-b": () => cuerpo(70, 10, .95, "", `<path d="M-7 68 L-8 90" ${T(C.acc, 8)}/>`) + numUno(150, 40) + huesoT(150, 84, 46, 90),
    "u9-liver-a": () => corazonOrg(60, 64, 1.1) + texto(100, 64, "&lt;", { tam: 18, c: C.acc }) + higado(146, 64, 1.5),
    "u9-liver-b": () => higado(100, 70, 2) + numUno(100, 26) + corazonOrg(40, 104, .6) + rinon(160, 104, .8) + estomago(170, 60, .6),
    "u9-artery-a": () => vaso2(60, 64, 24, 9, ROJO) + mayor(100, 64) + vaso2(140, 64, 24, 3, AZUL),
    "u9-artery-b": () => vaso2(100, 72, 30, 10, ROJO) + numUno(100, 26) + vaso2(36, 100, 10, 4, ROJO) + vaso2(164, 100, 12, 4, ROJO) + vaso2(160, 50, 8, 3, ROJO),
    "u9-hard-a": () => calendario(24, 22, { t: "Ayer", tam: 9 }) + texto(52, 96, "😐", { tam: 1 }).slice(0, 0) + persona(56, 120, .7, { r: C.menta, largo: true, cara: "relajada" }) + texto(104, 70, "&lt;", { tam: 18, c: C.acc }) + persona(150, 120, .8, { r: C.menta, largo: true, cara: "serio" }) + sudor(160, 74) + calendario(128, 22, { t: "Hoy", tam: 9 }),
    "u9-hard-b": () => [0, 1, 2, 3, 4].map(i => `<rect x="${30 + i * 30}" y="${100 - [14, 22, 18, 50, 26][i]}" width="20" height="${[14, 22, 18, 50, 26][i]}" rx="2" ${F(i === 3 ? C.acc : C.lila)}/>` + texto(40 + i * 30, 112, ["L", "M", "M", "J", "V"][i], { tam: 8, c: C.tinta })).join("") + numUno(130, 34),
    "u9-skin-a": () => balanza(100, 100).replace(/rotate\([^)]*\)/, "rotate(-8 100 70)") + `<rect x="50" y="60" width="34" height="16" rx="4" ${F("#e9c7b0")}/>` + cerebro(136, 48, .8) + texto(100, 30, "piel > cerebro", { tam: 8, c: C.tinta }),
    "u9-skin-b": () => cuerpo(100, 12, .9, "", `<g transform="scale(1)"><circle cx="0" cy="12" r="10.5" fill="none" stroke="${C.acc}" stroke-width="1.5"/><path d="M-16.5 28 Q0 23.5 16.5 28 L13.5 68.5 H-13.5 Z" fill="none" stroke="${C.acc}" stroke-width="1.5"/></g>`) + numUno(160, 40) + texto(160, 70, "kg", { tam: 12, c: C.acc }),
    // Diálogo unidad 9
    "dl-u9": () => hospital(170).replace(/<rect/, '<rect opacity=".9"') + doctora(120, 120, .95, { voltear: true, cara: "feliz", brazos: "mano" }) + persona(56, 120, .95, { r: C.lila, largo: true, cara: "serio" }),

    // ===== Unidad 10 · Electrónica y equipos médicos =====
    "voltage": () => bateria(70, 70, 1.4) + texto(136, 62, "9 V", { tam: 18, c: C.acc }) + rayo(136, 94, .8),
    "current": () => `<rect x="40" y="40" width="120" height="56" rx="6" ${F("none")} stroke="${COBRE}" stroke-width="4"/>` + [[70, 40, 0], [130, 40, 0], [160, 68, 90], [100, 96, 180], [40, 68, 270]].map(([x, y, r]) => `<path d="M${x - 5} ${y - 5} l6 5 l-6 5" ${T(C.sol, 3)} transform="rotate(${r} ${x} ${y})"/>`).join("") + texto(100, 74, "A", { tam: 16, c: C.acc }),
    "resistance": () => resistor(100, 60) + texto(100, 92, "Ω", { tam: 20, c: C.acc }),
    "circuit": () => `<rect x="40" y="36" width="120" height="64" rx="4" ${F("none")} stroke="${COBRE}" stroke-width="3"/>` + bateria(40, 68, .6) + led(160, 50, C.acc, true).replace(/<path d="M157[^>]*\/>/, "") + interruptor(100, 100, true).replace(/height="40"/, 'height="24"').replace(/y="80"/, 'y="88"'),
    "battery": () => bateria(100, 66, 1.7),
    "wire": () => `<path d="M30 80 q40 -50 70 -10 t70 -20" ${T(C.acc, 6)}/><path d="M170 50 h12" ${T(COBRE, 3)}/><path d="M30 80 l-10 4" ${T(COBRE, 3)}/>`,
    "switch": () => interruptor(70, 64, false) + flecha(94, 64, 110, 64, C.lila) + interruptor(134, 64, true) + texto(70, 104, "OFF", { tam: 8, c: C.tinta }) + texto(134, 104, "ON", { tam: 8, c: "#4f9a74" }),
    "sensor": () => chip(100, 70, 1.2).replace(/<circle cx="-12"[^>]*\/>/, `<circle cx="0" cy="0" r="7" fill="#7fa8e6"/>`) + `<path d="M124 54 q8 16 0 32 M132 46 q14 24 0 48" ${T(C.acc, 2)}/>`,
    "resistor": () => resistor(100, 64, -10),
    "led": () => led(76, 80, C.acc, true) + led(124, 80, C.menta, true),
    "multimeter": () => multimetro(100, 70),
    "soldering-iron": () => cautin(100, 60) + `<rect x="40" y="88" width="120" height="16" rx="2" ${F("#6b9a6b")}/>` + [60, 80, 100, 120, 140].map(x => `<circle cx="${x}" cy="96" r="3" ${F("#e7cfa3")}/>`).join(""),
    "screwdriver": () => destornillador(110, 64, -25) + `<circle cx="140" cy="94" r="7" ${F(GRIS)}/><path d="M136 94 h8" ${T(C.blanco, 1.5)}/>`,
    "plug-in": () => enchufe(140, 60) + clavija(108, 66, 90) + flecha(80, 40, 114, 50, "#4f9a74"),
    "unplug": () => enchufe(150, 60) + clavija(96, 66, 90) + flecha(110, 40, 76, 40, C.acc),
    "signal": () => onda(30, 64, 140, "", C.denim) + `<path d="M30 92 h140" ${T(C.tinta, 1)}/>`,
    "noise": () => onda(30, 64, 140, "ruido", "#a7a2b0"),
    "filter": () => onda(20, 64, 56, "ruido", "#a7a2b0") + `<rect x="82" y="44" width="36" height="40" rx="4" ${F(C.lila)}/>` + texto(100, 69, "≈", { tam: 16, c: C.blanco }) + onda(124, 64, 56, "", C.denim),
    "amplify": () => onda(20, 64, 50, "", C.denim) + `<path d="M80 44 L120 64 L80 84 Z" ${F(C.sol)}/>` + onda(128, 64, 56, "grande", C.denim),
    "frequency": () => onda(30, 44, 140, "", C.denim) + onda(30, 92, 140, "alta", C.acc) + texto(186, 48, "Hz", { tam: 8, c: C.tinta }),
    "patient-monitor": () => pantallaMed(100, 60, 110, 74, ecg(52, 50, 96, C.menta) + texto(70, 82, "72", { tam: 12, c: C.menta }) + texto(110, 82, "98%", { tam: 10, c: "#7fa8e6" }) + texto(140, 82, "120", { tam: 9, c: C.sol })),
    "ecg": () => `<rect x="30" y="34" width="140" height="60" ${F("#fdebef")}/>` + [0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${30 + i * 20} 34 v60" ${T("#f1c5cf", 1)}/>`).join("") + ecg(30, 74, 140, ROJO),
    "ventilator": () => ventilador(80, 100) + `<rect x="130" y="96" width="60" height="12" rx="4" ${F(C.polar)}/>` + persona(146, 104, .45, { r: C.lila, largo: true, cara: "dormida" }),
    "defibrillator": () => desfib(100, 70),
    "infusion-pump": () => bomba(100, 96),
    "turn-on": () => monitor(130, 60) + persona(56, 120, 1, { r: LAB, brazos: "mano" }) + `<circle cx="130" cy="88" r="5" ${F("#4f9a74")}/>` + `<path d="M126 84 v-4" ${T(C.blanco, 1.5)}/>`,
    "turn-off": () => `<rect x="110" y="44" width="40" height="28" rx="3" ${F("#2c2733")}/><rect x="127" y="72" width="6" height="6" ${F(C.tinta)}/>` + persona(56, 120, 1, { r: LAB, brazos: "mano" }) + `<circle cx="130" cy="88" r="5" ${F(GRIS)}/>`,
    "settings": () => engranaje(80, 64, 22) + engranaje(126, 50, 13, C.lila) + `<path d="M120 84 h40 M120 96 h40" ${T("#d8c3d6", 3)}/><circle cx="136" cy="84" r="5" ${F(C.acc)}/><circle cx="148" cy="96" r="5" ${F(C.acc)}/>`,
    "display": () => pantallaMed(100, 62, 96, 60, texto(100, 70, "37.2 °C", { tam: 14, c: C.menta })),
    "alarm": () => pantallaMed(100, 70, 80, 50, ecg(64, 74, 72, C.acc)) + `<circle cx="100" cy="30" r="10" ${F(C.acc)}/>` + `<path d="M80 22 l-8 -6 M120 22 l8 -6 M78 34 h-10 M122 34 h10" ${T(C.acc, 2)}/>`,
    "maintenance": () => monitor(90, 64) + destornillador(140, 96, -40) + calendario(140, 20, { t: "Mes", tam: 9 }) + engranaje(46, 100, 10),
    "troubleshoot": () => monitor(90, 60) + lupa(124, 76) + texto(160, 46, "?", { tam: 16, c: C.acc }) + persona(40, 120, .8, { r: LAB, cara: "serio" }),
    "replace": () => bateria(64, 70, .9).replace(C.sol, "#a7a2b0") + flecha(88, 70, 112, 70, C.lila) + bateria(136, 70, .9) + texto(64, 112, "✕", { tam: 10, c: C.acc }) + texto(136, 112, "✓", { tam: 10, c: "#4f9a74" }),
    "faulty": () => monitor(100, 60).replace(/<path[^>]*\/>/, `<path d="M84 54 l8 8 m0 -8 l-8 8 M108 54 l8 8 m0 -8 l-8 8" stroke="${C.acc}" stroke-width="2" fill="none"/>`) + `<path d="M120 80 q6 -6 4 -14" ${T("#a7a2b0", 2)}/>` + texto(150, 40, "!", { tam: 16, c: C.acc }),
    "warranty": () => `<rect x="70" y="26" width="60" height="78" rx="3" ${F(C.blanco)} stroke="#d8c3d6" stroke-width="1.5"/>` + texto(100, 44, "Garantía", { tam: 8, c: C.acc }) + `<path d="M80 56 h40 M80 64 h40 M80 72 h28" ${T("#cca1c9", 1.2)}/>` + medalla(112, 92) + texto(150, 60, "2 años", { tam: 9, c: C.tinta }).replace(/x="150"/, 'x="160"'),
    "code": () => laptop(100, 98).replace(/^/, "") + `<rect x="60" y="22" width="80" height="52" rx="3" ${F("#2c2733")}/>` + texto(100, 40, "if (x > 5) {", { tam: 7, c: C.menta }) + texto(100, 52, "  led = ON;", { tam: 7, c: C.sol }) + texto(100, 64, "}", { tam: 7, c: C.menta }),
    "upload": () => laptop(60, 96) + flecha(84, 72, 120, 72, C.acc) + chip(146, 72, 1),
    "bug": () => `<ellipse cx="100" cy="66" rx="18" ry="24" ${F("#7a9e5a")}/><circle cx="100" cy="38" r="9" ${F("#56733f")}/><path d="M100 44 v46" ${T("#56733f", 1.5)}/>` + [-1, 1].map(k => `<path d="M${100 + k * 18} 56 l${k * 12} -6 M${100 + k * 18} 68 l${k * 14} 0 M${100 + k * 18} 80 l${k * 12} 6 M${100 + k * 4} 30 l${k * 6} -10" ${T("#56733f", 2)}/>`).join(""),
    "debug": () => laptop(70, 98) + lupa(130, 60) + `<ellipse cx="128" cy="58" rx="4" ry="5" ${F("#7a9e5a")}/>` + persona(170, 120, .7, { r: C.lila, largo: true, voltear: true, cara: "serio" }),
    "microcontroller": () => `<rect x="44" y="40" width="112" height="56" rx="4" ${F("#2f7a8a")}/>` + chip(100, 68, .9) + [56, 66, 76, 86, 96, 106, 116, 126, 136, 146].map(x => `<rect x="${x - 3}" y="42" width="6" height="6" ${F(C.tinta)}/>`).join("") + `<rect x="44" y="54" width="14" height="20" ${F(GRIS)}/>`,
    "grounding": () => tierra(100, 66) + `<path d="M100 50 v-20 h40" ${T(COBRE, 3)}/>` + monitor(156, 40).replace(/<path[^>]*\/>/, ""),
    "shock": () => persona(100, 120, 1.1, { r: C.lila, largo: true, cara: "sorpresa", brazos: "arriba" }) + rayo(60, 40, 1.1) + rayo(142, 40, 1.1) + `<path d="M74 70 l-6 -4 M126 70 l6 -4" ${T(C.sol, 2)}/>`,
    "insulate": () => `<path d="M30 64 h140" ${T(COBRE, 6)}/><path d="M50 64 h100" ${T(C.acc, 14)}/>` + texto(100, 96, "aislante", { tam: 8, c: C.tinta }),
    "short-circuit": () => `<path d="M40 50 h120 M40 80 h120" ${T(COBRE, 3)}/><path d="M100 50 v30" ${T(COBRE, 3)}/>` + rayo(100, 64, .9) + `<path d="M84 44 l-6 -8 M116 44 l6 -8 M100 40 v-10" ${T(C.sol, 2)}/>` + `<path d="M110 36 q4 -10 0 -18" ${T("#a7a2b0", 2)}/>`,
    "safety-check": () => checklist(130, 30, 4, 4) + monitor(60, 60) + `<path d="M60 92 l6 6 l12 -12" ${T("#4f9a74", 3)}/>`,
    "used-for": () => multimetro(70, 70) + flecha(94, 60, 120, 60, C.lila) + texto(146, 64, "V Ω A", { tam: 10, c: C.acc }),
    "it-measures": () => persona(60, 120, 1, { r: C.lila, largo: true }) + `<rect x="74" y="72" width="16" height="10" rx="2" ${F(C.tinta)}/>` + `<path d="M90 76 q20 0 26 -20" ${T(C.tinta, 2)}/>` + pantallaMed(144, 44, 50, 30, texto(144, 49, "98%", { tam: 11, c: "#7fa8e6" })),
    "works-by": () => engranaje(70, 64, 18) + engranaje(102, 46, 12, C.lila) + engranaje(110, 84, 10, C.denim) + flecha(130, 64, 156, 64, C.acc) + led(170, 74, C.sol, true),
    "consists-of": () => monitor(46, 60) + texto(80, 66, "=", { tam: 16 }) + chip(112, 48, .6) + bateria(150, 50, .5) + resistor(128, 92) + led(172, 98, C.acc),
    "connected-to": () => monitor(56, 54) + `<path d="M76 54 q30 0 40 30" ${T(C.tinta, 2.5)}/>` + persona(146, 120, .9, { r: C.lila, largo: true, cara: "feliz", voltear: true }) + `<rect x="116" y="80" width="10" height="8" rx="2" ${F(C.acc)}/>`,
    // Gramática unidad 10 (activa / pasiva): el foco ilumina al protagonista
    "u10-calib-a": () => foco(60, 118, 34) + persona(60, 120, 1, { r: LAB, brazos: "mano", cara: "serio" }) + monitor(140, 66) + destornillador(116, 90, -30),
    "u10-calib-b": () => foco(130, 96, 40) + `<g opacity=".35">${persona(44, 120, .85, { r: LAB })}</g>` + monitor(130, 66) + calendario(150, 8, { t: "c/mes", tam: 8 }) + `<path d="M118 100 l6 6 l12 -12" ${T("#4f9a74", 3)}/>`,
    "u10-pulse-a": () => foco(70, 104, 36) + chip(70, 80, 1).replace(/<circle cx="-12"[^>]*\/>/, `<circle cx="0" cy="0" r="7" fill="#7fa8e6"/>`) + flecha(98, 80, 124, 80, C.lila) + corazonOrg(150, 80, .7),
    "u10-pulse-b": () => foco(150, 104, 36) + `<g opacity=".4">${chip(56, 80, 1)}</g>` + flecha(84, 80, 120, 80, "#cdbfca") + corazonOrg(150, 80, .9),
    "u10-battery-a": () => foco(56, 118, 34) + persona(56, 120, 1, { r: C.polar, p: P.pelo2, brazos: "mano", cara: "feliz" }) + bateria(134, 80, .9) + calendario(130, 8, { t: "Ayer", tam: 8 }),
    "u10-battery-b": () => foco(134, 104, 36) + bateria(134, 80, 1.1) + calendario(130, 8, { t: "Ayer", tam: 8 }) + texto(60, 80, "?", { tam: 22, c: "#cdbfca" }),
    "u10-design-a": () => foco(56, 118, 36) + persona(46, 120, .85, { r: C.lila, largo: true, brazos: "mano" }) + persona(78, 120, .75, { r: C.polar, p: P.pelo2 }) + ventilador(150, 104),
    "u10-design-b": () => foco(130, 110, 42) + ventilador(130, 104) + `<rect x="34" y="50" width="36" height="12" ${F(C.blanco)} stroke="#d8c3d6"/><rect x="34" y="62" width="36" height="12" fill="#d64545"/><rect x="34" y="50" width="12" height="12" fill="#2f5cae"/><path d="M40 53 l1 2.5 h2.5 l-2 1.5 l.8 2.5 l-2.3 -1.5 l-2.3 1.5 l.8 -2.5 l-2 -1.5 h2.5 z" fill="#fff"/><path d="M34 50 v46" stroke="${C.tinta}" stroke-width="2"/>` + texto(52, 96, "Chile", { tam: 9, c: C.acc }),
    "u10-vent-a": () => foco(56, 118, 34) + persona(56, 120, 1, { r: C.denim, p: P.pelo2, brazos: "mano", cara: "serio" }) + ventilador(146, 104),
    "u10-vent-b": () => foco(110, 110, 40) + ventilador(110, 104) + engranaje(160, 40, 10, C.menta) + texto(160, 64, "auto", { tam: 8, c: "#4f9a74" }),
    // Diálogo unidad 10
    "dl-u10": () => pantallaMed(100, 44, 64, 40, `<path d="M74 44 h52" stroke="${C.acc}" stroke-width="2"/>`) + texto(100, 14, "!", { tam: 12, c: C.acc }) + persona(46, 120, .9, { r: C.denim, p: P.pelo2, brazos: "saludo", cara: "serio" }) + persona(156, 120, .9, { r: C.lila, largo: true, cara: "sorpresa", voltear: true }) + clavija(110, 100, 0),

    // Gramática unidad 1: lo permanente y lo temporal
    "u1-lives-living-a": () => casa(62) + arbol(146) + persona(110, 120, 1, { r: C.denim, largo: true }) + calendario(16, 14, { t: "10 años", hojas: 3, tam: 9 }),
    "u1-lives-living-b": () => edificio(150) + persona(72, 120, 1, { r: C.denim, largo: true }) + maleta(98) + calendario(18, 16, { dias: 6 }) + texto(40, 66, "1 sem.", { tam: 9, c: C.lila }),
    "u1-works-working-a": () => hospital(140) + persona(76, 120, 1.05, { r: C.menta, p: P.pelo2 }) + calendario(20, 14, { t: "L–V", tam: 10 }),
    "u1-works-working-b": () => casa(160, .8) + mesa(92, 56) + laptop(92, 90) + persona(54, 120, 1, { r: C.libros, p: P.pelo2, cara: "serio" }) + calendario(118, 14, { t: "hoy", tam: 11 }),
    "u1-read-reading-a": () => luna(170, 24) + cama(140) + persona(70, 120, 1, { r: C.lila, largo: true, cara: "dormida", brazos: "libro" }) + zzz(92, 60) + calendario(16, 14, { hojas: 3, dias: 8 }),
    "u1-read-reading-b": () => sol(170, 26) + persona(70, 120, 1.1, { r: C.lila, largo: true, brazos: "libro", libro: C.denim }) + burbuja(92, 30, `<rect x="100" y="38" width="22" height="14" rx="2" ${F(C.denim)}/><rect x="111" y="38" width="3" height="10" ${F(C.acc)}/>` + texto(132, 50, "…", { c: C.tinta }), { w: 46, h: 28, izq: true }),
    "u1-speak-speaking-a": () => bandera(18, 20) + persona(80, 120, 1, { r: C.polar, p: P.rubio }) + persona(124, 120, 1, { r: C.rosa, largo: true }) + libros(172, 120, 4) + texto(172, 84, "ABC", { tam: 10, c: C.tinta }),
    "u1-speak-speaking-b": () => persona(64, 120, 1, { r: C.polar, p: P.rubio, brazos: "mano" }) + persona(136, 120, 1, { r: C.rosa, largo: true, voltear: true }) + burbuja(30, 24, texto(47, 42, "Hi!"), { w: 36, h: 24 }) + burbuja(132, 24, texto(150, 42, "Hey!"), { w: 40, h: 24, izq: true }) + reloj(100, 34, 3),
    "u1-plays-playing-a": () => persona(78, 120, 1, { r: C.menta, p: P.pelo2 }) + guitarra(124, 84, -10) + medalla(158, 74) + calendario(14, 14, { t: "5 años", hojas: 2, tam: 9 }),
    "u1-plays-playing-b": () => puerta(92) + nota(126, 70) + nota(144, 52) + nota(112, 50) + persona(160, 120, .9, { r: C.lila, largo: true, cara: "sorpresa", voltear: true })
  };
  function svg(clave) {
    const f = E[clave];
    if (!f) return "";
    return `<svg class="en-dibujo" viewBox="0 0 200 150" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="200" height="150" rx="16" ${F(C.fondo)}/>${suelo()}${f()}</svg>`;
  }
  return { svg, tiene: (k) => !!E[k], claves: () => Object.keys(E) };
})();
