// Interfaz del generador de rutinas.
//
// Arma rutinas nuevas para un lugar. No toca el calendario: eso es del
// planificador. Se usa cuando aparece un lugar nuevo, o cuando se quiere una
// tanda fresca para uno que ya existe.
//
// Cinco pasos: lugar, cuántas, forma del día, énfasis y vista previa. No
// escribe nada hasta el último botón.

import { openModal, closeModal } from '../components/modal.js';
import { showToast, showToastAction } from '../components/toast.js';
import { store } from '../../store.js';
import { getLugares, getLugar, getEquipoDeLugar } from '../../lugares.js';
import { EJERCICIOS_CATALOGO, GRUPOS_MUSCULARES } from '../../ejercicios-catalogo.js';
import { estaDisponible } from '../../equipamiento.js';
import { generarPrograma, letrasSugeridas, MINIMO_ANILLO, perfilDeUsuario,
         distribucionDeUsuario, normalizarDistribucion } from '../../generador.js';
import { auditarAdyacencia } from '../../adyacencia.js';
import { rutinasDeLugar } from '../../planificador.js';

let G = null;

function usuariosConocidos() {
  const de = new Set(store.getAll(store.KEYS.rutinas).map(r => r.usuario).filter(Boolean));
  if (!de.size) { de.add('Lean'); de.add('Nat'); }
  return [...de];
}

function disponiblesEn(lugarId) {
  const eq = getEquipoDeLugar(lugarId);
  return EJERCICIOS_CATALOGO.filter(e => eq === null || estaDisponible(e, eq));
}

// El lugar con más rutinas de esa persona es el que mejor describe su programa:
// de ahí se mide la forma. No se le pregunta cuál, porque la respuesta correcta
// es siempre "donde entreno siempre".
function lugarDeReferencia(usuario) {
  const rutinas = store.getAll(store.KEYS.rutinas)
    .filter(r => r.usuario === usuario && !r.deletedAt && r.lugar);
  const cuenta = new Map();
  for (const r of rutinas) cuenta.set(r.lugar, (cuenta.get(r.lugar) || 0) + 1);
  let mejor = null;
  for (const [l, n] of cuenta) if (!mejor || n > mejor.n) mejor = { l, n };
  return mejor?.l || null;
}

// Arranca la forma del día desde las rutinas que la persona YA tiene, en vez de
// desde números fijos. Si no hay nada de dónde medir, deja los de siempre.
function aplicarPerfil() {
  const ref = lugarDeReferencia(G.usuario);
  const p = perfilDeUsuario(store.getAll(store.KEYS.rutinas), G.usuario, { lugar: ref });
  G.perfil = p;
  if (!p) return;
  // El lugar nuevo no cambia la FORMA del día, sólo qué ejercicios entran: eso
  // lo filtra el equipamiento más adelante.
  G.circuitos = p.circuitos;
  G.ejerciciosPorCircuito = p.ejerciciosPorCircuito;
  G.series = p.series;
  G.reps = p.reps;
  G.hiit = p.hiit.activo;
  G.alternancia = p.alternancia;
  G.plantillas = p.plantillas;
  G.hiitDetalle = p.hiit;
}

// Mide el reparto por grupo muscular que la persona YA viene haciendo y lo deja
// como punto de partida del paso de reparto, redondeado a enteros para que se
// pueda tocar con los botones. El redondeo puede no dar 100 exacto y no importa:
// el generador normaliza, así que lo que cuenta es la proporción entre grupos.
// Se guarda aparte lo medido, para poder ofrecer "volver a lo que venís
// haciendo" después de que el usuario lo haya tocado.
function aplicarReparto() {
  const ref = lugarDeReferencia(G.usuario);
  const d = distribucionDeUsuario(store.getAll(store.KEYS.rutinas), G.usuario, { lugar: ref });
  G.repartoMedido = d;
  if (!d) { G.reparto = null; return; }
  const pct = {};
  for (const g of GRUPOS_MUSCULARES) {
    if (g === 'HIIT') continue;
    pct[g] = Math.round((d.porGrupo[g] || 0) * 100);
  }
  G.reparto = pct;
  G.repartoBase = { ...pct };
}

function repartoTocado() {
  if (!G.reparto || !G.repartoBase) return false;
  return Object.keys(G.reparto).some(g => G.reparto[g] !== G.repartoBase[g]);
}

// ── Render ─────────────────────────────────────────────────────────────────

const PASOS = ['lugar', 'cuantas', 'forma', 'ejercicios', 'reparto', 'previa'];

