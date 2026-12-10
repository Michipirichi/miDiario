// ===== Mi Diario — paleta de colores y modo claro / oscuro / según el sistema =====
// Se carga en el <head> (después de las hojas de estilo) para pintar todo antes de mostrar la página.
// Cada paleta reemplaza los 6 colores de la app (--c-denim, --c-polar, …) y los fondos que salen de ellos.
// «Algodón» es la paleta original: no cambia nada.
(function () {
  var CLAVE = "miDiario.lector.ajustes", CLAVE_TEMA = "miDiario.tema";
  var mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  //            Finanzas   Universidad Biblia     Calendario Libros     Apuntes    fondo      versículo  oscuro
  var PALETAS = {
    algodon: { n: "Algodón", c: ["#92a1c3", "#bed1e3", "#f3a0ad", "#bfdccf", "#ffd3dd", "#cca1c9"], bg: "#fff0f3", v: "#ffd3dd", d: "#34303d" },
    lavanda: { n: "Lavanda", c: ["#a99bd3", "#cfc6ea", "#e3b5d0", "#bcd7cf", "#f1dcbc", "#b8cbe6"], bg: "#f6f3fb", v: "#e4dcf3", d: "#312d3d" },
    menta:   { n: "Menta",   c: ["#8fbfa8", "#c3e0d0", "#e8c39b", "#a9c3d9", "#d9b4c4", "#e3dea2"], bg: "#f1f8f4", v: "#d6ecdf", d: "#2c3531" },
    durazno: { n: "Durazno", c: ["#f0aa88", "#f7d2b5", "#e39a9e", "#b4c897", "#a9c6d8", "#e7c6dc"], bg: "#fff6ef", v: "#fbe0cc", d: "#3a302c" },
    oceano:  { n: "Océano",  c: ["#7da6c8", "#b7d3e8", "#8fc6bd", "#c6b8e0", "#f0c3b2", "#dfe5a6"], bg: "#f0f6fa", v: "#d5e6f2", d: "#2a323b" },
    arena:   { n: "Arena",   c: ["#b8a48c", "#d9cdbb", "#a4b28b", "#c9a8a4", "#9fb2bf", "#dfc98f"], bg: "#f8f5ef", v: "#ebe2d3", d: "#33302b" }
  };
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); }
  function mezcla(a, b, t) {
    var A = rgb(a), B = rgb(b);
    return "#" + A.map(function (x, i) { return ("0" + Math.round(x * (1 - t) + B[i] * t).toString(16)).slice(-2); }).join("");
  }
  function variables(id) {
    var p = PALETAS[id];
    if (!p || id === "algodon") return "";
    var acento = p.c[2], tx = "#3f3a4d";
    var v = {
      denim: p.c[0], polar: p.c[1], mauve: p.c[2], menta: p.c[3], libros: p.c[4], lilac: p.c[5], cotton: p.v,
      base0: p.bg, base: mezcla(p.bg, "#ffffff", 0.35), s1: mezcla(p.bg, p.v, 0.55),
      acc: mezcla(acento, tx, 0.38), "acc-osc": mezcla(acento, tx, 0.62), "acc-osc2": mezcla(acento, tx, 0.5), "acc-claro": mezcla(acento, tx, 0.15),
      claro: mezcla(acento, "#ffffff", 0.6), "hl-osc": mezcla(acento, p.d, 0.65),
      dbg: p.d, ds1: mezcla(p.d, "#ffffff", 0.08), ds2: mezcla(p.d, "#ffffff", 0.04), ds3: mezcla(p.d, "#000000", 0.15)
    };
    return ":root{" + Object.keys(v).map(function (k) { return "--c-" + k + ":" + v[k]; }).join(";") + "}";
  }
  function temaActual() { var t = ""; try { t = localStorage.getItem(CLAVE_TEMA) || ""; } catch (e) {} return PALETAS[t] ? t : "algodon"; }
  function pintarPaleta() {
    var css = variables(temaActual());
    var st = document.getElementById("tema-paleta");
    if (!st) { st = document.createElement("style"); st.id = "tema-paleta"; (document.head || document.documentElement).appendChild(st); }
    st.textContent = css;
  }
  function leer() { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch (e) { return {}; } }
  function aplicar() {
    var a = leer();
    var oscuro = a.modo === "oscuro" || (a.modo === "sistema" && !!(mq && mq.matches));
    var raiz = document.documentElement;
    if (oscuro) raiz.setAttribute("data-modo", "oscuro"); else raiz.removeAttribute("data-modo");
    if (a.tam) raiz.style.setProperty("--r-tam", a.tam + "px");
    pintarPaleta();
    var p = PALETAS[temaActual()];
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = oscuro ? p.d : (temaActual() === "algodon" ? (meta.dataset.original || (meta.dataset.original = meta.content)) : mezcla(p.bg, "#ffffff", 0.35));
    return oscuro;
  }
  // cambia la paleta en este dispositivo (la página de inicio la guarda también en tu cuenta)
  function elegir(id) {
    if (!PALETAS[id]) return;
    try { localStorage.setItem(CLAVE_TEMA, id); } catch (e) {}
    aplicar();
  }
  // Sección de estudio o trabajo del inicio: "uni" (Universidad), "trabajo" o "no" (ninguna)
  window.MiSeccion = {
    actual: function () { var v = ""; try { v = localStorage.getItem("miDiario.seccion") || ""; } catch (e) {} return ["uni", "trabajo", "no"].indexOf(v) >= 0 ? v : "uni"; },
    elegir: function (v) { try { localStorage.setItem("miDiario.seccion", v); } catch (e) {} }
  };
  window.MiTema = { aplicar: aplicar, elegir: elegir, actual: temaActual, PALETAS: PALETAS };
  aplicar();
  // si el sistema cambia de modo (por ejemplo, al anochecer), la página cambia sola
  if (mq) { if (mq.addEventListener) mq.addEventListener("change", aplicar); else if (mq.addListener) mq.addListener(aplicar); }
  window.addEventListener("storage", function (e) { if (e.key === CLAVE || e.key === CLAVE_TEMA) aplicar(); });
})();
