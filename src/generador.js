// Generador de rutinas: arma rutinas nuevas para un lugar.
//
// Sólo rutinas. El calendario lo arma planificador.js.
//
// Lo que lo distingue de llenar circuitos al azar es que NO PUEDE construir un
// programa que viole la regla de adyacencia: cada ejercicio se consulta contra
// las cuatro rutinas vecinas antes de colocarse (ver adyacencia.js). Esa regla
// hasta ahora se verificaba a mano, después de los hechos.

import { EJERCICIOS_CATALOGO, findEjercicio } from './ejercicios-catalogo.js';
import { estaDisponible } from './equipamiento.js';
import { getEquipoDeLugar } from './lugares.js';
import { familiaDe, vecinos, focoDe } from './adyacencia.js';

// Azar reproducible: el mismo programa con la misma semilla da el mismo
// resultado, lo que hace que la vista previa sea de fiar y que un bug se pueda
// repetir. Mulberry32.
function rng(semilla) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── Plantillas de circuito ─────────────────────────────────────────────────
//
// Qué grupos musculares toca cada circuito según el foco del día. Salen de la
// forma que ya tienen las rutinas de casa, no de una teoría: press abre con
// tren inferior, sigue con empuje, y cierra con core; pull abre con tren
// inferior, sigue con tracción, y cierra con core.
export const PLANTILLAS = {
  press: [
    { nombre: 'PIERNAS·GLÚTEOS', grupos: ['Piernas', 'Glúteos'] },
    { nombre: 'PECHO·HOMBROS',   grupos: ['Pecho', 'Hombros'] },
    { nombre: 'HOMBROS·TRÍCEPS', grupos: ['Hombros', 'Brazos'], subgrupo: 'triceps' },
    { nombre: 'CORE·PIERNAS',    grupos: ['Core', 'Piernas', 'Glúteos'] },
  ],
  pull: [
    { nombre: 'PIERNAS·GLÚTEOS', grupos: ['Piernas', 'Glúteos'] },
    { nombre: 'PIERNAS·CORE',    grupos: ['Piernas', 'Glúteos', 'Core'] },
    // `minimos` existe por un problema medido: sin él, espalda quedaba en 5%,
    // por debajo del 7% que es el piso para no romper el balance empuje/tirón.
    // Es el único circuito que la incluye y ahí compite con brazos, que tiene
    // muchos más ejercicios en el catálogo y se los llevaba casi todos.
    { nombre: 'ESPALDA·BÍCEPS',  grupos: ['Espalda', 'Brazos'], minimos: { Espalda: 2 }, subgrupo: 'biceps' },
    { nombre: 'CORE·TRÍCEPS',    grupos: ['Core', 'Brazos'], subgrupo: 'triceps' },
  ],
};

export const CIRCUITO_HIIT = { nombre: 'HIIT', grupos: ['HIIT'] };

export const CONFIG_POR_DEFECTO = {
  usuario: 'Lean',
  letras: 10,                    // A..J → 2 × letras rutinas
  alternancia: 'press_pull',
  dias: [1, 3, 5],               // ISO: 1=lunes
  lugarPorDia: {},               // { 1: 'CASA', ... }
  ejerciciosPorCircuito: 3,
  series: 2,
  reps: '12',
  hiit: { activo: true, series: 4, reps: '20', ejercicios: 3 },
  sesgo: {},                     // { 'Glúteos': 2 } multiplica la chance del grupo
  // Reparto objetivo por grupo muscular, en fracciones que suman 1:
  // { Piernas: 0.3, Pecho: 0.12, ... }. null = el que salga de las plantillas.
  // No es un filtro duro: es un peso que empuja la elección hacia el grupo que
  // va más atrasado respecto de su objetivo. Lo que las plantillas no permiten
  // no lo puede arreglar (ver el aviso 'reparto_inalcanzable').
  distribucion: null,
  // Nombres que el usuario marcó a mano en el paso de ejercicios.
  excluidos: [],                 // no entran nunca
  obligatorios: [],              // entran sí o sí, antes que nada
  // Cuántos ejercicios ANCLA reservar. Un ancla se coloca varias veces en el
  // anillo, lo más espaciada posible, en vez de repartirlo todo fino.
  //
  // Sale de una medición sobre rutinas reales: un tercio de los ejercicios
  // aparecía UNA sola vez en el ciclo, o sea que se entrenaba una vez cada 7
  // semanas y nunca llegaba a progresar. Elegir siempre "el menos usado",
  // que era lo que hacía antes, maximiza la variedad y mata la progresión.
  //
  // La regla de adyacencia no se opone: prohíbe ±1 y ±2, así que un ejercicio
  // puede aparecer hasta 6 veces en un anillo de 20 si está BIEN ESPACIADO.
  anclas: 6,
  aparicionesPorAncla: 4,
  // Cuántos ejercicios DISTINTOS puede usar todo el programa. Sin tope, el
  // generador dibuja del catálogo entero y la mitad de los ejercicios termina
  // apareciendo una sola vez en el ciclo: 2 series cada 7 semanas, que no
  // alcanza para progresar en nada. 'auto' lo calcula para que cada ejercicio
  // salga unas 3 veces en promedio.
  repertorio: 'auto',
  semilla: 1,
};