function render() {
  const body = document.querySelector('#modal-overlay .modal-body');
  if (!body) return;
  const paso = PASOS[G.paso];
  const puntos = PASOS.map((_, i) =>
    `<span class="wiz-dot ${i === G.paso ? 'actual' : (i < G.paso ? 'hecho' : '')}"></span>`).join('');

  const cuerpo = { lugar: pLugar, cuantas: pCuantas, forma: pForma,
                   ejercicios: pEjercicios, reparto: pReparto, previa: pPrevia }[paso]();
  const ultimo = G.paso === PASOS.length - 1;

  body.innerHTML = `
    <div class="wiz">
      <div class="wiz-dots">${puntos}</div>
      <div class="wiz-content">${cuerpo}</div>
      <div class="wiz-nav">
        <button class="btn btn-secondary" data-gen="atras">${G.paso === 0 ? 'Cancelar' : 'Atrás'}</button>
        <button class="btn btn-primary" data-gen="${ultimo ? 'crear' : 'siguiente'}" ${puedeSeguir(paso) ? '' : 'disabled'}>
          ${ultimo ? `Crear ${G.resultado?.rutinas.length || ''} rutinas` : 'Siguiente'}
        </button>
      </div>
    </div>`;
  bind(body);
}

function puedeSeguir(paso) {
  if (paso === 'lugar') return !!G.lugar && !!G.usuario;
  if (paso === 'cuantas') return G.letras >= 1;
  return true;
}

function pLugar() {
  const us = usuariosConocidos();
  return `
    <h3 class="wiz-titulo">¿Para quién?</h3>
    <div class="plan-usuarios">
      ${us.map(u => `<button class="plan-usuario ${G.usuario === u ? 'activo' : ''}" data-usuario="${u}">${u}</button>`).join('')}
    </div>
    <h3 class="wiz-titulo" style="margin-top:var(--space-lg);">¿Dónde?</h3>
    <div class="lugares-lista">
      ${getLugares().map(l => {
        const ej = disponiblesEn(l.id).length;
        const ya = G.usuario ? rutinasDeLugar(store.getAll(store.KEYS.rutinas), G.usuario, l.id).length : 0;
        return `<button class="lugares-fila ${G.lugar === l.id ? 'elegida' : ''}" data-lugar="${l.id}">
          <span class="lugares-punto" style="background:${l.color};"><i class="ph ${l.icono}"></i></span>
          <span class="lugares-texto">
            <span class="lugares-nombre">${l.nombre}</span>
            <span class="lugares-detalle">${ej} ejercicios · ${ya} rutinas de ${G.usuario || '—'}</span>
          </span>
        </button>`;
      }).join('')}
    </div>`;
}

function pCuantas() {
  const rutinas = G.letras * 2;
  return `
    <h3 class="wiz-titulo">¿Cuántas sesiones vas a hacer ahí?</h3>
    <p class="wiz-ayuda">De acá sale cuántas rutinas generar. No tiene sentido armar veinte para dos semanas de viaje.</p>
    ${G.sesionesDelTramo ? `<div class="plan-ok" style="margin-bottom:var(--space-sm);">
      <i class="ph ph-calendar-check"></i> ${G.sesionesDelTramo} sesiones, contadas del tramo que armaste
    </div>` : ''}
    <div class="plan-atajos" style="flex-wrap:wrap;">
      ${[['6 (2 semanas)', 6], ['12 (1 mes)', 12], ['24 (2 meses)', 24], ['36 (3 meses)', 36]].map(([t, n]) =>
        `<button class="plan-atajo ${G.sesiones === n ? 'activo' : ''}" data-sesiones="${n}" style="flex:1 1 46%;">${t}</button>`).join('')}
    </div>

    <div class="gen-letras">
      <span>Rutinas a generar</span>
      <div class="gen-stepper">
        <button data-letras="-1">−</button>
        <strong>${rutinas}</strong>
        <button data-letras="1">+</button>
      </div>
    </div>
    <p class="wiz-ayuda">${G.letras} letras × press y pull. Cada rutina vuelve cada ${rutinas} sesiones.</p>
    ${rutinas < MINIMO_ANILLO ? `<div class="plan-alerta suave">
      Con menos de ${MINIMO_ANILLO} rutinas cada una es vecina de todas y la regla de adyacencia deja de tener sentido: vas a repetir ejercicios de un día para el otro.
    </div>` : ''}`;
}

