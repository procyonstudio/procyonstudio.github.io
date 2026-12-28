// Demo en vivo en la página de cada plugin: la ventana del panel real, a su tamaño, con elementos de prueba.
// Números sobre los controles: al tocar uno sale un globo junto al control con lo que hace (diseño elegido
// por el usuario), con ← → para seguir los pasos. Debajo, la lista de los números: cada uno abre su globo. Tonos de Adobe, ocultar números y
// reiniciar (vacía la hoja y conserva la lista).
// Lo propio de cada plugin está en demos/<plugin>.js: PREPARAR(X, lang), EMPEZAR(X) y VACIAR(X).
// No se sube nada: los botones de archivos quedan apagados y muestran un aviso en un globo.
(function () {
  'use strict';
  var caja = document.querySelector('.demo');
  if (!caja) return;
  var D = JSON.parse(document.getElementById('demo-datos').textContent);
  var lang = document.documentElement.lang;
  var vent = caja.querySelector('.demo-ventana'), marco = caja.querySelector('iframe');
  var fila = [].slice.call(document.querySelectorAll('.leyenda [data-n]'));
  var botonNums = caja.querySelector('[data-accion=numeros]');
  var X = null, listo = false, empezo = false, visible = false, nums = true, tono = 'negro';
  var marcas = [], globo = null, abierto = null, reloj = 0, activo = 0;
  var css = getComputedStyle(document.documentElement);
  var acento = css.getPropertyValue('--acento-fuerte').trim() || '#3b8ae6', claro = css.getPropertyValue('--acento').trim() || '#fff';

  // ---------- Tamaño: la ventana va siempre a su tamaño real (ancho × alto del manifiesto), sin achicarla.
  // Si la página es un poco más angosta se desplaza de lado; en el celular se muestra una captura.
  // Con «flexible» (PiNest), el panel se adapta como en el programa: la ventana toma el ancho que hay, hasta
  // su tamaño, y pierde ese mismo alto (su vista es cuadrada). Letras y botones quedan a su tamaño.
  function medir() {
    caja.classList.toggle('chica', caja.clientWidth < D.ancho * D.minimo);
    if (D.flexible) {
      var w = Math.round(Math.max(D.flexible, Math.min(D.ancho, caja.clientWidth - 2)));
      vent.style.width = w + 'px';
      marco.style.height = Math.max(D.altoMin || 0, D.alto - (D.ancho - w)) + 'px';
    }
  }
  addEventListener('resize', medir);
  medir();

  // ---------- Carga diferida: el panel pesa, se pide cuando la demo se acerca a la pantalla ----------
  // Cada visita empieza como recién instalado: se borra lo que el panel guardó (su clave, o todo lo que empieza con ella)
  function limpiar() { try { Object.keys(localStorage).forEach(function (k) { if (k === D.clave || k.indexOf(D.clave) === 0) localStorage.removeItem(k); }); } catch (e) {} }
  new IntersectionObserver(function (v) {
    if (v[0].isIntersecting && !marco.src && !caja.classList.contains('chica')) { limpiar(); marco.src = marco.dataset.src; }
  }, { rootMargin: '600px' }).observe(caja);
  new IntersectionObserver(function (v) { visible = v[0].isIntersecting; if (visible) arrancar(); }, { threshold: 0.35 }).observe(vent);

  function arrancar() {
    if (!listo || empezo || !visible || !window.EMPEZAR) return;
    empezo = true;
    Promise.resolve(window.EMPEZAR(X)).catch(function (e) { console.error(e); });
  }

  marco.addEventListener('load', function () {
    if (!marco.src) return;
    // Ventana en blanco (p. ej. el candado de dominio en una copia de la web): no hay panel que preparar
    try { if (marco.contentWindow.location.href === 'about:blank') return; } catch (e) { return; }
    X = marco.contentWindow;
    listo = false;
    Promise.resolve(window.PREPARAR && window.PREPARAR(X, lang)).catch(function (e) { console.error(e); }).then(function () {
      bloquear();
      ponerMarcas();
      X.postMessage({ tono: tono }, '*');
      caja.classList.add('lista');
      listo = true;
      arrancar();
    });
  });

  // ---------- Lo que en la web no se puede: avisa en un globo en lugar de abrir archivos ----------
  function bloquear() {
    var doc = X.document, soltar = '';
    [].forEach.call(doc.querySelectorAll('input[type=file]'), function (i) { i.disabled = true; });
    D.bloqueos.forEach(function (b) { if (b.sel === 'drop') soltar = b.m; });
    // En la ventana y en captura: va antes que los atajos del panel
    X.addEventListener('click', function (e) {
      for (var i = 0; i < D.bloqueos.length; i++) {
        var b = D.bloqueos[i], el = b.sel !== 'drop' && e.target.closest && e.target.closest(b.sel);
        if (el) { e.preventDefault(); e.stopImmediatePropagation(); abrir({ el: el, d: b.m, aviso: true }); return; }
      }
    }, true);
    ['dragenter', 'dragover', 'drop'].forEach(function (t) {
      X.addEventListener(t, function (e) {
        // Solo los arrastres que traen archivos de fuera: los de dentro del panel (reordenar la lista) siguen
        var tipos = e.dataTransfer ? [].slice.call(e.dataTransfer.types || []) : [];
        if (tipos.indexOf('Files') < 0) return;
        e.preventDefault(); e.stopImmediatePropagation();
        if (t === 'drop' && soltar) abrir({ x: e.clientX, y: e.clientY, d: soltar, aviso: true });
      }, true);
    });
  }

  // ---------- Números sobre los controles y el globo ----------
  function ponerMarcas() {
    var doc = X.document, st = doc.createElement('style'), capa = doc.createElement('div');
    st.textContent =
      // GridNest (panel de 320 px): el marco se monta unos px sobre la mesa y esa parte es transparente, así los
      // números quedan sobre la línea del borde del panel. Sin números se ve igual que el original (ver mover)
      (D.margen ? 'html{box-sizing:border-box;padding-left:' + D.margen + 'px}' : '') +
      // Un span y no un botón: así no hereda el alto de los botones del panel y queda redondo
      '.dm{position:fixed;z-index:2147483000;box-sizing:border-box;display:block;width:19px;height:19px;margin:-9.5px 0 0 -9.5px;border-radius:50%;background:' + acento +
      ';color:#fff;font:700 11px/19px "Segoe UI",system-ui,sans-serif;text-align:center;cursor:pointer;user-select:none;box-shadow:0 0 0 2px rgb(0 0 0/.45),0 2px 6px rgb(0 0 0/.4);transition:transform .15s,box-shadow .15s}' +
      '.dm:hover{transform:scale(1.25);box-shadow:0 0 0 2px rgb(0 0 0/.45),0 3px 10px 2px rgb(0 0 0/.65)}' +
      '.dm.on{background:' + claro + ';color:#0A1128}' +
      'body.dm-off .dm{display:none}' +
      '.dm-luz{outline:2px solid ' + claro + '!important;outline-offset:2px;border-radius:3px}' +
      '.dm-globo{position:fixed;z-index:2147483001;box-sizing:border-box;width:260px;padding:12px 14px;border-radius:10px;background:#12204A;color:#D6DEF0;border:1px solid #3A4D7A;' +
      'box-shadow:0 12px 30px rgb(0 0 0/.55);font:13px/1.45 "Segoe UI",system-ui,sans-serif;text-align:left}' +
      '.dm-globo[hidden]{display:none}' +
      '.dm-globo b{display:flex;gap:8px;align-items:center;margin:0 24px 6px 0;color:#F0F4FA;font-size:14px;font-weight:700}' +
      '.dm-globo b i{flex:none;width:19px;height:19px;border-radius:50%;background:' + acento + ';color:#fff;font:700 11px/19px "Segoe UI",system-ui,sans-serif;font-style:normal;text-align:center}' +
      '.dm-globo.aviso b{color:#FFD166}.dm-globo.aviso{border-color:#FFD16699}' +
      '.dm-globo p{margin:0}' +
      '.dm-x{position:absolute;right:8px;top:7px;width:20px;height:20px;font-size:16px;line-height:20px;text-align:center;color:#A9B6D3;cursor:pointer;border-radius:50%}' +
      '.dm-x:hover{color:#F0F4FA;background:#ffffff14}' +
      '.dm-pasos{display:flex;align-items:center;justify-content:space-between;margin-top:10px;color:#A9B6D3;font-size:12px}' +
      '.dm-pasos span[data-ir]{cursor:pointer;padding:2px 8px;border-radius:999px;border:1px solid #3A4D7A;color:#F0F4FA;user-select:none}' +
      '.dm-pasos span[data-ir]:hover{box-shadow:0 2px 8px rgb(0 0 0/.5)}';
    doc.head.appendChild(st);
    doc.body.appendChild(capa);
    doc.body.classList.toggle('dm-off', !nums);
    marcas = D.marcas.map(function (m, i) {
      var b = doc.createElement('span');
      b.className = 'dm';
      b.setAttribute('aria-hidden', 'true');
      b.textContent = i + 1;
      b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); elegir(activo === i + 1 && abierto ? 0 : i + 1); });
      capa.appendChild(b);
      return b;
    });
    globo = doc.createElement('div');
    globo.className = 'dm-globo';
    globo.setAttribute('role', 'status');
    globo.hidden = true;
    globo.addEventListener('click', function (e) {
      e.stopPropagation();
      var ir = e.target.closest('[data-ir]');
      if (ir) { var k = vista.indexOf(activo - 1); if (k >= 0) elegir(vista[(k + +ir.dataset.ir + vista.length) % vista.length] + 1); }
      else if (e.target.closest('.dm-x')) elegir(0);
    });
    capa.appendChild(globo);
    // Un clic en cualquier otro lado del panel cierra el globo (y el panel sigue funcionando).
    // Se escucha en la ventana y en el documento, con pointerdown y mousedown, por si el panel corta alguno.
    var fuera = function (e) { var t = e.target; if (abierto && !(t && t.closest && t.closest('.dm,.dm-globo'))) cerrar(); };
    ['pointerdown', 'mousedown'].forEach(function (ev) { X.addEventListener(ev, fuera, true); doc.addEventListener(ev, fuera, true); });
    X.addEventListener('keydown', function (e) { if (e.key === 'Escape' && abierto) cerrar(); });
    clearInterval(reloj);
    reloj = setInterval(mover, 250);
    X.addEventListener('scroll', mover, true);
    mover();
  }
  // Dónde va el número de cada control, siempre igual (pedido del usuario: ordenado y simétrico): a la izquierda
  // del control, centrado en su primera línea, o arriba al centro si así lo dice la marca. Va pegado al borde:
  // apenas toca el borde del control, nunca el icono, el botón o el texto entero. Dos números no se pisan.
  var lugares = [], firma = '', BORDE = 9;
  function esIzq(m) { return !m.pos || m.pos === 'izq'; }
  function calcular() {
    var doc = X.document, W = X.innerWidth, H = X.innerHeight, rects = D.marcas.map(function (m) {
      // si: el número solo vale cuando el panel muestra eso (una pestaña, un modo); si no, se oculta
      if (m.si && !doc.querySelector(m.si)) return null;
      var e = doc.querySelector(m.sel), r = e && e.getBoundingClientRect();
      var cerrado = e && e.closest('details:not([open])') && !e.closest('summary');
      return !r || !r.width || !r.height || cerrado || r.bottom < 0 || r.top > H ? null : r;
    });
    var f = rects.map(function (r) { return r ? [r.left, r.top, r.width, r.height].map(Math.round).join() : '-'; }).join('|') + W + 'x' + H;
    if (f === firma) return;
    firma = f;
    var puestos = [];
    // Los de la izquierda que están en una misma columna se alinean en una sola línea vertical
    var izq = rects.map(function (r, i) { return r && esIzq(D.marcas[i]) ? r.left : null; });
    lugares = rects.map(function (r, i) {
      if (!r) return null;
      var pos = D.marcas[i].pos, col = r.left;
      if (esIzq(D.marcas[i])) izq.forEach(function (l) { if (l !== null && Math.abs(l - r.left) < 45) col = Math.min(col, l); });
      var x = pos === 'arriba' || pos === 'abajo' ? r.left + r.width / 2 : pos === 'der' ? r.right + BORDE : D.margen ? D.margen : col - BORDE;
      var y = pos === 'arriba' ? r.top - BORDE : pos === 'abajo' ? r.bottom + BORDE : r.top + Math.min(r.height, 30) / 2;
      x = Math.min(W - 10, Math.max(10, x)); y = Math.min(H - 10, Math.max(10, y));
      for (var k = 0; k < puestos.length; k++) if (Math.hypot(puestos[k].x - x, puestos[k].y - y) < 21) { y = puestos[k].y + 21; k = -1; }
      var p = { x: x, y: y };
      puestos.push(p);
      return p;
    });
  }
  function punto(i) { return lugares[i] || null; }
  // El panel calcula el alto de su lista para Illustrator; en el navegador la columna de controles
  // sobra unos pocos px y saldría una barra que en Illustrator no está. Solo se oculta si es eso.
  function sinBarra() {
    var s = X.document.querySelector('.scroll');
    if (!s) return;
    var sobra = s.scrollHeight - s.clientHeight;
    s.style.overflowY = sobra > 0 && sobra <= 10 ? 'hidden' : '';
    if (s.style.overflowY) s.scrollTop = 0;
  }
  // Paneles que cambian de alto según la pestaña (GridNest): la ventana toma el alto que pide el panel
  var altoAhora = 0;
  function altoPanel() {
    if (!window.ALTO) return;
    var h = Math.ceil(+window.ALTO(X) || 0);
    if (h > 100 && Math.abs(h - altoAhora) > 1) { altoAhora = h; marco.style.height = h + 'px'; }
  }
  function mover() {
    if (!X || !visible) return;
    actualizarVista();
    sinBarra();
    altoPanel();
    if (D.margen) X.document.documentElement.style.background = 'linear-gradient(to right,transparent ' + D.margen + 'px,' + X.getComputedStyle(X.document.body).backgroundColor + ' ' + D.margen + 'px)';
    if (nums) calcular();
    if (nums) marcas.forEach(function (b, i) {
      var p = punto(i);
      b.hidden = !p;
      if (p) { b.style.left = p.x + 'px'; b.style.top = p.y + 'px'; }
    });
    colocar();
  }
  // ---------- Cada ventana con su propia numeración ----------
  // La vista son los controles que el panel muestra ahora (su pestaña o modo, en una sección abierta). Se numeran
  // de 1 en adelante, sin saltos: en el panel, en el globo («3 de 6») y en la lista de abajo, que solo muestra esos.
  // Lo que queda fuera de la pantalla al desplazarse sigue en la vista (no cambia la numeración).
  var vista = [], firmaVista = '';
  function numero(i) { return vista.indexOf(i) + 1; }
  function enVista(m, doc) {
    if (m.si && !doc.querySelector(m.si)) return false;
    var e = doc.querySelector(m.sel), r = e && e.getBoundingClientRect();
    return !!(r && r.width && r.height && !(e.closest('details:not([open])') && !e.closest('summary')));
  }
  function actualizarVista() {
    var doc = X.document, v = [];
    D.marcas.forEach(function (m, i) { if (enVista(m, doc)) v.push(i); });
    var f = v.join();
    if (f === firmaVista) return;
    firmaVista = f; vista = v;
    marcas.forEach(function (b, i) { var k = numero(i); if (k) b.textContent = k; });
    fila.forEach(function (b) {
      var i = +b.dataset.n - 1, k = numero(i);
      b.parentNode.hidden = !k;
      if (k) b.querySelector('.num').textContent = k;
    });
    // Si el globo abierto era de un control que ya no está en esta ventana, se cierra; si sigue, se renumera
    if (abierto && abierto.n) { if (numero(abierto.n - 1)) abrir(abierto); else cerrar(); }
  }
  function colocar() {
    if (!abierto || !globo) return;
    var p = abierto.n ? punto(abierto.n - 1) : abierto.el ? (function (r) { return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width / 2 }; })(abierto.el.getBoundingClientRect()) : abierto;
    if (!p) { globo.hidden = true; return; }
    globo.hidden = false;
    var w = globo.offsetWidth, h = globo.offsetHeight, sep = (p.w || 10) + 12;
    // Hacia el lado contrario del control, para no taparlo: a la izquierda si el número está en la mitad derecha
    var izq = p.x - sep - w, der = p.x + sep, x, y;
    if (izq >= 8 || der + w <= X.innerWidth - 8) {
      x = (p.x > X.innerWidth / 2 && izq >= 8) || der + w > X.innerWidth - 8 ? izq : der;
      y = Math.min(Math.max(8, p.y - 22), X.innerHeight - h - 8);
    } else {
      // Panel angosto (GridNest): no cabe al lado, va debajo del control (o encima si no hay lugar)
      x = Math.min(Math.max(8, p.x - 20), X.innerWidth - w - 8);
      y = p.y + 34 + h <= X.innerHeight - 8 ? p.y + 34 : Math.max(8, p.y - 14 - h);
    }
    globo.style.left = x + 'px';
    globo.style.top = y + 'px';
  }
  function abrir(o) {
    if (!globo) return;
    abierto = o;
    var tit = o.t ? '<b><i></i><span></span></b>' : '';
    globo.className = 'dm-globo' + (o.aviso ? ' aviso' : '');
    globo.innerHTML = '<span class="dm-x" aria-label="×">×</span>' + tit + '<p></p>' +
      (o.n ? '<div class="dm-pasos"><span data-ir="-1">←</span><span>' + D.textos.de.replace('{0}', numero(o.n - 1)).replace('{1}', vista.length) + '</span><span data-ir="1">→</span></div>' : '');
    if (o.t) { globo.querySelector('b i').textContent = numero(o.n - 1); globo.querySelector('b span').textContent = o.t; }
    globo.querySelector('p').textContent = o.d;
    colocar();
  }
  function cerrar() {
    abierto = null;
    if (globo) globo.hidden = true;
    activo = 0;
    marcar();
  }
  function marcar() {
    fila.forEach(function (b) { var on = +b.dataset.n === activo; b.classList.toggle('activo', on); b.setAttribute('aria-pressed', String(on)); });
    marcas.forEach(function (b, i) { b.classList.toggle('on', i + 1 === activo); });
  }
  // Número elegido: se marca en la demo y en la lista, y sale su globo junto al control
  function elegir(n, vuelta) {
    if (!X || !globo) return;
    if (!n) return cerrar();
    activo = n;
    marcar();
    var m = D.marcas[n - 1];
    // Si el número es de otra pestaña o modo, primero se pasa ahí (ir), como lo haría la persona
    if (m.si && m.ir && !vuelta && !X.document.querySelector(m.si)) {
      var b = X.document.querySelector(m.ir);
      if (b) { b.click(); firma = ''; setTimeout(function () { mover(); elegir(n, true); }, 350); return; }
    }
    [].forEach.call(X.document.querySelectorAll('.dm-luz'), function (e) { e.classList.remove('dm-luz'); });
    var e = X.document.querySelector(m.sel);
    if (e) { e.classList.add('dm-luz'); setTimeout(function () { e.classList.remove('dm-luz'); }, 1800); }
    abrir({ n: n, t: m.t, d: m.d });
  }
  fila.forEach(function (b) {
    b.addEventListener('click', function () {
      var n = +b.dataset.n;
      elegir(activo === n && abierto ? 0 : n);
      if (activo) vent.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
  });

  // ---------- Barra de la pestaña ----------
  botonNums.addEventListener('click', function () {
    nums = !nums;
    botonNums.setAttribute('aria-pressed', String(!nums));
    botonNums.textContent = nums ? D.textos.ocultar : D.textos.mostrar;
    if (X) X.document.body.classList.toggle('dm-off', !nums);
    if (!nums) cerrar();
    mover();
  });
  caja.querySelector('[data-accion=reiniciar]').addEventListener('click', function () {
    // Vacía la hoja y conserva la lista de stickers (demos/<plugin>.js)
    if (!X || !listo || !window.VACIAR) return;
    empezo = true;
    cerrar();
    Promise.resolve(window.VACIAR(X)).catch(function (e) { console.error(e); });
  });
  [].forEach.call(caja.querySelectorAll('.demo-tonos [data-tono]'), function (b) {
    b.addEventListener('click', function () {
      tono = b.dataset.tono;
      vent.dataset.tono = tono;
      [].forEach.call(caja.querySelectorAll('.demo-tonos [data-tono]'), function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      if (X) X.postMessage({ tono: tono }, '*');
    });
  });
  // ≡ de la pestaña: como en Illustrator, su única opción abre la configuración del plugin
  var nat = caja.querySelector('.demo-nat'), menu = caja.querySelector('.demo-menu');
  nat.addEventListener('click', function (e) { e.stopPropagation(); menu.hidden = !menu.hidden; });
  // StickNest abre su configuración con «conf» y GridNest con «abrir»: se mandan los dos
  menu.querySelector('button').addEventListener('click', function () { menu.hidden = true; if (X) X.postMessage({ conf: true, abrir: true }, '*'); });
  // Un clic fuera del panel cierra sus menús, como en Illustrator
  document.addEventListener('pointerdown', function (e) {
    if (!e.target.closest('.demo-pestana')) menu.hidden = true;
    // Un clic en cualquier otro lado de la página cierra el globo (salvo en la lista, que lo cambia)
    if (abierto && !e.target.closest('.leyenda [data-n]')) cerrar();
    if (X) X.postMessage({ fuera: true }, '*');
  });
})();