const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

// Cuántas letras generar para un lugar donde vas a hacer `sesiones` sesiones.
//
// Para dos semanas de viaje a 3 por semana son 6 sesiones: generar 20 rutinas
// es absurdo, y además el catálogo de ese lugar puede no dar para tantas sin
// repetirse. Pero hay un piso: con menos de 5 rutinas en el anillo cada una es
// vecina de todas (la regla mira ±2) y la adyacencia deja de significar algo.
export function letrasSugeridas(sesiones, alternancia = 'press_pull') {
  const porLetra = alternancia === 'press_pull' ? 2 : 1;
  const rutinas = Math.max(MINIMO_ANILLO, Math.ceil(sesiones || 0));
  return Math.max(3, Math.ceil(rutinas / porLetra));
}

// Mismo umbral que usa el planificador; se repite acá para que el generador no
// dependa de él.
export const MINIMO_ANILLO = 5;

// ── Perfil: la forma que YA tienen las rutinas del usuario ─────────────────
//
// Las PLANTILLAS de arriba salieron de mirar las rutinas de Casa, pero de las
// de UNA persona: son las de Nat. Las de Lean abren con PIERNAS·ESPALDA y
// cierran con CORE·BÍCEPS, que no es lo mismo. Generar con la plantilla fija
// le daba a Lean rutinas con la forma de Nat.
//
// Esto lo mide en vez de suponerlo. Para cada foco busca, posición por
// posición, el nombre de circuito más frecuente, y los grupos musculares que
// esa persona realmente pone ahí —sacados del catálogo, porque la rutina
// guarda sólo el nombre del ejercicio—. Así un circuito que ella llama
// 'ESPALDA·BÍCEPS' pide Espalda y Brazos porque es lo que tiene adentro, no
// porque alguien lo haya escrito en una tabla.

// Un grupo entra en la plantilla si llega al 15% de los slots de ese circuito.
// El número no es a ojo: medido sobre las 40 rutinas de Casa, los grupos
// legítimos de un circuito caen entre 20% y 47% (Espalda 20% en
// PIERNAS·ESPALDA, Core 20% en PIERNAS·CORE, Brazos 47% en PECHO·TRÍCEPS) y lo
// que se coló por error cae entre 3% y 13% (Piernas 13% en el HOMBROS·TRÍCEPS
// de Nat, que es un desajuste conocido). El 15% parte justo en el medio del
// hueco, así que copia la forma real sin copiar los errores.
const UMBRAL_GRUPO = 0.15;

function modal(valores) {
  const cuenta = new Map();
  for (const v of valores) cuenta.set(v, (cuenta.get(v) || 0) + 1);
  let mejor = null;
  for (const [v, n] of cuenta) if (!mejor || n > mejor.n) mejor = { v, n };
  return mejor?.v;
}

function esHiitCircuito(nombre) {
  return /\bhiit\b|\bhit\b/i.test(nombre || '');
}