function pForma() {
  const p = G.perfil;
  const circuitos = p ? Object.entries(p.plantillas)
    .map(([foco, pl]) => `<div class="gen-perfil-foco"><strong>${foco === 'pull' ? 'Pull' : foco === 'press' ? 'Press' : 'Día'}</strong>${
      pl.map(c => `<span class="gen-perfil-circ">${c.nombre}</span>`).join('')
    }${p.hiit.activo ? '<span class="gen-perfil-circ">HIIT</span>' : ''}</div>`).join('') : '';
  return `
    ${p ? `<div class="gen-perfil">
      <div class="gen-perfil-top"><i class="ph ph-copy"></i> Medido en tus ${p.muestra.rutinas} rutinas${
        p.muestra.lugar ? ' de ' + (getLugar(p.muestra.lugar)?.corto || p.muestra.lugar) : ''}</div>
      ${circuitos}
      <p class="wiz-ayuda" style="margin:var(--space-xs) 0 0;">Los circuitos son los tuyos. Lo que cambia es qué ejercicios entran, según el equipamiento del lugar nuevo.</p>
    </div>` : ''}

    <h3 class="wiz-titulo">¿Cómo es un día?</h3>
    ${[['circuitos', 'Circuitos por día', 2, 6],
       ['ejerciciosPorCircuito', 'Ejercicios por circuito', 2, 5]].map(([k, label, min, max]) => `
      <div class="gen-letras">
        <span>${label}</span>
        <div class="gen-stepper">
          <button data-campo="${k}" data-delta="-1" ${G[k] <= min ? 'disabled' : ''}>−</button>
          <strong>${G[k]}</strong>
          <button data-campo="${k}" data-delta="1" ${G[k] >= max ? 'disabled' : ''}>+</button>
        </div>
      </div>`).join('')}

    <div class="gen-letras">
      <span>Cierra con HIIT</span>
      <button class="gen-toggle ${G.hiit ? 'activo' : ''}" data-gen="hiit">${G.hiit ? 'Sí' : 'No'}</button>
    </div>

    <div class="gen-letras">
      <span>Series · reps por defecto</span>
      <div class="gen-stepper">
        <button data-campo="series" data-delta="-1" ${G.series <= 1 ? 'disabled' : ''}>−</button>
        <strong>${G.series}×${G.reps}</strong>
        <button data-campo="series" data-delta="1" ${G.series >= 5 ? 'disabled' : ''}>+</button>
      </div>
    </div>
    <p class="wiz-ayuda">Son ${G.circuitos * G.ejerciciosPorCircuito} ejercicios por día${G.hiit ? ', contando el circuito de HIIT' : ''}.</p>

    <h3 class="wiz-titulo" style="margin-top:var(--space-lg);">Progresión</h3>
    <p class="wiz-ayuda">Un ancla es un ejercicio que se repite espaciado en vez de aparecer una sola vez. Sin anclas, la mitad de los ejercicios sale una vez cada ${Math.round(G.letras * 2 / 3)} semanas, que no alcanza para progresar en nada.</p>
    <div class="gen-letras">
      <span>Ejercicios ancla</span>
      <div class="gen-stepper">
        <button data-campo="anclas" data-delta="-1" ${G.anclas <= 0 ? 'disabled' : ''}>−</button>
        <strong>${G.anclas || 'ninguno'}</strong>
        <button data-campo="anclas" data-delta="1" ${G.anclas >= 10 ? 'disabled' : ''}>+</button>
      </div>
    </div>
    ${G.anclas > 0 ? `<div class="gen-letras">
      <span>Veces que aparece cada uno</span>
      <div class="gen-stepper">
        <button data-campo="aparicionesPorAncla" data-delta="-1" ${G.aparicionesPorAncla <= 2 ? 'disabled' : ''}>−</button>
        <strong>${G.aparicionesPorAncla}</strong>
        <button data-campo="aparicionesPorAncla" data-delta="1" ${G.aparicionesPorAncla >= 6 ? 'disabled' : ''}>+</button>
      </div>
    </div>` : ''}`;
}

// ── Paso: elegir ejercicios a mano ─────────────────────────────────────────
//
// Dos marcas por ejercicio, independientes: "lo quiero" lo mete sí o sí, "no lo
// quiero" lo saca del todo. Sin marcar, el generador decide, que es lo que
// hacía antes y sigue siendo lo normal.
//
// La lista es de 250 ejercicios, así que va en acordeón por grupo y con
// buscador. Lo que se muestra es sólo lo hacible en ESE lugar: marcar algo que
// el equipamiento no permite sería prometer lo que no se puede cumplir.

function filaEjercicio(e) {
  const si = G.obligatorios.has(e.nombre);
  const no = G.excluidos.has(e.nombre);
  return `<div class="gen-ej-fila ${si ? 'si' : ''} ${no ? 'no' : ''}">
    <span class="gen-ej-nombre">${e.nombre}</span>
    <button class="gen-ej-marca ${si ? 'activa' : ''}" data-marca="si" data-ej="${e.nombre.replace(/"/g, '&quot;')}"
      aria-pressed="${si}" aria-label="Quiero ${e.nombre}"><i class="ph ph-check"></i></button>
    <button class="gen-ej-marca ${no ? 'activa' : ''}" data-marca="no" data-ej="${e.nombre.replace(/"/g, '&quot;')}"
      aria-pressed="${no}" aria-label="No quiero ${e.nombre}"><i class="ph ph-x"></i></button>
  </div>`;
}

