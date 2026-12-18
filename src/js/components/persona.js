// Quién está entrenando: Lean o Nat.
//
// Era el mismo control escrito cuatro veces. Tres copias del toggle de dos
// píldoras (home, historial, progreso) y una del botón redondo (rutinas), con
// cuatro handlers pegados a mano. Ya habían divergido en algo que se nota:
// SÓLO el de Home bajaba de Firestore después de cambiar (home.js:72-80). En
// las otras tres cambiabas de persona y veías datos viejos — las sesiones que
// el otro dispositivo había escrito no estaban. Mismo control, cuatro
// comportamientos.
//
// Acá hay uno solo. El botón redondo y no las píldoras, por dos razones
// medidas: las píldoras ocupaban 155px de los 358 del header (el 43%) y median
// 33px de alto, once por debajo del mínimo táctil de 44pt. El redondo ocupa 44
// y mide 44.
//
// OJO con el vocabulario: "Usuario" es la pantalla de la cuenta de Google, que
// es una sola y compartida. Esto es la PERSONA, que son dos. Son cosas
// distintas y por eso este componente no aparece en esa pantalla.
import { store } from '../../store.js';
import { showToastAction } from './toast.js';

export const PERSONAS = ['Lean', 'Nat'];

export function otraPersona(u) {
  return u === PERSONAS[0] ? PERSONAS[1] : PERSONAS[0];
}

// `readonly` es para la pantalla de entrenar: ahí la persona ya quedó fijada
// al arrancar (workout.js congela `workoutState.usuario`) y cambiarla a mitad
// no reatribuye nada, así que mostrarla como botón mentiría.
export function botonPersona({ readonly = false, usuario = null } = {}) {
  const u = usuario || store.getActiveUser();
  if (readonly) {
    return `<span class="persona-activa persona-activa--fija" aria-label="Entrenando: ${u}">${u[0]}</span>`;
  }
  return `<button class="persona-activa" data-persona-switch
            aria-label="Persona activa: ${u}. Tocá para cambiar a ${otraPersona(u)}.">${u[0]}</button>`;
}

// Deja al día TODOS los botones que haya en pantalla, no sólo el que tocaste:
// el `aria-label` se mutaba a mano dentro de cada handler y se olvidaba.
function refrescarBotones(u) {
  document.querySelectorAll('[data-persona-switch]').forEach(b => {
    b.textContent = u[0];
    b.setAttribute('aria-label', `Persona activa: ${u}. Tocá para cambiar a ${otraPersona(u)}.`);
  });
}

export async function cambiarPersona(u, alCambiar, { avisar = true } = {}) {
  store.setActiveUser(u);
  document.body.setAttribute('data-usuario', u);
  refrescarBotones(u);
  alCambiar?.(u);

  // Un toque y listo, sin confirmación: cambiar de persona pasa una vez por
  // día y confirmarlo entrena a confirmar sin leer. Pero es un toggle a ciegas
  // —no previsualiza a quién vas— y está a 4px de tres botones de 44, así que
  // queda el deshacer, que es la misma red sin el peaje.
  if (avisar) {
    showToastAction(`Ahora sos ${u}`, 'Deshacer',
      () => cambiarPersona(otraPersona(u), alCambiar, { avisar: false }));
  }

  // Esto lo hacía sólo Home. Sin bajar, al cambiar de persona ves su estado
  // como quedó en ESTE aparato, sin las sesiones que escribió en el otro.
  try {
    const { downloadAllData } = await import('../services/sync.js');
    if (await downloadAllData()) alCambiar?.(u);
  } catch {}
}

// Engancha cualquier botón de persona que haya dentro de `container`.
export function bindPersona(container, alCambiar) {
  container.querySelectorAll('[data-persona-switch]').forEach(btn => {
    btn.addEventListener('click', () => {
      cambiarPersona(otraPersona(store.getActiveUser()), alCambiar);
    });
  });
}