// Devuelve null si no hay de dónde medir. Quien llama se queda entonces con
// CONFIG_POR_DEFECTO, que es lo que hacía siempre.
export function perfilDeUsuario(rutinas, usuario, { lugar = null } = {}) {
  const propias = (rutinas || []).filter(r =>
    r.usuario === usuario && !r.deletedAt && (!lugar || r.lugar === lugar) &&
    Array.isArray(r.circuitos) && r.circuitos.length);
  if (!propias.length) return null;

  const porFoco = { press: [], pull: [], full: [] };
  for (const r of propias) (porFoco[focoDe(r) || 'full'] ||= []).push(r);

  const alternancia = (porFoco.press.length && porFoco.pull.length) ? 'press_pull' : 'full';
  const focos = alternancia === 'press_pull' ? ['press', 'pull'] : ['full'];

  const plantillas = {};
  const cuposNoHiit = [], seriesNoHiit = [], repsNoHiit = [];
  const hiitSeries = [], hiitReps = [], hiitCupos = [];

  // Se cuenta UNA vez sobre todas las rutinas, no dentro del bucle de focos:
  // ahí se contaba dos veces y se dividía por dos, y 20 de 20 rutinas con HIIT
  // daba exactamente 0.5, que no supera el 0.5 y apagaba el HIIT.
  const conHiit = propias.filter(r => r.circuitos.some(c => esHiitCircuito(c.nombre))).length;

  for (const foco of focos) {
    const rs = porFoco[foco];
    if (!rs.length) continue;
    const largo = modal(rs.map(r => r.circuitos.length)) || rs[0].circuitos.length;

    // Para cada posición, el nombre más frecuente y los grupos que aparecen ahí.
    const plant = [];
    for (let ci = 0; ci < largo; ci++) {
      const enPos = rs.map(r => r.circuitos[ci]).filter(Boolean);
      if (!enPos.length) continue;
      const nombre = modal(enPos.map(c => c.nombre)) || `CIRCUITO ${ci + 1}`;
      // Los grupos se cuentan sobre TODOS los circuitos que llevan ese nombre,
      // en cualquier posición: el mismo circuito puede estar 3º en unas rutinas
      // y 4º en otras, y partir la muestra lo dejaría sin grupos.
      const mismos = rs.flatMap(r => r.circuitos.filter(c => c.nombre === nombre));
      const ejs = mismos.flatMap(c => c.ejercicios || []);
      if (esHiitCircuito(nombre)) {
        for (const c of mismos) hiitCupos.push((c.ejercicios || []).length);
        for (const e of ejs) { if (e.series) hiitSeries.push(e.series); if (e.reps) hiitReps.push(String(e.reps)); }
        continue;   // el HIIT no es una plantilla: se agrega aparte
      }
      for (const c of mismos) cuposNoHiit.push((c.ejercicios || []).length);
      for (const e of ejs) { if (e.series) seriesNoHiit.push(e.series); if (e.reps) repsNoHiit.push(String(e.reps)); }

      const cuenta = new Map();
      for (const e of ejs) {
        const g = findEjercicio(e.nombre)?.grupo;
        if (g && g !== 'HIIT') cuenta.set(g, (cuenta.get(g) || 0) + 1);
      }
      const total = [...cuenta.values()].reduce((a, b) => a + b, 0);
      const grupos = [...cuenta.entries()]
        .filter(([, n]) => n / (total || 1) >= UMBRAL_GRUPO)
        .sort((a, b) => b[1] - a[1])
        .map(([g]) => g);
      // El subgrupo sale del NOMBRE, no de lo que haya adentro: si el circuito
      // se llama TRÍCEPS, lo que entra tiene que ser de tríceps, aunque en los
      // datos medidos se haya colado un curl.
      if (grupos.length) plant.push({ nombre, grupos, subgrupo: subgrupoDeNombre(nombre) });
    }
    if (plant.length) plantillas[foco] = plant;
  }

  if (!Object.keys(plantillas).length) return null;

  const hiitActivo = conHiit / propias.length >= 0.5;
  return {
    usuario, lugar,
    alternancia,
    plantillas,
    circuitos: Math.max(...Object.values(plantillas).map(p => p.length)) + (hiitActivo ? 1 : 0),
    ejerciciosPorCircuito: modal(cuposNoHiit) || CONFIG_POR_DEFECTO.ejerciciosPorCircuito,
    series: modal(seriesNoHiit) || CONFIG_POR_DEFECTO.series,
    reps: modal(repsNoHiit) || CONFIG_POR_DEFECTO.reps,
    hiit: {
      activo: hiitActivo,
      series: modal(hiitSeries) || CONFIG_POR_DEFECTO.hiit.series,
      reps: modal(hiitReps) || CONFIG_POR_DEFECTO.hiit.reps,
      ejercicios: modal(hiitCupos) || CONFIG_POR_DEFECTO.hiit.ejercicios,
    },
    // Para poder decirle al usuario de dónde salió.
    muestra: { rutinas: propias.length, lugar },
  };
}

// ── Reparto por grupo muscular: el que la persona YA viene haciendo ────────
//
// Cuenta los slots de las rutinas que la persona tiene y los agrupa por grupo
// muscular del catálogo. Es la base del paso de reparto del wizard: en vez de
// preguntarle a ciegas cuánto pecho quiere, se le muestra cuánto viene
// haciendo y se le deja corregirlo.
//
// Se mide sobre las RUTINAS, no sobre las sesiones hechas. Es lo que hay que
// comparar: el generador produce rutinas, así que un reparto medido sobre
// rutinas se puede reproducir. Medido sobre sesiones mezclaría el programa con
// cuántas veces fue efectivamente al gimnasio, que es otra pregunta.
//
// El HIIT queda afuera a propósito: no compite por los mismos slots —tiene su
// propio circuito con su propio cupo— y meterlo diluiría todo lo demás.
export function distribucionDeUsuario(rutinas, usuario, { lugar = null } = {}) {
  const propias = (rutinas || []).filter(r =>
    r.usuario === usuario && !r.deletedAt && (!lugar || r.lugar === lugar) &&
    Array.isArray(r.circuitos) && r.circuitos.length);
  if (!propias.length) return null;

  const cuenta = {};
  let total = 0, sinCatalogo = 0;
  for (const r of propias) {
    for (const c of r.circuitos) {
      for (const e of (c.ejercicios || [])) {
        const g = findEjercicio(e.nombre)?.grupo;
        if (!g) { sinCatalogo++; continue; }
        if (g === 'HIIT') continue;
        cuenta[g] = (cuenta[g] || 0) + 1;
        total++;
      }
    }
  }
  if (!total) return null;

  const porGrupo = {};
  for (const [g, n] of Object.entries(cuenta)) porGrupo[g] = n / total;
  return { porGrupo, cuenta, slots: total, rutinas: propias.length, lugar, sinCatalogo };
}

// Normaliza un reparto a fracciones que suman 1, descartando lo que no sea un
// número positivo. Devuelve null si no queda nada, para que quien llama se
// quede con el comportamiento de siempre en vez de con un objetivo de ceros.
export function normalizarDistribucion(d) {
  if (!d) return null;
  const limpio = {};
  let suma = 0;
  for (const [g, v] of Object.entries(d)) {
    const n = Number(v);
    if (!Number.isFinite(n) || n <= 0) continue;
    limpio[g] = n; suma += n;
  }
  if (!suma) return null;
  for (const g of Object.keys(limpio)) limpio[g] /= suma;
  return limpio;
}

