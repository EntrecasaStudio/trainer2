// Miniatura animada de un ejercicio. Tocarla abre el detalle.
//
// El dibujo se arma recién cuando la miniatura entra en pantalla: el catálogo
// tiene más de 260 y armarlas todas juntas trababa el primer scroll.
import { animacionDe, musculosActivos } from '../../animaciones.js';
import { figuraSvg, animar } from '../../utils/figura.js';
import { EJERCICIOS_CATALOGO } from '../../ejercicios-catalogo.js';
import { getGrupoColor } from '../../utils/format.js';

/** HTML del botón, o '' si el ejercicio no tiene figura (los creados a mano). */
export function miniFigura(nombre, clase = '') {
  if (!animacionDe(nombre)) return '';
  const grupo = EJERCICIOS_CATALOGO.find(e => e.nombre === nombre)?.grupo;
  return `<button type="button" class="mini-figura ${clase}" data-figura="${nombre}" style="--grupo-color:${getGrupoColor(grupo)};" aria-label="Ver cómo se hace ${nombre}"></button>`;
}

function dibujar(b) {
  if (b.firstElementChild) return;
  const anim = animacionDe(b.dataset.figura);
  b.innerHTML = figuraSvg(anim, musculosActivos(b.dataset.figura), 0.5);
  animar(b.firstElementChild, anim);
}

let ojo = null;
export function montarFiguras(raiz, alTocar) {
  if (!ojo && typeof IntersectionObserver !== 'undefined') {
    ojo = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { ojo.unobserve(e.target); dibujar(e.target); }
    }), { rootMargin: '200px' });
  }
  raiz.querySelectorAll('.mini-figura').forEach(b => {
    if (ojo) ojo.observe(b); else dibujar(b);
    if (alTocar) b.addEventListener('click', (e) => { e.stopPropagation(); alTocar(b.dataset.figura); });
  });
}
