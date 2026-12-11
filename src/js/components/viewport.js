// Publica el viewport VISUAL como custom properties en <html>.
//
// Por qué hace falta: iOS no encoge el layout viewport cuando se abre el
// teclado. Un `position: fixed; inset: 0` se sigue midiendo contra la pantalla
// entera, así que el borde de abajo queda DETRÁS del teclado. Los bottom sheets
// de la app están anclados abajo, así que un sheet corto —el de buscar cuando
// no hay resultados, por ejemplo— desaparece completo.
//
// `dvh` no alcanza: sigue el alto de la barra de direcciones, no el del
// teclado. En iOS el teclado no cambia el layout viewport, así que 100dvh es lo
// mismo que 100vh con el teclado abierto.
//
// Las tres variables se escriben en <html> una sola vez por frame y las lee el
// CSS. Nadie más necesita escuchar nada: un listener por modal sería el que sí
// pierde memoria.

const vv = window.visualViewport;
let pendiente = 0;

function aplicar() {
  pendiente = 0;
  const root = document.documentElement;
  // Alto y desplazamiento del área realmente visible.
  root.style.setProperty('--vv-height', Math.round(vv.height) + 'px');
  root.style.setProperty('--vv-top', Math.round(vv.offsetTop) + 'px');
  // Alto del teclado, por si algo necesita apoyarse justo arriba de él.
  const teclado = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
  root.style.setProperty('--kb-height', Math.round(teclado) + 'px');
  root.classList.toggle('kb-open', teclado > 80);
}

export function initViewportVars() {
  if (!vv) return;   // sin soporte, los fallback del CSS alcanzan

  // Hacen falta los DOS eventos. iOS dispara 'scroll' sin 'resize' cuando
  // empuja la página para dejar a la vista el campo enfocado: ahí cambia
  // offsetTop y no cambia height. Con sólo 'resize' el sheet se desalinea.
  const alCambiar = () => {
    if (!pendiente) pendiente = requestAnimationFrame(aplicar);
  };
  vv.addEventListener('resize', alCambiar);
  vv.addEventListener('scroll', alCambiar);
  window.addEventListener('orientationchange', alCambiar);
  aplicar();
}