// ── Armado del esqueleto ───────────────────────────────────────────────────

// El anillo de rutinas, en el orden en que rotan: Press A, Pull A, Press B, …
function esqueleto(cfg) {
  const out = [];
  for (let i = 0; i < cfg.letras; i++) {
    const L = LETRAS[i];
    if (cfg.alternancia === 'press_pull') {
      out.push({ letra: L, foco: 'press' });
      out.push({ letra: L, foco: 'pull' });
    } else {
      out.push({ letra: L, foco: 'full' });
    }
  }
  return out;
}

// `cfg.plantillas` gana sobre las fijas: es lo que trae `perfilDeUsuario()`
// cuando hay rutinas de las que medir.
function circuitosDe(foco, cfg) {
  const fuente = cfg.plantillas || PLANTILLAS;
  const base = fuente[foco] || fuente.press || fuente.full || PLANTILLAS.press;
  return cfg.hiit?.activo ? [...base, CIRCUITO_HIIT] : [...base];
}

// ── Elección de ejercicios ─────────────────────────────────────────────────

// ── Subgrupos: cuando el nombre del circuito es más fino que el grupo ──────
//
// El catálogo agrupa bíceps y tríceps juntos en 'Brazos', así que un circuito
// HOMBROS·TRÍCEPS aceptaba un curl de bíceps y uno CORE·BÍCEPS aceptaba un
// french press: el grupo decía Brazos y daba por bueno cualquiera. Era el mismo
// error que ya se arregló a mano en las rutinas reales.
//
// El campo `musculos` los separa limpio —11 de bíceps, 10 de tríceps, cero
// solapamiento sobre los 21 ejercicios de Brazos—, así que alcanza con mirarlo.
export const SUBGRUPOS = {
  biceps:  { grupo: 'Brazos', re: /b[íi]ceps|braquial/i },
  triceps: { grupo: 'Brazos', re: /tr[íi]ceps/i },
};

// Un circuito que nombra los dos (o ninguno) no restringe nada.
export function subgrupoDeNombre(nombre) {
  const n = nombre || '';
  const bi = /b[íi]ceps/i.test(n), tri = /tr[íi]ceps/i.test(n);
  if (bi && !tri) return 'biceps';
  if (tri && !bi) return 'triceps';
  return null;
}

function cumpleSubgrupo(e, subgrupo) {
  const s = subgrupo && SUBGRUPOS[subgrupo];
  if (!s) return true;
  if (e.grupo !== s.grupo) return true;      // la regla sólo aplica a su grupo
  return s.re.test(e.musculos || '');
}

// Candidatos para un circuito: del grupo que toca y hacibles en ese lugar.
function candidatos(grupos, equipo, repertorio = null, subgrupo = null, excluidos = null) {
  return EJERCICIOS_CATALOGO.filter(e =>
    grupos.includes(e.grupo) &&
    cumpleSubgrupo(e, subgrupo) &&
    (equipo === null || estaDisponible(e, equipo)) &&
    !excluidos?.has(e.nombre) &&
    (!repertorio || repertorio.has(e.nombre)));
}

// Elige el repertorio: qué ejercicios distintos puede usar el programa entero.
// Se reparte por grupo en proporción a cuántos slots va a necesitar cada uno,
// para no quedarse sin candidatos en los grupos chicos del catálogo.
// Toma `cuota` de la mezcla alternando entre los subgrupos que el programa usa
// de ese grupo. Sin esto, la cuota de 'Brazos' podía salir toda de bíceps y los
// circuitos de tríceps se quedaban sin un solo candidato.
function tomarCuota(mezcla, cuota, subgrupos) {
  if (!subgrupos.length) return mezcla.slice(0, cuota);
  const baldes = subgrupos.map(s => mezcla.filter(e => SUBGRUPOS[s].re.test(e.musculos || '')));
  // Los que no caen en ningún subgrupo van al final: no los pide nadie en
  // particular, pero tampoco hay que perderlos.
  baldes.push(mezcla.filter(e => !subgrupos.some(s => SUBGRUPOS[s].re.test(e.musculos || ''))));
  const out = [];
  for (let v = 0; out.length < cuota; v++) {
    let puso = false;
    for (const b of baldes) {
      if (v >= b.length || out.length >= cuota) continue;
      out.push(b[v]); puso = true;
    }
    if (!puso) break;
  }
  return out;
}

// `n` es el tamaño del anillo, y hace falta: cuántas veces puede repetirse un
// ejercicio no lo decide el gusto sino la adyacencia, que prohíbe ±1 y ±2. En
// un anillo de 20 un ejercicio entra hasta 6 veces, pero en uno de 6 —dos
// semanas de viaje a 3 por semana— entra DOS, y suponer 3 deja el repertorio
// corto: medido, 11 de 30 circuitos quedaban sin llenar con letras=3 y ninguno
// con letras=10. El divisor es entonces las vueltas que el anillo permite,
// tope 3.
// Cuántas veces puede aparecer un ejercicio: lo limita la adyacencia, que
// prohíbe ±1 y ±2, no el gusto. En un anillo de n rutinas el máximo es
// floor(n/3) — 6 en uno de 20, pero 2 en uno de 6.
function vueltasPosibles(n) {
  return Math.max(1, Math.floor(n / 3));
}