function listaEjercicios() {
  const disp = disponiblesEn(G.lugar);
  const q = (G.busquedaEj || '').trim().toLowerCase();

  if (q) {
    const hit = disp.filter(e =>
      e.nombre.toLowerCase().includes(q) || (e.tags || '').toLowerCase().includes(q));
    if (!hit.length) return `<p class="wiz-ayuda">Ningún ejercicio de este lugar coincide con "${q}".</p>`;
    return hit.slice(0, 40).map(filaEjercicio).join('') +
      (hit.length > 40 ? `<p class="wiz-ayuda">y ${hit.length - 40} más. Afiná la búsqueda.</p>` : '');
  }

  if (G.soloMarcados) {
    const marcados = disp.filter(e => G.obligatorios.has(e.nombre) || G.excluidos.has(e.nombre));
    if (!marcados.length) return `<p class="wiz-ayuda">Todavía no marcaste ninguno.</p>`;
    return marcados.map(filaEjercicio).join('');
  }

  return GRUPOS_MUSCULARES.map(g => {
    const delGrupo = disp.filter(e => e.grupo === g);
    if (!delGrupo.length) return '';
    const marcados = delGrupo.filter(e => G.obligatorios.has(e.nombre) || G.excluidos.has(e.nombre)).length;
    const abierto = G.grupoAbierto === g;
    return `<div class="gen-ej-grupo">
      <button class="gen-ej-cabecera ${abierto ? 'abierto' : ''}" data-abrir-grupo="${g}" aria-expanded="${abierto}">
        <i class="ph ${abierto ? 'ph-caret-down' : 'ph-caret-right'}"></i>
        <span>${g}</span>
        <span class="gen-ej-cuenta">${marcados ? `${marcados} marcado${marcados > 1 ? 's' : ''} · ` : ''}${delGrupo.length}</span>
      </button>
      ${abierto ? delGrupo.map(filaEjercicio).join('') : ''}
    </div>`;
  }).join('');
}

function pEjercicios() {
  const disp = disponiblesEn(G.lugar);
  const si = [...G.obligatorios].filter(n => disp.some(e => e.nombre === n)).length;
  const no = [...G.excluidos].filter(n => disp.some(e => e.nombre === n)).length;
  return `
    <h3 class="wiz-titulo">¿Hay alguno que quieras sí o sí, o ninguno?</h3>
    <p class="wiz-ayuda">Opcional. Lo que marques con el tilde entra en el programa y se repite espaciado, como un ancla. Lo que marques con la cruz no aparece nunca. El resto lo elige el generador, como hasta ahora.</p>

    <div class="gen-ej-barra">
      <input type="search" class="gen-ej-buscar" placeholder="Buscar ejercicio…"
        value="${(G.busquedaEj || '').replace(/"/g, '&quot;')}" aria-label="Buscar ejercicio">
    </div>
    ${si || no ? `<div class="gen-ej-resumen">
      ${si ? `<span class="gen-ej-pill si"><i class="ph ph-check"></i> ${si} que querés</span>` : ''}
      ${no ? `<span class="gen-ej-pill no"><i class="ph ph-x"></i> ${no} que no</span>` : ''}
      <button class="plan-link" data-gen="ver-marcados">${G.soloMarcados ? 'ver todos' : 'ver sólo los marcados'}</button>
      <button class="plan-link" data-gen="limpiar-marcas">borrar marcas</button>
    </div>` : ''}

    <div class="gen-ej-lista" id="gen-ej-lista">${listaEjercicios()}</div>
    <p class="wiz-ayuda">${disp.length} ejercicios hacibles en ${getLugar(G.lugar)?.corto || 'este lugar'}.</p>`;
}

// ── Paso: reparto por grupo muscular ───────────────────────────────────────
//
// Arranca en lo que la persona YA viene haciendo, medido sobre sus rutinas, no
// en un reparto teórico. La idea es que no tenga que inventar porcentajes: ve
// los suyos y corrige el que quiera.

