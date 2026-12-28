// Demo de GridNest en la web: la mesa de trabajo de Illustrator, dibujada al lado del panel, con los diseños
// de ejemplo de la tienda (disenos.js: TARJ, tarjetas de 3.5 × 2 in, y PEG, calcomanías). El panel
// (gridnest-panel.js) le manda por mensaje lo que haría el plugin: mesas, piezas y marcas de corte.
// Lo llama demo.js: PREPARAR al cargar el panel, EMPEZAR cuando se ve, VACIAR al reiniciar y ALTO para
// darle a la ventana el alto del panel, que cambia con cada pestaña como en Illustrator.
(function () {
  'use strict';
  var mesa = document.querySelector('.demo-mesa'), marco = document.querySelector('.demo iframe');
  var TARJETAS = Object.keys(TARJ).map(function (k) { return TARJ[k].svg; });
  var NS = 'http://www.w3.org/2000/svg';
  function el(n, a, padre) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (padre) padre.appendChild(e); return e; }

  // Dibuja el documento: mesas blancas, piezas con su giro y marcas de corte. Medidas en puntos, Y hacia abajo
  function dibujar(tab, dib) {
    mesa.textContent = '';
    if (!dib) return;
    var X = [], Y = [];
    dib.mesas.forEach(function (m) { X.push(m[0], m[0] + m[2]); Y.push(m[1], m[1] + m[3]); });
    dib.piezas.forEach(function (p) { X.push(p[1], p[1] + p[3]); Y.push(p[2], p[2] + p[4]); });
    dib.trazos.forEach(function (q) { X.push(q[0], q[2]); Y.push(q[1], q[3]); });
    var x0 = Math.min.apply(null, X), y0 = Math.min.apply(null, Y), w = Math.max.apply(null, X) - x0, h = Math.max.apply(null, Y) - y0, m = Math.max(w, h) * 0.06 + 12;
    var svg = el('svg', { viewBox: [x0 - m, y0 - m, w + 2 * m, h + 2 * m].join(' '), preserveAspectRatio: 'xMidYMid meet', role: 'img' }, mesa);
    var linea = (w + 2 * m) / Math.max(200, mesa.clientWidth);
    dib.mesas.forEach(function (a, i) {
      el('rect', { x: a[0], y: a[1], width: a[2], height: a[3], fill: '#fff', stroke: 'rgba(0,0,0,.35)', 'stroke-width': linea }, svg);
      if (tab === 'sets' && i) { var t = el('text', { x: a[0], y: a[1] - 4 * linea, 'font-size': 11 * linea, fill: 'currentColor', 'font-family': 'Segoe UI,system-ui,sans-serif' }, svg); t.textContent = a[4]; }
    });
    dib.piezas.forEach(function (p) {
      var src = tab === 'grid' ? TARJETAS[p[0] % TARJETAS.length] : PEG[p[0] % PEG.length];
      var giro = p[5] % 180 !== 0, ancho = giro ? p[4] : p[3], alto = giro ? p[3] : p[4], cx = p[1] + p[3] / 2, cy = p[2] + p[4] / 2;
      el('image', { href: svgUrl(src), x: cx - ancho / 2, y: cy - alto / 2, width: ancho, height: alto, opacity: p[6], preserveAspectRatio: 'none',
        transform: p[5] ? 'rotate(' + (-p[5]) + ' ' + cx + ' ' + cy + ')' : '' }, svg);
    });
    if (dib.trazos.length) el('path', { d: dib.trazos.map(function (q) { return 'M' + q[0] + ' ' + q[1] + 'L' + q[2] + ' ' + q[3]; }).join(''),
      stroke: '#000', 'stroke-width': Math.max(dib.trazos[0][4], linea), fill: 'none' }, svg);
  }
  addEventListener('message', function (e) {
    if (e.source !== marco.contentWindow || !e.data || !e.data.demoMesa) return;
    dibujar(e.data.demoMesa.tab, e.data.demoMesa.dib);
  });

  window.PREPARAR = async function (X, lang) {
    // Pulgadas por defecto (pedido del usuario); se cambian en ≡ › Unidad, como en el plugin
    X.eval("S.lang='" + lang + "';S.unit='in';S.tab='grid';draw();look();say('')");
  };
  // Al verse, crea la cuadrícula con los valores iniciales (2 × 2, con marcas), como el primer clic en Crear
  window.EMPEZAR = function (X) { return X.eval('grid(false)'); };
  window.VACIAR = function (X) { X.demoVaciar(); };
  window.ALTO = function (X) { return X.eval('want') || 0; };
})();