// Debajo de este tamaño el tope se apaga del todo. No es un número redondo
// elegido a dedo: con n<=8 la adyacencia ya limita a 2 apariciones y el anillo
// se recorre una sola vez (letrasSugeridas hace n ~= sesiones), así que la
// progresión es inalcanzable por construcción y el tope sólo deja circuitos
// a medio llenar. Para dos semanas de viaje importa que los días estén
// completos, no progresar en seis sesiones.
const ANILLO_SIN_TOPE = 8;

// Cuántas veces va a aparecer un ejercicio EN LA PRÁCTICA: la mitad de lo que
// la adyacencia permite, con tope 3.
//
// La mitad y no el máximo porque con el divisor pegado al máximo no sobra nada
// y cualquier choque deja un hueco. Medido sobre 5 semillas × 2 usuarios × 2
// lugares, el divisor igual al máximo dejaba de 10 a 18 slots sin llenar en
// anillos de 6 a 12 rutinas. En el de 20 llenaba igual, y no por suerte: ahí el
// máximo es 6 y el divisor estaba topeado en 3, o sea que ya venía con esta
// misma holgura del doble. Esto la hace explícita y la extiende a los anillos
// chicos, en vez de dejarla como efecto de un tope.
function vueltasEsperadas(n) {
  return Math.min(3, Math.max(1, vueltasPosibles(n) / 2));
}

function elegirRepertorio(cfg, equipo, slotsPorGrupo, azar, n = 20, excluidos = null) {
  const vueltas = vueltasEsperadas(n);
  const total = cfg.repertorio === 'auto'
    ? Math.max(20, Math.round(Object.values(slotsPorGrupo).reduce((a, b) => a + b, 0) / vueltas))
    : cfg.repertorio;
  const slots = Object.values(slotsPorGrupo).reduce((a, b) => a + b, 0) || 1;
  // Qué subgrupos pide el programa de cada grupo, según sus plantillas.
  const subPorGrupo = {};
  const fuente = cfg.plantillas || PLANTILLAS;
  for (const plant of Object.values(fuente).flat()) {
    if (!plant?.subgrupo) continue;
    const g = SUBGRUPOS[plant.subgrupo]?.grupo;
    if (!g) continue;
    (subPorGrupo[g] ||= new Set()).add(plant.subgrupo);
  }
  const set = new Set();
  for (const [grupo, n] of Object.entries(slotsPorGrupo)) {
    const pool = EJERCICIOS_CATALOGO
      .filter(e => e.grupo === grupo && (equipo === null || estaDisponible(e, equipo)))
      .filter(e => !excluidos?.has(e.nombre));
    // mezcla reproducible
    const mezcla = pool.map(e => ({ e, k: azar() })).sort((a, b) => a.k - b.k).map(x => x.e);
    // cuota proporcional, pero nunca menos de lo que hace falta para llenar
    // un circuito sin repetir dentro de él. Con subgrupos hace falta ese mínimo
    // POR subgrupo, si no un circuito de tríceps se queda corto.
    const subs = [...(subPorGrupo[grupo] || [])];
    const minimo = cfg.ejerciciosPorCircuito * Math.max(1, subs.length);
    const cuota = Math.max(minimo, Math.round(total * n / slots));
    tomarCuota(mezcla, cuota, subs).forEach(e => set.add(e.nombre));
  }
  return set;
}

// Grupos de los que vale la pena sacar anclas: los compuestos, donde la
// progresión de carga tiene sentido. Core y HIIT no entran: ahí la variedad
// rinde más que repetir.
const GRUPOS_ANCLA = ['Piernas', 'Glúteos', 'Espalda', 'Pecho', 'Hombros'];
// Un ancla tiene que poder cargarse más con el tiempo, si no no hay qué
// progresar. Peso corporal y banda no sirven de ancla.
const CARGABLE = ['mancuernas', 'kettlebell', 'discos', 'barra', 'barra_z',
                  'maquina_empuje', 'maquina_traccion', 'maquina_piernas',
                  'polea', 'chaleco', 'smith'];

function esCargable(e) {
  return (e.equipo || []).some(g => g.some(k => CARGABLE.includes(k)));
}

// Elige los ejercicios que van a repetirse espaciados. Uno por grupo primero,
// para que el anclaje no se concentre en piernas, y después los que sobren.
export function elegirAnclas(equipo, cuantos, sesgo = {}, excluidos = null) {
  const pool = EJERCICIOS_CATALOGO
    .filter(e => GRUPOS_ANCLA.includes(e.grupo))
    .filter(e => esCargable(e))
    .filter(e => equipo === null || estaDisponible(e, equipo))
    .filter(e => !excluidos?.has(e.nombre));

  const porGrupo = {};
  for (const e of pool) (porGrupo[e.grupo] ||= []).push(e);

  // Los grupos con más sesgo primero, y dentro de cada uno el que más músculos
  // compuestos toca (más nombres en `musculos` = más multiarticular).
  const grupos = GRUPOS_ANCLA
    .filter(g => porGrupo[g]?.length)
    .sort((a, b) => (sesgo[b] || 1) - (sesgo[a] || 1));
  for (const g of grupos) {
    porGrupo[g].sort((a, b) =>
      (b.musculos || '').split(',').length - (a.musculos || '').split(',').length);
  }

  // Dos anclas no pueden ser el mismo movimiento. Sin esto salían "Peso muerto
  // sumo" y "Peso muerto sumo con elevación frontal" como anclas distintas, que
  // desperdicia la mitad del anclaje en repetir el mismo patrón.
  const out = [];
  const familiasUsadas = new Set();
  let vuelta = 0;
  const hayMas = () => grupos.some(g => porGrupo[g].length > vuelta);
  while (out.length < cuantos && hayMas()) {
    for (const g of grupos) {
      if (out.length >= cuantos) break;
      const e = porGrupo[g][vuelta];
      if (!e) continue;
      const f = familiaDe(e.nombre);
      if (familiasUsadas.has(f)) continue;
      familiasUsadas.add(f);
      out.push(e);
    }
    vuelta++;
  }
  return out;
}