function pReparto() {
  const d = G.repartoMedido;
  const disp = disponiblesEn(G.lugar);
  const grupos = GRUPOS_MUSCULARES.filter(g => g !== 'HIIT');
  const total = G.reparto ? grupos.reduce((a, g) => a + (G.reparto[g] || 0), 0) : 0;
  const max = Math.max(...grupos.map(g => G.reparto?.[g] || 0), 1);

  if (!G.reparto) {
    return `
      <h3 class="wiz-titulo">Reparto por grupo</h3>
      <div class="plan-alerta suave">Todavía no hay rutinas de ${G.usuario} de las que medir el reparto. El generador va a usar el que salga de la forma del día.</div>`;
  }

  return `
    <h3 class="wiz-titulo">¿Cuánto de cada grupo?</h3>
    <div class="gen-perfil">
      <div class="gen-perfil-top"><i class="ph ph-chart-pie"></i> Esto es lo que ${G.usuario} viene haciendo: ${d.slots} ejercicios en ${d.rutinas} rutinas${
        d.lugar ? ' de ' + (getLugar(d.lugar)?.corto || d.lugar) : ''}</div>
      <p class="wiz-ayuda" style="margin:var(--space-xs) 0 0;">Dejalo como está si te sirve, o movelo. Es una preferencia, no una cuota exacta: los circuitos de tu día mandan sobre qué grupo puede entrar dónde.</p>
    </div>

    <div class="gen-reparto">
      ${grupos.map(g => {
        const v = G.reparto[g] || 0;
        const base = G.repartoBase?.[g] || 0;
        const n = disp.filter(e => e.grupo === g).length;
        const dif = v - base;
        // Un grupo en 0 no es lo mismo que un grupo sin ejercicios, y la
        // diferencia importa: en 0 el generador lo va a evitar casi del todo.
        // Que midiera 0 suele querer decir que el catálogo clasifica eso en otro
        // grupo —los circuitos PIERNAS·GLÚTEOS de Casa están llenos de
        // ejercicios que el catálogo llama Piernas—, no que no se entrene. Hay
        // que decirlo acá, no dejar que lo descubra viendo la barra en cero.
        const nota = n === 0 ? 'sin ejercicios acá'
          : v === 0 ? 'venís sin tocarlo' : null;
        return `<div class="gen-reparto-fila ${n === 0 ? 'vacio' : ''}">
          <span class="gen-reparto-label">${g}${nota ? ` <span class="gen-reparto-aviso">${nota}</span>` : ''}</span>
          <span class="wiz-barra-track"><span class="wiz-barra-fill" style="width:${Math.round(v / max * 100)}%"></span></span>
          <div class="gen-stepper gen-stepper-sm">
            <button data-reparto="${g}" data-delta="-5" ${v <= 0 ? 'disabled' : ''}>−</button>
            <strong>${v}%${dif ? `<span class="gen-reparto-dif">${dif > 0 ? '+' : ''}${dif}</span>` : ''}</strong>
            <button data-reparto="${g}" data-delta="5" ${n === 0 ? 'disabled' : ''}>+</button>
          </div>
        </div>`;
      }).join('')}
    </div>

    <div class="gen-reparto-pie">
      <span>Suma ${total}%</span>
      ${repartoTocado() ? `<button class="plan-link" data-gen="reset-reparto">volver a lo que venís haciendo</button>` : ''}
    </div>
    <p class="wiz-ayuda">No hace falta que dé 100: lo que importa es la proporción entre grupos. El HIIT no entra en la cuenta porque tiene su propio circuito.</p>`;
}

