// Demo de StickNest en la web: deja el panel real como en las imágenes de la tienda
// (12×18 y Carta en dólares, pulgadas) y le carga los stickers de ejemplo propios de disenos.js.
// Abre en «Ordenar» (pedido del usuario) y con las hojas vacías: solo se acomoda al pulsar Generar.
// Lo llama demo.js cada vez que el panel termina de cargar. X: la ventana del panel.
window.PREPARAR = async function (X, lang) {
  const en = lang === 'en';
  X.eval(`lang='${lang}';unit='in';currency='USD';
    presets.forEach((p,i)=>{p.name=['12×18','${en ? 'Letter' : 'Carta'}'][i%2]+(p.marks?' ${en ? 'Cut' : 'Corte'}':'');p.cost=i%2?.9:1.8;p.cur='USD'});
    for(const m of[0,1])SH[m]=presets.filter(p=>!!p.blocks===!!m).map(copy);mode=0;sheets=SH[mode];items=[];
    applyLang();showMode();renderItems();renderSheets();
    window.pon=(c,n,s,q)=>{const o=toItem(c,c.width,c.height,n+'.png',300,q);o.size=s;items.push(o)};`);
  // Ocho dibujos propios: los seis primeros con 5 copias y los otros con 4
  for (const [i, k] of LLA.entries()) {
    const im = new Image();
    im.src = svgUrl(DIS[k].svg);
    await im.decode();
    const c = X.document.createElement('canvas');
    c.width = c.height = 1000;
    c.getContext('2d').drawImage(im, 0, 0, 1000, 1000);
    X.pon(c, DIS[k].name, DIS[k].size, i < 6 ? 5 : 4);
  }
  X.eval('renderItems();ui();draw()');
  // Centímetros por defecto (pedido del usuario): con el mismo menú de unidad del panel; se cambia en ≡ › Configuración
  const u = X.document.getElementById('unit');
  if (u) { u.value = 'cm'; u.dispatchEvent(new X.Event('change', { bubbles: true })); }
  // La búsqueda queda en «Más ahorro (40 s)»: con eso se grabaron los resultados de la demo
  const b = X.document.getElementById('effort');
  b.value = '40';
  b.dispatchEvent(new X.Event('change', { bubbles: true }));
};

// Cuando la demo se ve en pantalla no acomoda nada: las hojas quedan vacías hasta pulsar Generar
window.EMPEZAR = function (X) { X.eval("say(tr('Pulsa Generar para ver cómo se acomodan las piezas.'))"); };

// «Reiniciar demo»: deja la hoja vacía y conserva la lista de stickers, las hojas y los ajustes.
// Si está generando, primero lo detiene (como el botón Detener). Vacía el acomodo de los dos modos.
window.VACIAR = async function (X) {
  if (X.eval('running')) {
    X.eval('stopped=true;Sparrow.stopAll()');
    for (let i = 0; i < 100 && X.eval('running'); i++) await new Promise(r => setTimeout(r, 100));
  }
  X.eval(`for(const k of KEPT)if(k){k.cur=null;k.plans=[];k.tab=0}
    cur=null;plans=[];tab=0;tabs();showPlans();ui();draw();say(tr('Pulsa Generar para ver cómo se acomodan las piezas.'))`);
};