export function generarPrograma(configParcial = {}) {
  const cfg = { ...CONFIG_POR_DEFECTO, ...configParcial,
                hiit: { ...CONFIG_POR_DEFECTO.hiit, ...(configParcial.hiit || {}) } };
  const azar = rng(cfg.semilla);
  const avisos = [];

  // Si algo está marcado a la vez como obligatorio y como excluido, manda el
  // excluido: es la marca que saca cosas, y entre las dos es la que no se puede
  // desoír sin que el usuario vea en la rutina algo que dijo que no quería.
  const excluidos = new Set(cfg.excluidos || []);
  const pedidos = (cfg.obligatorios || []).filter(nm => !excluidos.has(nm));

  const plan = esqueleto(cfg);
  const n = plan.length;

  const lugares = cfg.dias.map(d => cfg.lugarPorDia[d]).filter(Boolean);
  const lugarDe = i => lugares.length ? lugares[i % lugares.length] : null;
  const equipoDe = i => { const l = lugarDe(i); return l ? getEquipoDeLugar(l) : null; };

  const familiasPorRutina = Array.from({ length: n }, () => new Set());
  const usos = new Map();
  const colocadosPorGrupo = {};

  // Cuántos slots va a pedir cada grupo en todo el programa, para repartir el
  // repertorio en proporción y no quedarse corto en los grupos chicos.
  const slotsPorGrupo = {};
  for (const p of plan) {
    for (const plant of circuitosDe(p.foco, cfg)) {
      const cupo = plant.nombre === 'HIIT' ? cfg.hiit.ejercicios : cfg.ejerciciosPorCircuito;
      for (const g of plant.grupos) slotsPorGrupo[g] = (slotsPorGrupo[g] || 0) + cupo / plant.grupos.length;
    }
  }
  // En un anillo chico el tope se apaga: ver ANILLO_SIN_TOPE.
  const repertorio = (cfg.repertorio && n > ANILLO_SIN_TOPE)
    ? elegirRepertorio(cfg, equipoDe(0), slotsPorGrupo, rng(cfg.semilla + 1), n, excluidos)
    : null;

  // ── Reparto objetivo ──
  //
  // El objetivo llega en fracciones y acá se pasa a slots, que es la unidad en
  // la que se puede comparar con lo que se va colocando. Sólo cuentan los slots
  // que NO son de HIIT: el HIIT tiene circuito y cupo propios y no compite.
  const objetivo = normalizarDistribucion(cfg.distribucion);
  const slotsNoHiit = Object.entries(slotsPorGrupo)
    .filter(([g]) => g !== 'HIIT')
    .reduce((a, [, v]) => a + v, 0);
  const objetivoSlots = objetivo
    ? Object.fromEntries(Object.entries(objetivo).map(([g, f]) => [g, f * slotsNoHiit]))
    : null;

  // Cuánto pesa un grupo AHORA MISMO, según lo atrasado que vaya respecto de su
  // objetivo. Va de 2 (no se tocó nada todavía) a casi 0 (ya se pasó), pasando
  // por 1 justo a mitad de camino. Multiplica al sesgo manual en vez de
  // reemplazarlo, así las dos cosas se pueden usar juntas.
  //
  // Un grupo con objetivo 0 no se prohíbe, se vuelve carísimo: si un circuito
  // sólo admite ese grupo, es preferible llenarlo que dejar el día incompleto.
  // Para sacarlo de verdad están los excluidos.
  const pesoReparto = (g) => {
    if (!objetivoSlots) return 1;
    const obj = objetivoSlots[g];
    if (!obj || obj <= 0) return 0.02;
    return Math.max(0.05, 2 - (colocadosPorGrupo[g] || 0) / obj);
  };

  // Grilla de circuitos vacíos. Hace falta armarla antes de llenar nada para
  // poder colocar los anclas espaciados: si se fuera rutina por rutina, cuando
  // se llega a la última ya no queda dónde ponerlos.
  const grilla = plan.map(p => circuitosDe(p.foco, cfg).map(plant => ({
    plant,
    esHiit: plant.nombre === 'HIIT',
    cupo: plant.nombre === 'HIIT' ? cfg.hiit.ejercicios : cfg.ejerciciosPorCircuito,
    ejercicios: [],
  })));

  const colocar = (i, circ, e) => {
    circ.ejercicios.push(e);
    familiasPorRutina[i].add(familiaDe(e.nombre));
    usos.set(e.nombre, (usos.get(e.nombre) || 0) + 1);
    if (!circ.esHiit) colocadosPorGrupo[e.grupo] = (colocadosPorGrupo[e.grupo] || 0) + 1;
  };
  const entra = (i, circ, e) =>
    circ.ejercicios.length < circ.cupo &&
    !circ.ejercicios.some(x => x.nombre === e.nombre) &&
    circ.plant.grupos.includes(e.grupo) &&
    cumpleSubgrupo(e, circ.plant.subgrupo) &&
    puedeColocar(e.nombre, i, familiasPorRutina);

  // Coloca un ejercicio `veces` veces, cada vez en la rutina más lejana de
  // donde ya quedó. Devuelve los índices donde entró, que pueden ser menos que
  // los pedidos si la adyacencia no deja. Lo usan los obligatorios y las anclas.
  const repetirEspaciado = (e, veces) => {
    repertorio?.add(e.nombre);
    const puestoEn = [];
    for (let v = 0; v < veces; v++) {
      let mejor = null;
      for (let i = 0; i < n; i++) {
        const eq = equipoDe(i);
        if (eq !== null && !estaDisponible(e, eq)) continue;
        const circ = grilla[i].find(c => !c.esHiit && entra(i, c, e));
        if (!circ) continue;
        // la posición más lejos de donde ya está, medida en el anillo
        const d = puestoEn.length
          ? Math.min(...puestoEn.map(j => Math.min(Math.abs(i - j), n - Math.abs(i - j))))
          : n;
        if (!mejor || d > mejor.d) mejor = { i, circ, d };
      }
      if (!mejor) break;
      colocar(mejor.i, mejor.circ, e);
      puestoEn.push(mejor.i);
    }
    return puestoEn;
  };

  // ── Fase 0: los que el usuario pidió a mano ──
  //
  // Van ANTES que las anclas automáticas porque son los que no se negocian: una
  // marca explícita vale más que la heurística. En la práctica son anclas
  // elegidas por el usuario, así que se colocan igual de espaciadas, pero sin
  // los filtros de las automáticas —no tienen que ser de un grupo compuesto ni
  // cargables—: si alguien quiere plancha todas las semanas, es su programa.
  const obligatoriosPuestos = {};
  for (const nombre of pedidos) {
    const e = findEjercicio(nombre);
    if (!e) {
      avisos.push({ tipo: 'obligatorio_desconocido', ejercicio: nombre,
        detalle: `"${nombre}" no está en el catálogo y no se pudo agregar.` });
      continue;
    }
    const eq = equipoDe(0);
    if (eq !== null && !estaDisponible(e, eq)) {
      avisos.push({ tipo: 'obligatorio_sin_equipo', ejercicio: nombre,
        detalle: `"${nombre}" no se puede hacer con el equipamiento de este lugar.` });
      obligatoriosPuestos[nombre] = 0;
      continue;
    }
    const puestoEn = repetirEspaciado(e, cfg.aparicionesPorAncla);
    obligatoriosPuestos[nombre] = puestoEn.length;
    if (!puestoEn.length) {
      avisos.push({ tipo: 'obligatorio_sin_lugar', ejercicio: nombre,
        detalle: `"${nombre}" no entró en ninguna rutina: ningún circuito de este programa admite ${e.grupo}.` });
    }
  }

  // ── Fase 1: los anclas, lo más espaciados que la adyacencia permita ──
  //
  // Se piden de más y se recorta: un obligatorio puede ser también la mejor
  // ancla de su grupo, y sin descontarlo el presupuesto se gastaba dos veces en
  // el mismo ejercicio.
  const yaPuestos = new Set(Object.keys(obligatoriosPuestos));
  const anclas = cfg.anclas > 0
    ? elegirAnclas(equipoDe(0), cfg.anclas + yaPuestos.size, cfg.sesgo, excluidos)
        .filter(a => !yaPuestos.has(a.nombre)).slice(0, cfg.anclas)
    : [];

  for (const ancla of anclas) {
    const puestoEn = repetirEspaciado(ancla, cfg.aparicionesPorAncla);
    if (puestoEn.length < 2 && cfg.aparicionesPorAncla >= 2) {
      avisos.push({
        tipo: 'ancla_sin_lugar', ejercicio: ancla.nombre,
        detalle: `"${ancla.nombre}" no pudo repetirse: no hay lugares libres que no choquen con las rutinas vecinas.`,
      });
    }
  }

  // ── Fase 2: completar, cubriendo primero los mínimos de cada circuito ──
  const rutinas = plan.map((p, i) => {
    const equipo = equipoDe(i);
    const circuitos = grilla[i].map((circ, ci) => {
      const plant = circ.plant;
      const pool = candidatos(plant.grupos, equipo, repertorio, plant.subgrupo, excluidos);

      // Los mínimos van primero. Sin esto, en ESPALDA·BÍCEPS los ejercicios de
      // brazos —que son muchos más en el catálogo— se llevaban casi todo y
      // espalda quedaba en 5%.
      const pendientes = [];
      for (const [grupo, cuantos] of Object.entries(plant.minimos || {})) {
        const ya = circ.ejercicios.filter(e => e.grupo === grupo).length;
        for (let k = ya; k < cuantos; k++) pendientes.push(grupo);
      }

      let guarda = 0;
      while (circ.ejercicios.length < circ.cupo && guarda++ < 50) {
        const grupoForzado = pendientes.length &&
          circ.ejercicios.length + pendientes.length >= circ.cupo
          ? pendientes[0] : null;

        const viables = pool.filter(e =>
          (!grupoForzado || e.grupo === grupoForzado) && entra(i, circ, e));

        if (!viables.length) {
          if (grupoForzado) { pendientes.shift(); continue; }
          avisos.push({
            tipo: 'sin_candidatos',
            rutina: `${p.foco} ${p.letra}`, circuito: plant.nombre, lugar: lugarDe(i),
            detalle: `No quedaron ejercicios de ${plant.grupos.join('/')} que no choquen con las rutinas vecinas.`,
          });
          break;
        }

        // Gana el score más bajo: pocos usos, y grupo atrasado respecto del
        // reparto objetivo. `pesoReparto` se evalúa acá adentro y no una vez
        // afuera porque cambia con cada colocación: es lo que hace que el
        // reparto se corrija sobre la marcha en vez de fijarse al principio.
        const puntuado = viables.map(e => {
          const base = usos.get(e.nombre) || 0;
          const peso = (cfg.sesgo[e.grupo] || 1) * (circ.esHiit ? 1 : pesoReparto(e.grupo));
          return { e, score: (base + azar() * 0.5) / peso };
        }).sort((a, b) => a.score - b.score);

        const elegido = puntuado[0].e;
        colocar(i, circ, elegido);
        if (grupoForzado) pendientes.shift();
        else { const k = pendientes.indexOf(elegido.grupo); if (k >= 0) pendientes.splice(k, 1); }
      }

      return {
        numero: ci + 1,
        nombre: plant.nombre,
        ejercicios: circ.ejercicios.map(e => ({
          nombre: e.nombre,
          series: circ.esHiit ? cfg.hiit.series : cfg.series,
          reps: circ.esHiit ? cfg.hiit.reps : cfg.reps,
        })),
      };
    });

    return {
      letra: p.letra, foco: p.foco, lugar: lugarDe(i),
      nombre: `${p.foco === 'press' ? 'Press' : p.foco === 'pull' ? 'Pull' : 'Full'} ${p.letra} — ${cfg.usuario}`,
      circuitos,
    };
  });

  // Reparto conseguido, para poder compararlo con el pedido. Se cuenta sobre lo
  // que quedó en las rutinas y no sobre `colocadosPorGrupo`, que es el contador
  // de trabajo: así el número que ve el usuario sale del resultado final.
  const logrado = {};
  let totalNoHiit = 0;
  for (const r of rutinas) {
    for (const c of r.circuitos) {
      if (c.nombre === 'HIIT') continue;
      for (const e of c.ejercicios) {
        const g = findEjercicio(e.nombre)?.grupo;
        if (!g || g === 'HIIT') continue;
        logrado[g] = (logrado[g] || 0) + 1;
        totalNoHiit++;
      }
    }
  }
  const distribucionLograda = {};
  for (const [g, v] of Object.entries(logrado)) distribucionLograda[g] = v / (totalNoHiit || 1);

  // Un objetivo que las plantillas no pueden cumplir es la clase de cosa que
  // hay que decir, no dejar que el usuario la descubra mirando las barras: si
  // ningún circuito admite Pecho, pedir 30% de pecho no va a hacer nada.
  if (objetivo) {
    for (const [g, f] of Object.entries(objetivo)) {
      const real = distribucionLograda[g] || 0;
      if (f - real < 0.06) continue;
      const admitido = Object.values(cfg.plantillas || PLANTILLAS).flat()
        .some(pl => pl.grupos.includes(g));
      avisos.push({
        tipo: 'reparto_inalcanzable', grupo: g,
        detalle: admitido
          ? `${g} quedó en ${Math.round(real * 100)}% y pediste ${Math.round(f * 100)}%: los circuitos que lo admiten no tienen más lugar.`
          : `${g} quedó en ${Math.round(real * 100)}% y pediste ${Math.round(f * 100)}%: ningún circuito de tus rutinas admite ${g}.`,
      });
    }
  }

  return { rutinas, avisos, anclas: anclas.map(a => a.nombre),
           obligatorios: obligatoriosPuestos,
           distribucion: { pedida: objetivo, lograda: distribucionLograda, cuenta: logrado, slots: totalNoHiit },
           repertorio: repertorio ? repertorio.size : null, config: cfg };
}

// Igual que `puedeColocarse` de adyacencia.js, pero recibe los Sets ya armados.
function puedeColocar(nombre, i, familiasPorRutina) {
  const fam = familiaDe(nombre);
  if (familiasPorRutina[i].has(fam)) return false;
  return vecinos(i, familiasPorRutina.length).every(j => !familiasPorRutina[j].has(fam));
}

// El calendario NO se arma acá. Repartir rutinas sobre fechas es trabajo de
// planificador.js, y son dos cosas con frecuencias distintas: generar pasa
// cuando aparece un lugar nuevo, planificar pasa cada dos o tres meses y casi
// siempre con rutinas que ya están afinadas. Si van juntos, planificar obliga
// a regenerar.