function pPrevia() {
  G.resultado = generarPrograma({
    usuario: G.usuario, letras: G.letras,
    lugarPorDia: { 1: G.lugar }, dias: [1],
    alternancia: G.alternancia,
    plantillas: G.plantillas,
    ejerciciosPorCircuito: G.ejerciciosPorCircuito,
    series: G.series, reps: G.reps,
    hiit: {
      activo: G.hiit,
      series: G.hiitDetalle?.series ?? 4,
      reps: G.hiitDetalle?.reps ?? '20',
      ejercicios: G.hiitDetalle?.ejercicios ?? G.ejerciciosPorCircuito,
    },
    sesgo: G.sesgo, semilla: G.semilla,
    anclas: G.anclas, aparicionesPorAncla: G.aparicionesPorAncla,
    distribucion: G.reparto, excluidos: [...G.excluidos], obligatorios: [...G.obligatorios],
  });
  const { rutinas, avisos, anclas, obligatorios, distribucion } = G.resultado;
  const paraAuditar = rutinas.map(r => ({
    nombre: `${r.foco === 'press' ? 'Press' : 'Pull'} ${r.letra}`, foco: r.foco, circuitos: r.circuitos,
  }));
  const choques = auditarAdyacencia(paraAuditar).choques.length;

  const slots = rutinas.flatMap(r => r.circuitos.flatMap(c => c.ejercicios.map(e => e.nombre)));
  const grupoDe = Object.fromEntries(EJERCICIOS_CATALOGO.map(e => [e.nombre, e.grupo]));
  const cuenta = {};
  slots.forEach(n => { const g = grupoDe[n] || '?'; cuenta[g] = (cuenta[g] || 0) + 1; });
  const veces = {};
  slots.forEach(n => { veces[n] = (veces[n] || 0) + 1; });
  const distintos = Object.keys(veces).length;
  const repetidos = distintos ? Math.round(Object.values(veces).filter(v => v === 1).length / distintos * 100) : null;
  const max = Math.max(...Object.values(cuenta), 1);
  const l = getLugar(G.lugar);

  return `
    <h3 class="wiz-titulo">Vista previa</h3>
    <div class="plan-total"><strong>${rutinas.length}</strong> rutinas para ${G.usuario} en ${l.corto}, ${slots.length} ejercicios en total</div>

    <div class="plan-nota ${choques ? 'aviso' : ''}">
      <i class="ph ${choques ? 'ph-warning' : 'ph-check-circle'}"></i>
      ${choques ? `${choques} choques de adyacencia` : 'Ningún ejercicio se repite en rutinas vecinas'}
    </div>

    <div class="wiz-barras" style="margin-top:var(--space-md);">
      ${distribucion?.pedida ? '<div class="gen-muestra-tit">Reparto conseguido · lo que pediste entre paréntesis</div>' : ''}
      ${GRUPOS_MUSCULARES.map(g => {
        const n = cuenta[g] || 0;
        const pct = Math.round((distribucion?.lograda[g] || 0) * 100);
        const ped = distribucion?.pedida?.[g] != null ? Math.round(distribucion.pedida[g] * 100) : null;
        // Más de 6 puntos por debajo de lo pedido es la diferencia que el
        // generador ya marca como aviso: se señala acá también para que se vea
        // en la barra y no sólo en la lista de avisos.
        const corto = ped != null && ped - pct > 6;
        return `<div class="wiz-barra">
          <span class="wiz-barra-label">${g}</span>
          <span class="wiz-barra-track"><span class="wiz-barra-fill ${corto ? 'corto' : ''}" style="width:${Math.round(n / max * 100)}%"></span></span>
          <span class="wiz-barra-num">${g === 'HIIT' || !distribucion?.pedida ? n
            : `${pct}%${ped != null ? ` <span class="${corto ? 'gen-barra-corto' : 'gen-barra-ped'}">(${ped})</span>` : ''}`}</span>
        </div>`;
      }).join('')}
    </div>

    ${Object.keys(obligatorios || {}).length ? `<div class="gen-anclas">
      <div class="gen-muestra-tit">Los que pediste sí o sí</div>
      ${Object.entries(obligatorios).map(([nm, veces]) => `<div class="gen-circ">
        <i class="ph ${veces ? 'ph-check-circle' : 'ph-warning'}"></i>
        <strong>${nm}</strong> · ${veces ? `${veces} ${veces === 1 ? 'vez' : 'veces'} en el ciclo` : 'no entró'}
      </div>`).join('')}
    </div>` : ''}

    ${G.excluidos.size ? `<div class="plan-nota">
      <i class="ph ph-prohibit"></i> ${G.excluidos.size} ejercicio${G.excluidos.size > 1 ? 's' : ''} que marcaste no aparece${G.excluidos.size > 1 ? 'n' : ''} en ninguna rutina
    </div>` : ''}

    ${anclas?.length ? `<div class="gen-anclas">
      <div class="gen-muestra-tit">Ejercicios ancla · se repiten para que puedas progresar</div>
      ${anclas.map(a => `<div class="gen-circ">
        <i class="ph ${veces[a] ? 'ph-check-circle' : 'ph-warning'}"></i>
        <strong>${a}</strong> · ${veces[a] ? `${veces[a]} ${veces[a] === 1 ? 'vez' : 'veces'} en el ciclo` : 'no entró en ninguna rutina'}
      </div>`).join('')}
    </div>` : ''}

    ${repetidos !== null ? `<div class="plan-nota ${repetidos > 25 ? 'aviso' : ''}">
      <i class="ph ph-repeat"></i> ${distintos} ejercicios distintos${repetidos > 25
        ? `, pero ${repetidos}% aparece una sola vez en todo el ciclo: eso no da tiempo a progresar.`
        : `, cada uno unas ${(slots.length / distintos).toFixed(1)} veces.`}
    </div>` : ''}

    ${avisos.length ? `<div class="wiz-aviso"><ul>${[...new Set(avisos.map(a => a.detalle))].slice(0, 4).map(d => `<li>${d}</li>`).join('')}</ul></div>` : ''}

    <div class="gen-muestra">
      <div class="gen-muestra-tit">${rutinas[0]?.foco === 'press' ? 'Press' : 'Pull'} A, como ejemplo
        <button class="plan-link" data-gen="otra">otra variante</button>
      </div>
      ${(rutinas[0]?.circuitos || []).map(c => `
        <div class="gen-circ"><strong>${c.nombre}</strong>: ${c.ejercicios.map(e => `${e.nombre} (${e.series}×${e.reps})`).join(', ')}</div>
      `).join('')}
    </div>`;
}

// ── Eventos ────────────────────────────────────────────────────────────────

// Los handlers de la lista de ejercicios van aparte porque se vuelven a
// enganchar cuando el buscador redibuja sólo esa parte.
//
// Las marcas redibujan sólo la fila, no la lista entera: con la lista entera se
// pierde la posición del scroll en cada toque, y marcar cinco ejercicios
// seguidos de un grupo largo se vuelve imposible.
function bindLista(body) {
  const lista = body.querySelector('#gen-ej-lista');
  if (!lista) return;
  lista.querySelectorAll('[data-abrir-grupo]').forEach(b => b.addEventListener('click', () => {
    G.grupoAbierto = G.grupoAbierto === b.dataset.abrirGrupo ? null : b.dataset.abrirGrupo;
    lista.innerHTML = listaEjercicios();
    bindLista(body);
  }));
  lista.querySelectorAll('[data-marca]').forEach(b => b.addEventListener('click', () => {
    const nombre = b.dataset.ej;
    // Las dos marcas se excluyen: marcar "lo quiero" saca "no lo quiero" y al
    // revés. Dejarlas convivir obligaba al generador a resolver a ciegas una
    // contradicción que el usuario puede no haber notado que creó.
    if (b.dataset.marca === 'si') {
      G.excluidos.delete(nombre);
      G.obligatorios.has(nombre) ? G.obligatorios.delete(nombre) : G.obligatorios.add(nombre);
    } else {
      G.obligatorios.delete(nombre);
      G.excluidos.has(nombre) ? G.excluidos.delete(nombre) : G.excluidos.add(nombre);
    }
    const fila = b.closest('.gen-ej-fila');
    const ej = EJERCICIOS_CATALOGO.find(e => e.nombre === nombre);
    if (fila && ej) {
      fila.outerHTML = filaEjercicio(ej);
      bindLista(body);
    }
    // El resumen de arriba sí hay que refrescarlo, pero sin redibujar la lista.
    const resumen = body.querySelector('.gen-ej-resumen');
    const disp = disponiblesEn(G.lugar);
    const si = [...G.obligatorios].filter(n => disp.some(e => e.nombre === n)).length;
    const no = [...G.excluidos].filter(n => disp.some(e => e.nombre === n)).length;
    if (resumen) {
      if (!si && !no) render();                       // desaparece la barra entera
      else resumen.querySelectorAll('.gen-ej-pill').forEach(p => {
        const esSi = p.classList.contains('si');
        p.innerHTML = `<i class="ph ph-${esSi ? 'check' : 'x'}"></i> ${esSi ? `${si} que querés` : `${no} que no`}`;
        p.hidden = esSi ? !si : !no;
      });
    } else if (si || no) {
      render();                                       // aparece por primera vez
    }
  }));
}

