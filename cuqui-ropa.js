// ===== Ropa de Cuqui (se compra en la tienda de inglés) =====
// Cada prenda es un PNG transparente con el mismo encuadre que las caras de Cuqui; solo se pone en las caras
// donde calza. «poses»: caras con una versión propia de la prenda (ajustada a esa pose).
// Una prenda puede venir en colores: se compra en el color que elijas y los demás se compran aparte.
// Lo comprado y lo puesto se guarda con los datos de inglés («s:…» y «cq»), así que se sincroniza con ellos.
// Cualquier <img data-cara="…"> de la página recibe a Cuqui con su ropa (CuquiRopa.armar()).
// «aire»: la prenda no cabe en el cuadro (p. ej. el sombrero), así que Cuqui se achica a ese tamaño (abajo, al centro)
// y la capa de esa prenda viene dibujada en el cuadro más grande (ancho y alto ÷ aire).
const CuquiRopa = (() => {
  // caras con tiara (universidad lleva birrete; el bíblico, su manto: sin ropa)
  const TODAS = ["serio", "feliz", "triste", "pensando", "audifonos", "juegos", "leyendo", "celebrando", "durmiendo", "saludo", "finanzas", "libros", "apuntes", "calendario", "trabajo"];
  const ROPA = [
    { id: "tiara", n: "Tiara", f: true, c: 20, zona: "cabeza", caras: TODAS, poses: TODAS, colores: [{ id: "oro", n: "Dorada", c: 0, hex: "#f1cf7a" }] },
    { id: "vestido", n: "Vestido", c: 150, zona: "cuerpo",
      caras: ["serio", "feliz", "triste", "audifonos", "pensando", "juegos", "leyendo", "finanzas", "libros", "durmiendo", "celebrando", "saludo", "apuntes", "calendario", "trabajo", "universidad"],
      poses: ["feliz", "triste", "audifonos", "pensando", "juegos", "leyendo", "finanzas", "libros", "durmiendo", "celebrando", "saludo", "apuntes", "calendario", "trabajo", "universidad"],
      colores: [{ id: "rosa", n: "Rosa", c: 20, hex: "#f2a9bd" }, { id: "celeste", n: "Celeste", c: 20, hex: "#a9cdf0" }, { id: "lila", n: "Lila", c: 20, hex: "#c7b0ec" }, { id: "amarillo", n: "Amarillo", c: 20, hex: "#f5e08f" }] },
    // traje con capa: dibujado por Michi en serio, celebrando, saludando, durmiendo, pensando y leyendo; jugando, billetera y apuntes salen de leyendo
    { id: "traje", n: "Traje real", c: 150, zona: "cuerpo",
      caras: ["serio", "feliz", "triste", "audifonos", "pensando", "juegos", "leyendo", "finanzas", "libros", "apuntes", "calendario", "trabajo", "universidad", "celebrando", "saludo", "durmiendo"],
      poses: ["feliz", "triste", "audifonos", "pensando", "juegos", "leyendo", "finanzas", "libros", "apuntes", "calendario", "trabajo", "universidad", "celebrando", "saludo", "durmiendo"],
      colores: [{ id: "azul", n: "Azul", c: 20, hex: "#2f3d6b" }, { id: "celeste", n: "Celeste", c: 20, hex: "#9cc7ea" }, { id: "verde", n: "Verde", c: 20, hex: "#2f6b4a" }] },
    // jardinera con polera: dibujada por Michi en serio, celebrando, saludando, durmiendo, pensando y leyendo
    { id: "jardinera", n: "Jardinera", f: true, c: 150, zona: "cuerpo",
      caras: ["serio", "feliz", "triste", "audifonos", "pensando", "juegos", "leyendo", "finanzas", "libros", "apuntes", "calendario", "trabajo", "universidad", "celebrando", "saludo", "durmiendo"],
      poses: ["feliz", "triste", "audifonos", "pensando", "juegos", "leyendo", "finanzas", "libros", "apuntes", "calendario", "trabajo", "universidad", "celebrando", "saludo", "durmiendo"],
      colores: [{ id: "azul", n: "Azul", c: 20, hex: "#5f7fa8" }, { id: "rosado", n: "Rosado", nf: "Rosada", c: 20, hex: "#d99ab0" }, { id: "amarillo", n: "Amarillo", nf: "Amarilla", c: 20, hex: "#e6cf72" }, { id: "verde", n: "Verde", c: 20, hex: "#6fa77d" }, { id: "morado", n: "Morado", nf: "Morada", c: 20, hex: "#8e78b8" }] },
    // blusa y falda: dibujada por Michi en serio, celebrando, saludando, durmiendo, pensando y leyendo
    { id: "blusa", n: "Blusa y falda", f: true, c: 150, zona: "cuerpo",
      caras: ["serio", "feliz", "triste", "audifonos", "pensando", "juegos", "leyendo", "finanzas", "libros", "apuntes", "calendario", "trabajo", "universidad", "celebrando", "saludo", "durmiendo"],
      poses: ["feliz", "triste", "audifonos", "pensando", "juegos", "leyendo", "finanzas", "libros", "apuntes", "calendario", "trabajo", "universidad", "celebrando", "saludo", "durmiendo"],
      colores: [{ id: "celeste", n: "Celeste", c: 20, hex: "#bcd3ef" }, { id: "rosado", n: "Rosado", nf: "Rosada", c: 20, hex: "#efbccd" }, { id: "amarillo", n: "Amarillo", nf: "Amarilla", c: 20, hex: "#f0e2a0" }] },
    // chaleco tejido y falda: dibujado por Michi en serio, celebrando, saludando, durmiendo, pensando y leyendo; el color va en la falda
    { id: "chaleco", n: "Chaleco y falda", c: 150, zona: "cuerpo",
      caras: ["serio", "feliz", "triste", "audifonos", "pensando", "juegos", "leyendo", "finanzas", "libros", "apuntes", "calendario", "trabajo", "universidad", "celebrando", "saludo", "durmiendo"],
      poses: ["feliz", "triste", "audifonos", "pensando", "juegos", "leyendo", "finanzas", "libros", "apuntes", "calendario", "trabajo", "universidad", "celebrando", "saludo", "durmiendo"],
      colores: [{ id: "burdeo", n: "Burdeo", c: 20, hex: "#7d1d2a" }, { id: "celeste", n: "Celeste", c: 20, hex: "#8fb9dd" }, { id: "rosado", n: "Rosado", c: 20, hex: "#d98aa6" }, { id: "menta", n: "Menta", c: 20, hex: "#8fd6b8" }] },
    // tenida formal (camisa, saco y pantalón): dibujada por Michi en serio, celebrando, saludando, durmiendo, pensando y leyendo
    { id: "tenida", n: "Tenida formal", f: true, c: 150, zona: "cuerpo",
      caras: ["serio", "feliz", "triste", "audifonos", "pensando", "juegos", "leyendo", "finanzas", "libros", "apuntes", "calendario", "trabajo", "universidad", "celebrando", "saludo", "durmiendo"],
      poses: ["feliz", "triste", "audifonos", "pensando", "juegos", "leyendo", "finanzas", "libros", "apuntes", "calendario", "trabajo", "universidad", "celebrando", "saludo", "durmiendo"],
      colores: [{ id: "negro", n: "Saco negro", nf: "con saco negro", c: 20, hex: "#2a2a2a" }, { id: "beige", n: "Saco beige", nf: "con saco beige", c: 20, hex: "#d6c3ac" }] },
    // chaqueta de jeans con polerón: dibujada por Michi en serio, celebrando, saludando, durmiendo, pensando y leyendo
    { id: "jeans", n: "Chaqueta de jeans", f: true, c: 150, zona: "cuerpo",
      caras: ["serio", "feliz", "triste", "audifonos", "pensando", "juegos", "leyendo", "finanzas", "libros", "apuntes", "calendario", "trabajo", "universidad", "celebrando", "saludo", "durmiendo"],
      poses: ["feliz", "triste", "audifonos", "pensando", "juegos", "leyendo", "finanzas", "libros", "apuntes", "calendario", "trabajo", "universidad", "celebrando", "saludo", "durmiendo"],
      colores: [{ id: "azul", n: "Azul", c: 0, hex: "#6f86a3" }] },
    // camiseta y pantalón: dibujada por Michi en serio, celebrando, saludando, durmiendo, pensando y leyendo
    { id: "camiseta", n: "Camiseta y pantalón", f: true, c: 150, zona: "cuerpo",
      caras: ["serio", "feliz", "triste", "audifonos", "pensando", "juegos", "leyendo", "finanzas", "libros", "apuntes", "calendario", "trabajo", "universidad", "celebrando", "saludo", "durmiendo"],
      poses: ["feliz", "triste", "audifonos", "pensando", "juegos", "leyendo", "finanzas", "libros", "apuntes", "calendario", "trabajo", "universidad", "celebrando", "saludo", "durmiendo"],
      colores: [{ id: "negra", n: "Negra", c: 20, hex: "#2f2c2f" }, { id: "marino", n: "Azul marino", c: 20, hex: "#26325c" }, { id: "menta", n: "Menta con jeans", c: 20, hex: "#96d6bc" }, { id: "naranja", n: "Naranja con jeans negros", c: 20, hex: "#ec8e3e" }] },
    { id: "corona", n: "Corona", f: true, c: 20, zona: "cabeza", caras: TODAS, poses: TODAS, colores: [{ id: "oro", n: "Dorada", c: 0, hex: "#e7b94f" }] },
    // boina (sin audífonos: se ve rara sobre el cintillo) y moño, dibujados por Michi sobre Cuqui serio
    { id: "boina", n: "Boina", f: true, c: 20, zona: "cabeza", caras: TODAS.filter(c => c !== "audifonos"), poses: TODAS.filter(c => c !== "audifonos"), colores: [{ id: "azul", n: "Azul marino", c: 5, hex: "#2f3552" }, { id: "rosado", n: "Rosado", nf: "Rosada", c: 5, hex: "#e6a3b8" }, { id: "celeste", n: "Celeste", c: 5, hex: "#9fc6e6" }, { id: "amarillo", n: "Amarillo", nf: "Amarilla", c: 5, hex: "#eedc8a" }, { id: "menta", n: "Menta", c: 5, hex: "#97d9bd" }, { id: "lila", n: "Lila", c: 5, hex: "#bba6e3" }] },
    { id: "mono", n: "Moño", c: 10, zona: "cabeza", caras: TODAS, poses: TODAS, colores: [{ id: "azul", n: "Azul marino", c: 5, hex: "#2f3552" }, { id: "rosado", n: "Rosado", nf: "Rosada", c: 5, hex: "#e6a3b8" }, { id: "celeste", n: "Celeste", c: 5, hex: "#9fc6e6" }, { id: "amarillo", n: "Amarillo", nf: "Amarilla", c: 5, hex: "#eedc8a" }, { id: "menta", n: "Menta", c: 5, hex: "#97d9bd" }, { id: "lila", n: "Lila", c: 5, hex: "#bba6e3" }] },
    // cintillo de orejas de conejo: las orejas son altas, así que Cuqui se achica un poco (aire); sin audífonos ni durmiendo
    { id: "orejas", n: "Orejas de conejo", f: true, c: 10, zona: "cabeza", aire: 0.84, caras: TODAS.filter(c => c !== "audifonos" && c !== "durmiendo"), poses: TODAS.filter(c => c !== "audifonos" && c !== "durmiendo"), colores: [{ id: "blanco", n: "Blancas", c: 0, hex: "#f6efe9" }] },
    { id: "sombrero", n: "Sombrero vaquero", c: 20, zona: "cabeza", aire: 0.86, caras: TODAS, poses: TODAS, colores: [{ id: "cafe", n: "Café", c: 0, hex: "#c4844f" }] }
  ];
  const V = "?v=26";
  // de dónde salen los datos: en inglés, los que tiene en memoria; en las demás páginas, los guardados
  let regs = () => { try { return (JSON.parse(localStorage.getItem("miDiario.ingles")) || {}).regs || {}; } catch (e) { return {}; } };
  const reg = (k) => { const r = regs()[k]; return r && !r.borrado ? r : null; };
  const compras = (it) => Object.entries(regs()).filter(([k, r]) => k.startsWith("s:") && r && !r.borrado && r.it === it).length;
  const img = (r, col, cara) => `icons/ropa-${r.id}-${col}${r.poses.includes(cara) ? "-" + cara : ""}.png${V}`;
  const tieneRopa = (id) => { const r = ROPA.find(x => x.id === id); return (r && r.c === 0) || compras("ropa:" + id) > 0; };
  // la prenda se compra en el color que elijas (las compras antiguas, sin color, traían el primero); los demás se compran aparte
  const primerColor = (r) => { const k = Object.keys(regs()).filter(k => k.startsWith("s:") && reg(k) && reg(k).it === "ropa:" + r.id).sort()[0]; return k ? (reg(k).col || r.colores[0].id) : null; };
  const tieneColor = (r, col) => { const c = r.colores.find(x => x.id === col); return tieneRopa(r.id) && (r.colores.length === 1 || (c && c.c === 0) || primerColor(r) === col || compras("ropa:" + r.id + ":" + col) > 0); };
  // { cuerpo: "vestido:celeste", cabeza: "tiara:oro" } (antes: una sola prenda en «ropa» y «color»)
  function guardado() {
    const q = reg("cq") || {};
    const z = Object.assign({}, q.z || {});
    if (!q.z && q.ropa) z.cuerpo = q.ropa + ":" + (q.color || "");
    return z;
  }
  // lo puesto (solo lo que tienes), de abajo hacia arriba
  function puestas() {
    const z = guardado();
    return ["cuerpo", "cabeza"].map(zona => {
      const [id, c] = String(z[zona] || "").split(":");
      const r = ROPA.find(x => x.id === id && x.zona === zona); if (!r) return null;
      const col = r.colores.some(x => x.id === c) ? c : r.colores[0].id;
      return tieneColor(r, col) ? { r, col } : null;
    }).filter(Boolean);
  }
  const cache = {};   // "vestido:celeste+tiara:oro:feliz" → imagen ya armada (data URL)
  const clave = (ps, cara) => ps.filter(p => p.r.caras.includes(cara)).map(p => p.r.id + ":" + p.col).join("+") + ":" + cara;
  function src(cara) { const k = clave(puestas(), cara); return (!k.startsWith(":") && cache[k]) || `icons/cuqui-${cara}.png`; }
  function refrescar() { document.querySelectorAll("img[data-cara]").forEach(i => { const s = src(i.dataset.cara); if (i.getAttribute("src") !== s) i.src = s; }); }
  // arma las imágenes (solo las caras pedidas, o todas las que la ropa usa) y actualiza la página
  function armar(soloCaras) {
    const ps = puestas();
    if (!ps.length) { refrescar(); return Promise.resolve(); }
    const cargar = (s) => new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = s; });
    let caras = [...new Set(ps.flatMap(p => p.r.caras))];
    if (soloCaras) caras = caras.filter(c => soloCaras.includes(c));
    return Promise.all(caras.map(c => {
      const k = clave(ps, c), capas = ps.filter(p => p.r.caras.includes(c));
      if (cache[k]) return null;
      return Promise.all([cargar(`icons/cuqui-${c}.png`)].concat(capas.map(p => cargar(img(p.r, p.col, c))))).then(([base, ...imgs]) => {
        const cv = document.createElement("canvas"); cv.width = base.naturalWidth; cv.height = base.naturalHeight;
        const cx = cv.getContext("2d");
        const aire = Math.min(1, ...capas.map(p => p.r.aire || 1));
        const W = cv.width * aire, H = cv.height * aire, X = (cv.width - W) / 2, Y = cv.height - H;
        cx.drawImage(base, X, Y, W, H);
        const lado = Math.min(W, H);
        // la capa puede venir con el mismo encuadre que la imagen (p. ej. durmiendo, más ancha) o cuadrada al centro;
        // las prendas con «aire» ocupan todo el cuadro
        imgs.forEach((capa, i) => capas[i].r.aire ? cx.drawImage(capa, 0, 0, cv.width, cv.height)
          : Math.abs(capa.naturalWidth / capa.naturalHeight - cv.width / cv.height) < 0.02
          ? cx.drawImage(capa, X, Y, W, H)
          : cx.drawImage(capa, X + (W - lado) / 2, Y, lado, lado));
        cache[k] = cv.toDataURL("image/png");
      }).catch(() => {});
    })).then(refrescar);
  }
  return { ROPA, img, tieneRopa, tieneColor, guardado, puestas, src, armar, refrescar, usarDatos(f) { regs = f; } };
})();
