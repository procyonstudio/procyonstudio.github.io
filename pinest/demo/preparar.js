// Demo de PiNest en la web: carga en el panel real los broches de ejemplo de la tienda (demo/ejemplos).
// Lo llama demo.js cada vez que el panel termina de cargar. X: la ventana del panel.
// Milímetros por defecto (pedido del usuario), como el plugin; se cambia en ≡ › Configuración
window.PREPARAR = function (X, lang) { return X.demoCargar(lang); };

// Cuando la demo se ve en pantalla: rellena los que lo necesitan, como el botón «Rellenar pendientes»
window.EMPEZAR = async function (X) {
  var b = X.document.getElementById('fillall');
  if (b && !b.disabled && !b.hidden) b.click();
};

// «Reiniciar demo»: cada broche vuelve a su posición inicial, en Automático y sin rellenos. La lista queda.
window.VACIAR = function (X) {
  // Si se limpió la lista, vuelven los broches de ejemplo
  if (!X.eval('items.length')) return X.demoCargar(X.eval('S.lang'));
  X.eval(`for(const o of items){fit(o);o.mode='auto';o.color='';o.fills={};o.prev=null;o.free=false;analyse(o)}
    hist=[];finished=false;dropper=false;if(items.length)go(0);ui();note()`);
};