function bind(body) {
  body.querySelectorAll('[data-usuario]').forEach(b => b.addEventListener('click', () => {
    // Cambiar de persona cambia la forma del día: Lean abre con PIERNAS·ESPALDA
    // y Nat con PIERNAS·GLÚTEOS. Hay que volver a medir.
    G.usuario = b.dataset.usuario; aplicarPerfil(); aplicarReparto(); render();
  }));
  body.querySelectorAll('.lugares-fila[data-lugar]').forEach(b => b.addEventListener('click', () => {
    // Las marcas son por lugar: un ejercicio marcado en Casa puede no existir
    // en el gimnasio nuevo. Cambiar de lugar las borra en vez de arrastrar
    // marcas que después no se pueden cumplir.
    if (G.lugar && G.lugar !== b.dataset.lugar) {
      G.obligatorios.clear(); G.excluidos.clear(); G.grupoAbierto = null; G.busquedaEj = '';
    }
    G.lugar = b.dataset.lugar; render();
  }));
  body.querySelectorAll('[data-sesiones]').forEach(b => b.addEventListener('click', () => {
    G.sesiones = +b.dataset.sesiones;
    G.letras = letrasSugeridas(G.sesiones);
    render();
  }));
  body.querySelectorAll('[data-letras]').forEach(b => b.addEventListener('click', () => {
    G.letras = Math.max(1, Math.min(13, G.letras + +b.dataset.letras));
    G.sesiones = null; render();
  }));
  body.querySelectorAll('[data-campo]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.campo;
    // anclas puede ser 0 ("ninguno"); el resto tiene piso 1.
    const piso = k === 'anclas' ? 0 : 1;
    G[k] = Math.max(piso, G[k] + +b.dataset.delta);
    render();
  }));
  body.querySelector('[data-gen="hiit"]')?.addEventListener('click', () => { G.hiit = !G.hiit; render(); });
  body.querySelectorAll('[data-grupo]').forEach(b => b.addEventListener('click', () => {
    const g = b.dataset.grupo;
    const v = G.sesgo[g] || 1;
    if (v >= 3) delete G.sesgo[g]; else G.sesgo[g] = v + 1;
    render();
  }));
  body.querySelector('[data-gen="otra"]')?.addEventListener('click', () => { G.semilla++; render(); });

  // ── Paso de ejercicios ──
  // El buscador redibuja SÓLO la lista. Con render() completo el input se
  // reemplaza en cada tecla y el teclado del teléfono pierde el foco: no se
  // puede escribir más de una letra.
  const buscador = body.querySelector('.gen-ej-buscar');
  buscador?.addEventListener('input', () => {
    G.busquedaEj = buscador.value;
    const lista = body.querySelector('#gen-ej-lista');
    if (lista) { lista.innerHTML = listaEjercicios(); bindLista(body); }
  });
  bindLista(body);

  body.querySelector('[data-gen="ver-marcados"]')?.addEventListener('click', () => {
    G.soloMarcados = !G.soloMarcados; G.busquedaEj = ''; render();
  });
  body.querySelector('[data-gen="limpiar-marcas"]')?.addEventListener('click', () => {
    G.obligatorios.clear(); G.excluidos.clear(); G.soloMarcados = false; render();
  });

  // ── Paso de reparto ──
  body.querySelectorAll('[data-reparto]').forEach(b => b.addEventListener('click', () => {
    const g = b.dataset.reparto;
    G.reparto[g] = Math.max(0, Math.min(100, (G.reparto[g] || 0) + +b.dataset.delta));
    render();
  }));
  body.querySelector('[data-gen="reset-reparto"]')?.addEventListener('click', () => {
    G.reparto = { ...G.repartoBase }; render();
  });

  body.querySelector('[data-gen="atras"]')?.addEventListener('click', () => {
    if (G.paso === 0) { closeModal(); return; }
    G.paso--; render();
  });
  body.querySelector('[data-gen="siguiente"]')?.addEventListener('click', () => {
    // Al salir del reparto se reescala a 100. Lo que cuenta es la proporción,
    // así que el generador normaliza igual; sin esto el paso decía "36%" y la
    // vista previa "31%" para lo mismo, que es la clase de diferencia que hace
    // dudar de todo lo demás que muestra la pantalla.
    if (PASOS[G.paso] === 'reparto' && G.reparto) {
      const norm = normalizarDistribucion(G.reparto);
      if (norm) for (const g of Object.keys(G.reparto)) G.reparto[g] = Math.round((norm[g] || 0) * 100);
    }
    G.paso++; render();
    document.querySelector('#modal-overlay .modal-body')?.scrollTo({ top: 0 });
  });
  body.querySelector('[data-gen="crear"]')?.addEventListener('click', crear);
}

// ── Escritura ──────────────────────────────────────────────────────────────

// Las letras arrancan después de las que el lugar ya tiene, para no pisar
// "Casa Press A" con una recién generada.
function primeraLetraLibre(usuario, lugar) {
  const nombres = new Set(store.getAll(store.KEYS.rutinas)
    .filter(r => r.usuario === usuario && r.lugar === lugar).map(r => r.nombre));
  const L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const corto = getLugar(lugar).corto;
  for (let i = 0; i < L.length; i++) {
    if (!nombres.has(`${corto} Press ${L[i]} — ${usuario}`) && !nombres.has(`${corto} Pull ${L[i]} — ${usuario}`)) return i;
  }
  return 0;
}

function crear() {
  const { rutinas } = G.resultado;
  const corto = getLugar(G.lugar).corto;
  const offset = primeraLetraLibre(G.usuario, G.lugar);
  const L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const ahora = new Date().toISOString();

  const nuevas = rutinas.map((r, i) => {
    const letra = L[(L.indexOf(r.letra) + offset) % L.length];
    const nombre = `${corto} ${r.foco === 'press' ? 'Press' : 'Pull'} ${letra} — ${G.usuario}`;
    return {
      id: crypto.randomUUID(),
      numero: `#G${String(i + 1).padStart(2, '0')}`,
      nombre, usuario: G.usuario, lugar: G.lugar,
      tipo: 'cross', foco: r.foco, semana_ciclo: (i % 2) + 1,
      circuitos: r.circuitos.map((c, ci) => ({
        id: crypto.randomUUID(), numero: ci + 1, nombre: c.nombre,
        ejercicios: c.ejercicios.map(e => ({
          id: crypto.randomUUID(), nombre: e.nombre, series: e.series, reps: e.reps, tipo: 'fuerza',
        })),
      })),
      generada: true, creadaEn: ahora,
      updatedAt: ahora, pendingSync: false,
    };
  });

  const previo = store.getAll(store.KEYS.rutinas);
  store.set(store.KEYS.rutinas, [...previo, ...nuevas]);
  closeModal();
  showToastAction(`${nuevas.length} rutinas creadas en ${corto}`, '↺ Deshacer', () => {
    const ids = new Set(nuevas.map(r => r.id));
    store.set(store.KEYS.rutinas, store.getAll(store.KEYS.rutinas).filter(r => !ids.has(r.id)));
    showToast('Rutinas descartadas');
    G.alTerminar?.();
  });
  G.alTerminar?.();
}

// ── Entrada pública ────────────────────────────────────────────────────────

// `sesiones` lo manda el planificador: son las que salen del tramo, o sea del
// rango de fechas por los días de la semana elegidos. Sin eso el generador
// arrancaba en 24 sesiones y armaba 24 rutinas para dos semanas de viaje, que
// es lo que su propio comentario dice que no hay que hacer.
export function openGenerador({ usuario, lugar = null, sesiones = null, alTerminar } = {}) {
  const us = usuariosConocidos();
  const ses = sesiones && sesiones > 0 ? sesiones : 24;
  G = {
    paso: 0,
    usuario: usuario || store.getActiveUser?.() || us[0],
    lugar,
    sesiones: ses, letras: letrasSugeridas(ses),
    sesionesDelTramo: sesiones && sesiones > 0 ? sesiones : null,
    circuitos: 5, ejerciciosPorCircuito: 3,
    hiit: true, series: 2, reps: '12',
    alternancia: 'press_pull', plantillas: null, hiitDetalle: null, perfil: null,
    sesgo: {}, semilla: 1,
    anclas: 6, aparicionesPorAncla: 4,
    obligatorios: new Set(), excluidos: new Set(),
    busquedaEj: '', grupoAbierto: null, soloMarcados: false,
    reparto: null, repartoBase: null, repartoMedido: null,
    resultado: null, alTerminar,
  };
  aplicarPerfil();
  aplicarReparto();
  openModal('Generar rutinas', '<div class="wiz"></div>', { onMount: render });
}
