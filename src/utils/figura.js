/**
 * Figura articulada para mostrar la mecánica de un ejercicio.
 *
 * Es la silueta de músculos de siempre (muscle-illustrations.js) con
 * articulaciones: polígonos rectos, línea fina, sin relleno, y sólo el músculo
 * que trabaja en color. De frente y de espalda usa esos mismos polígonos; de
 * perfil, que no existía, son propios con las mismas reglas.
 * Una animación es una lista corta de POSES; acá se interpolan y se convierten
 * en polígonos. No hay ni imágenes ni videos: pesa unos KB y anda sin conexión.
 *
 * Lienzo 200×200, piso en y=180, la figura mira a la derecha.
 *
 * Pose de perfil:
 *   hip:[x,y]      cadera
 *   t              inclinación del torso (0 parado, 90 boca abajo con la cabeza
 *                  a la derecha, -90 boca arriba con la cabeza a la izquierda)
 *   n / f          brazo cercano / lejano (si falta el lejano, copia al cercano)
 *   ln / lf        pierna cercana / lejana
 * Un miembro se da de una de estas formas:
 *   {p:[x,y]}      punto fijo del lienzo para la mano o el tobillo (el codo o la
 *                  rodilla se resuelven solos); `s:-1` dobla para el otro lado
 *   {a:[u,v]}      ángulos de los dos tramos: 0 abajo, 90 adelante, 180 arriba
 *   {c:[u,v]}      mano relativa al hombro en ejes del torso (u hacia los pies,
 *                  v hacia adelante)
 *   arc            curvatura de la espalda · fa  inclinación del pie
 *
 * Pose de frente (`frente:true` en la animación): ver `poseFrente`.
 */
import { FRONT_PARTS, BACK_PARTS } from './muscle-illustrations.js';

const D = Math.PI / 180;
export const L = { torso: 46, muslo: 38, pierna: 36, brazo: 27, antebrazo: 27, cabeza: 9 };
export const PISO = 180;

const lerp = (a, b, k) => {
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * k;
  if (Array.isArray(a) && Array.isArray(b)) return a.map((x, i) => lerp(x, b[i], k));
  return k < 0.5 ? a : b;
};
const sobre = (o, u, v, dir) => [o[0] + dir[0] * u + dir[1] * v, o[1] + dir[1] * u - dir[0] * v];
const punta = (o, ang, l) => [o[0] + Math.sin(ang * D) * l, o[1] + Math.cos(ang * D) * l];

// Articulación del medio (codo o rodilla) dados los dos extremos.
function ik(o, fin, l1, l2, signo) {
  let dx = fin[0] - o[0], dy = fin[1] - o[1];
  let d = Math.hypot(dx, dy) || 0.001;
  const max = l1 + l2 - 0.2, min = Math.abs(l1 - l2) + 0.5;
  const dc = Math.min(max, Math.max(min, d));
  dx /= d; dy /= d;
  const f = [o[0] + dx * dc, o[1] + dy * dc];
  const a = (l1 * l1 - l2 * l2 + dc * dc) / (2 * dc);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a)) * signo;
  return [[o[0] + dx * a + dy * h, o[1] + dy * a - dx * h], f];
}

function miembro(m, o, l1, l2, signo, ejes) {
  // `k` < 1: el miembro apunta hacia quien mira, así que se ve más corto.
  if (m.k) { l1 *= m.k; l2 *= m.k2 ?? m.k; }
  if (m.a) {
    const j = punta(o, m.a[0], l1);
    return [j, punta(j, m.a[1], l2)];
  }
  const fin = m.p || sobre(o, m.c[0], m.c[1], ejes);
  return ik(o, fin, l1, l2, signo * (m.s || 1));
}

// ── Cuerpo ─────────────────────────────────────────────────────────────────
// Cada parte tiene un CONTORNO, que no se ve (va del color del fondo y sólo tapa
// lo que queda detrás), y encima los MÚSCULOS, que son el dibujo. Los puntos van
// en ejes propios: u de una articulación a la otra (0..1), v el ancho, positivo
// hacia adelante.
const eje = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [[(b[0] - a[0]) / l, (b[1] - a[1]) / l], l]; };
const enEje = (a, b, pts) => { const [dir, l] = eje(a, b); return pts.map(([u, v]) => sobre(a, u * l, v, dir)); };
const suave = (x) => { const q = Math.min(1, Math.max(0, x)); return q * q * (3 - 2 * q); };
const musculo = (k, pts) => ({ t: 'p', k, musculo: true, pts });

// Mismo sentido de giro en todos los contornos: si no, donde se pisan dos con
// sentido contrario el relleno se anula y queda un agujero.
function orientar(pts) {
  let area = 0;
  pts.forEach(([x, y], i) => { const q = pts[(i + 1) % pts.length]; area += x * q[1] - q[0] * y; });
  return area < 0 ? [...pts].reverse() : pts;
}
const capa = (contornos, encima) => {
  const subs = contornos.map(orientar);
  return [{ t: 'm', k: 'cuerpo', subs }, ...encima];
};

const PERFIL = {
  muslo: {
    contorno: [[-0.13, 1], [-0.06, 7], [0.1, 9.4], [0.3, 10], [0.55, 8.9], [0.8, 6.3], [0.95, 5.6], [1.05, 4.6], [1.1, 0.5], [1.05, -3.6], [0.85, -4.7], [0.6, -6.9], [0.3, -8.6], [0.05, -8.2], [-0.1, -5]],
    musculos: [
      ['cuadriceps', [[0, 5.6], [0.2, 9.4], [0.5, 8.8], [0.86, 5.2], [0.88, 3.4], [0.5, 4.2], [0.12, 3.2]]],
      ['cuadriceps', [[0.1, 2], [0.5, 3], [0.88, 2.2], [0.9, -0.6], [0.55, -1.8], [0.2, -2]]],
      ['isquios', [[0.2, -3.2], [0.55, -3], [0.97, -1.8], [1, -3.6], [0.66, -6.4], [0.3, -8.4]]],
      ['rodilla', [[0.93, 4.6], [1.02, 5], [1.1, 3], [1.09, -0.6], [0.96, -0.8]]],
    ],
  },
  pierna: {
    contorno: [[-0.1, 0], [-0.04, 4.6], [0.08, 4.9], [0.3, 4.4], [0.65, 3], [0.92, 2.7], [1.05, 2.4], [1.08, -2.2], [0.95, -2.9], [0.78, -2.7], [0.58, -4.9], [0.34, -7.5], [0.14, -6.6], [0, -4.4]],
    musculos: [
      ['tibial', [[0.13, 3.8], [0.36, 4.2], [0.7, 2.7], [0.95, 2.1], [0.95, 0.5], [0.5, 0.4], [0.13, 0.6]]],
      ['gemelos', [[0.1, -0.6], [0.42, -0.7], [0.58, -2], [0.5, -5.8], [0.3, -7.4], [0.1, -5]]],
      ['gemelos', [[0.56, -0.5], [0.95, -0.5], [0.95, -2.5], [0.66, -3]]],
    ],
  },
  brazo: {
    contorno: [[-0.12, 0], [-0.05, 5], [0.2, 5.5], [0.55, 5.9], [0.85, 4.4], [1.02, 3.8], [1.1, 0], [1.02, -3.6], [0.82, -4], [0.5, -5.7], [0.22, -5.6], [-0.05, -5]],
    musculos: [
      ['biceps', [[0.36, 0.8], [0.46, 5], [0.66, 5.2], [0.95, 2.8], [0.92, 0.4]]],
      ['triceps', [[0.36, -0.6], [0.95, -0.6], [0.94, -3], [0.62, -5.2], [0.36, -5]]],
    ],
  },
  antebrazo: {
    contorno: [[-0.08, 0], [-0.02, 3.8], [0.18, 4.7], [0.45, 3.7], [0.74, 2.3], [0.88, 2.1], [0.9, -1.8], [0.74, -2], [0.45, -3.4], [0.18, -4.3], [0, -3.7]],
    musculos: [
      ['antebrazo', [[0.02, 2.8], [0.18, 4.6], [0.45, 3.6], [0.82, 1.9], [0.82, 0.4], [0.08, 0.4]]],
      ['antebrazo', [[0.05, -0.6], [0.82, -0.5], [0.82, -1.8], [0.45, -3.4], [0.16, -4.2]]],
    ],
  },
};
// Puño y mano abierta: misma cantidad de puntos, para pasar de una a otra.
const PUNO = [[0.88, 2.6], [0.98, 4], [1.1, 3.4], [1.14, 0], [1.08, -2.8], [0.88, -2.4]];
const ABIERTA = [[0.88, 2.4], [1.0, 3.2], [1.18, 2], [1.32, 0], [1.14, -2], [0.88, -2]];

const TORSO = {
  // u desde la cadera (0) hacia el hombro (1), v hacia adelante
  contorno: [[-0.12, 2], [-0.04, 7.4], [0.12, 8.2], [0.34, 8.1], [0.55, 9.6], [0.72, 12], [0.86, 11.2], [0.97, 7.2], [1.06, 3.8], [1.1, -1], [1.07, -5], [0.97, -8.2], [0.82, -10.3], [0.64, -9.8], [0.44, -7], [0.28, -6.5], [0.1, -8.4], [-0.06, -7]],
  musculos: [
    ['trapecio', [[0.88, -8.6], [1, -7], [1.1, -4], [1.2, -3.2], [1.13, 0], [0.98, -0.4], [0.89, -2.4]]],
    ['dorsal', [[0.4, -3], [0.4, -6.2], [0.64, -9.2], [0.84, -9.4], [0.85, -2], [0.66, 0.2]]],
    ['lumbar', [[0.2, -3], [0.37, -3], [0.37, -6], [0.22, -6.4]]],
    ['pecho', [[0.62, 9], [0.72, 11.6], [0.86, 10.6], [0.95, 6.4], [0.96, 1.4], [0.74, 1.4], [0.62, 4.4]]],
    ['abdomen', [[0.02, 6.8], [0.3, 7.4], [0.58, 9], [0.58, 4.8], [0.3, 4], [0.04, 3.8]]],
    ['oblicuos', [[0.12, 2.8], [0.3, 3], [0.6, 3.8], [0.6, 1.2], [0.38, -1.8], [0.2, -1.8]]],
    ['abductores', [[0.16, -2.2], [0.09, 2.8], [-0.03, 2.8], [0.02, -3]]],
  ],
};
// Cabeza de perfil: u hacia arriba desde el cuello, v hacia adelante.
const CABEZA = [[1.6, 4.4], [4.4, 6.6], [10, 7.4], [15.6, 6], [18.8, 1.4], [18, -4], [13, -7.6], [7.4, -6.8], [3.4, -2.6]];
const PIE = [[-3.4, -4], [-5, 2.8], [-3.4, 4], [12, 4], [13.6, 2.6], [6.4, -1.8], [2.8, -4.6]];
// Hombro: sigue al brazo para que no quede un hueco al levantarlo.
const HOMBRO = [[-5, -2], [-4.2, 3.4], [0.5, 6.4], [6, 5.4], [12.6, 1], [7, -4.8], [1, -6.2]];

// Hasta dónde baja la suela con el pie inclinado `fa`: [corrimiento, profundidad]
// desde el tobillo. Es lo que toca el piso cuando se apoya en la punta.
function suela(fa) {
  const c = Math.cos(fa * D), n = Math.sin(fa * D);
  return PIE.map(([u, v]) => [u * c - v * n, u * n + v * c]).reduce((a, b) => (b[1] > a[1] ? b : a));
}
/** Tobillo para que la punta del pie apoye justo en (x, y). */
export function enPunta(x, fa, y = PISO) { const q = suela(fa); return [x - q[0], y - q[1]]; }

// Alto del apoyo que hay debajo de un tobillo: el cajón más alto que lo sostiene, o el piso.
const techo = ([x, y], cajas) => cajas.reduce((t, [, cx, cy, an]) => (x > cx - 6 && x < cx + an + 6 && y < cy + 2 ? Math.min(t, cy) : t), PISO);
const apoyado = (q, cajas) => techo(q, cajas) - q[1] < 17;

function poseLado(P, puno = 0, cajas = []) {
  const { hip, t } = P;
  const arc = P.arc || 0;
  const up = [Math.sin(t * D), -Math.cos(t * D)];       // cadera → hombro
  const front = [Math.cos(t * D), Math.sin(t * D)];
  const enTorso = (u, v) => {
    const b = v - arc * Math.sin(Math.max(0, Math.min(1, u)) * Math.PI);
    return [hip[0] + up[0] * u * L.torso + front[0] * b, hip[1] + up[1] * u * L.torso + front[1] * b];
  };
  const hom = enTorso(1, 0);
  const ejesHombro = [-up[0], -up[1]];                  // u hacia los pies
  const n = P.n || { a: [4, 8] }, f = P.f || n;
  const ln = P.ln || { p: [hip[0] + 2, 176] }, lf = P.lf || ln;
  const mano = (m, o) => m.c
    ? miembro({ p: [o[0] - up[0] * m.c[0] + front[0] * m.c[1], o[1] - up[1] * m.c[0] + front[1] * m.c[1]], s: m.s, k: m.k }, o, L.brazo, L.antebrazo, -1)
    : miembro(m, o, L.brazo, L.antebrazo, -1, ejesHombro);
  const [codoN, manoN] = mano(n, hom);
  const [codoF, manoF] = mano(f, hom);
  // Un pie apoyado con la punta nunca atraviesa lo que pisa.
  const firme = (m) => (m.p && m.fa != null ? { ...m, p: [m.p[0], Math.min(m.p[1], techo(m.p, cajas) - suela(m.fa)[1])] } : m);
  const [rodN, tobN] = miembro(firme(ln), hip, L.muslo, L.pierna, 1);
  const [rodF, tobF] = miembro(firme(lf), hip, L.muslo, L.pierna, 1);
  const T = (pts) => pts.map(([u, v]) => enTorso(u, v));

  const pierna = (rod, tob, m) => {
    // El pie apoyado queda horizontal; en el aire, perpendicular a la pierna.
    const [d] = eje(rod, tob);
    let dir;
    if (m.fa != null) dir = [Math.cos(m.fa * D), Math.sin(m.fa * D)];
    else {
      const enCaja = cajas.some(([, x, y, an]) => tob[0] > x - 4 && tob[0] < x + an + 4 && Math.abs(tob[1] - y + 4) < 3);
      const w = enCaja ? 1 : suave((tob[1] - 168) / 6), al = Math.atan2(-d[0], d[1]) * (1 - w);
      dir = [Math.cos(al), Math.sin(al)];
    }
    const q = ([u, v]) => [tob[0] + dir[0] * u - dir[1] * v, tob[1] + dir[1] * u + dir[0] * v];
    // Glúteo: medio pegado a la pelvis y medio al muslo, para que acompañe la
    // flexión de cadera sin quebrarse.
    const [dm] = eje(hip, rod), bt = [-front[0], -front[1]];
    // Cuánto está flexionada la cadera. Con la pierna hacia atrás se deja en el
    // mínimo: si no, los puntos se cruzan y sale un pico en la cintura.
    const real = Math.atan2(-dm[1] * bt[1] - dm[0] * bt[0], dm[0] * bt[1] - dm[1] * bt[0]);
    const flex = Math.min(2.7, Math.max(0.15, real < -2 ? real + 2 * Math.PI : real));
    const gira = (al) => [bt[0] * Math.cos(al) + bt[1] * Math.sin(al), bt[1] * Math.cos(al) - bt[0] * Math.sin(al)];
    const bis = gira(flex / 2), bm = gira(flex), lleno = 2.4 * Math.sin(flex / 2);
    const h = (v, r, e = [0, 0], x = 0) => [hip[0] + v[0] * r + e[0] * x, hip[1] + v[1] * r + e[1] * x];
    const nal = [-dm[1], dm[0]];                         // hacia atrás del muslo
    const gluteo = [enTorso(0.19, -2.4), enTorso(0.19, -6), h(bt, 8.8, up, 2), h(bis, 9.6 + lleno), h(bm, 9.4, dm, 4), h(nal, 7, dm, 9.5), h(nal, 2, dm, 6), h(bis, 1.5)];
    const cola = [enTorso(0.3, -1), enTorso(0.27, -6.4), h(bt, 9.8, up, 3), h(bis, 10.6 + lleno), h(bm, 10.4, dm, 4), h(nal, 8.2, dm, 12), h(nal, -5, dm, 8), h(bt, -5)];
    return {
      contornos: [enEje(hip, rod, PERFIL.muslo.contorno), enEje(rod, tob, PERFIL.pierna.contorno), cola, PIE.map(q)],
      musculos: [
        ...PERFIL.muslo.musculos.map(([k, pts]) => musculo(k, enEje(hip, rod, pts))),
        ...PERFIL.pierna.musculos.map(([k, pts]) => musculo(k, enEje(rod, tob, pts))),
        musculo('gluteos', gluteo), musculo('pie', PIE.map(q)),
      ],
    };
  };

  const brazo = (codo, m) => {
    // Con la mano apoyada en el piso la palma queda plana.
    const [d] = eje(codo, m);
    // `dedosAdelante`: caminando con las manos los dedos no se dan vuelta aunque el torso cuelgue.
    const frenteA = !P.dedosAdelante && Math.cos(t * D) < -0.3 ? -1 : 1, lado = Math.abs(d[0]) > 0.6 ? Math.sign(d[0]) : frenteA;
    // Donde cambia de lado, la mano acompaña al brazo: si no, se da vuelta de golpe.
    const w = (1 - puno) * suave((m[1] - 163) / 7) * (d[0] * frenteA < 0 ? suave(Math.abs(Math.abs(d[0]) - 0.6) / 0.2) : 1) * (P.dedosAdelante ? 1 : suave(Math.abs(Math.cos(t * D) + 0.3) / 0.13));
    const al = Math.atan2(d[1], d[0]);
    const meta = lado > 0 ? 0 : (al < 0 ? -Math.PI : Math.PI);
    const ag = al + (meta - al) * w, dg = [Math.cos(ag), Math.sin(ag)];
    const mun = [m[0] - d[0] * L.antebrazo * 0.16, m[1] - d[1] * L.antebrazo * 0.16];
    const M = ([u, v]) => { const x = (u - 0.84) * L.antebrazo; return [mun[0] + dg[0] * x + dg[1] * v, mun[1] + dg[1] * x - dg[0] * v]; };
    const forma = lerp(ABIERTA, PUNO, puno).map(M);
    const hombro = HOMBRO.map(([u, v]) => sobre(hom, u, v, eje(hom, codo)[0]));
    return {
      contornos: [enEje(hom, codo, PERFIL.brazo.contorno), enEje(codo, m, PERFIL.antebrazo.contorno), hombro, forma],
      musculos: [
        ...PERFIL.brazo.musculos.map(([k, pts]) => musculo(k, enEje(hom, codo, pts))),
        musculo('deltoides', hombro),
        ...PERFIL.antebrazo.musculos.map(([k, pts]) => musculo(k, enEje(codo, m, pts))),
        musculo('mano', forma),
      ],
    };
  };

  const ct = (t + (P.cab || 0)) * D;
  const cuello = enTorso(1.17, 1.2);
  const cu = [Math.sin(ct), -Math.cos(ct)], cf = [Math.cos(ct), Math.sin(ct)];
  const cab = ([u, v]) => [cuello[0] + cu[0] * u + cf[0] * v, cuello[1] + cu[1] * u + cf[1] * v];
  const nuca = [enTorso(0.98, 3.6), enTorso(1.08, 3.2), cab([1.6, 2.6]), cab([5, 1]), cab([6, -6]), enTorso(1.14, -4), enTorso(1, -6)];

  const lejos = (xs) => xs.map(s => ({ ...s, lejos: true }));
  const bF = brazo(codoF, manoF), pF = pierna(rodF, tobF, lf), pN = pierna(rodN, tobN, ln), bN = brazo(codoN, manoN);
  return {
    formas: [
      ...lejos(capa(bF.contornos, bF.musculos)),
      ...lejos(capa(pF.contornos, pF.musculos)),
      ...capa([T(TORSO.contorno), nuca, CABEZA.map(cab), ...pN.contornos], [
        ...TORSO.musculos.map(([k, pts]) => musculo(k, T(pts))),
        musculo('cuello', [enTorso(1.0, 3.4), enTorso(1.1, 2.6), cab([3, 2]), cab([4.4, -3.4]), enTorso(1.14, 0.6)]), musculo('cabeza', CABEZA.map(cab)),
        ...pN.musculos,
      ]),
      ...capa(bN.contornos, bN.musculos),
    ],
    pt: { manoN, manoF, cadera: hip, hombro: hom, tobN, tobF, rodN, rodF, codoN, codoF,
      caderaF: enTorso(0.02, 9), nuca: enTorso(1.04, -7), pecho: enTorso(0.8, 10) },
  };
}

// Contornos (invisibles, sólo tapan). Medio cuerpo; el otro lado es el espejo.
// x hacia afuera, u de cadera a hombro.
const FRENTE = {
  torso: [[0, 1.14], [3.6, 1.14], [4.4, 1.07], [9, 1.03], [14.5, 1], [17, 0.92], [15.4, 0.78], [14.4, 0.64], [12.2, 0.44], [11.6, 0.3], [13.2, 0.12], [14.6, -0.04], [12, -0.18], [5, -0.2], [0, -0.16]],
  // Muslo, pierna y brazo: v positivo hacia ADENTRO.
  muslo: [[-0.1, 0], [-0.04, -6.6], [0.16, -8.6], [0.42, -8.6], [0.72, -6.4], [0.92, -5], [1.06, -4.6], [1.08, 4.4], [0.94, 5], [0.76, 5.6], [0.45, 6.6], [0.1, 6.8]],
  pierna: [[-0.06, 0], [-0.02, -4.5], [0.12, -5], [0.32, -6.4], [0.58, -4.6], [0.84, -2.6], [1.04, -2.8], [1.06, 2.8], [0.84, 2.6], [0.6, 4], [0.34, 6], [0.12, 4.8], [-0.02, 4.4]],
  brazo: [[-0.14, 1], [-0.1, -4], [0.2, -5.2], [0.55, -5], [0.85, -3.8], [1.04, -3.4], [1.08, 2.8], [0.85, 3.4], [0.55, 4.8], [0.2, 4.6], [-0.06, 4]],
  hombro: [[-0.2, 3], [-0.18, -3], [0.05, -5.8], [0.26, -6], [0.5, -2.8], [0.42, 1.5], [0.2, 4.4]],
  antebrazo: [[-0.06, 0], [0, -3.3], [0.2, -4.4], [0.48, -3.4], [0.8, -2], [0.9, -1.9], [0.9, 1.9], [0.78, 2], [0.46, 3], [0.2, 3.9], [0, 3]],
  mano: [[0.82, -1.9], [0.92, -2.8], [1.05, -2.8], [1.14, -1.8], [1.16, 0.8], [1.1, 2.6], [0.98, 3.4], [0.88, 2.2]],
  cabeza: [[0, 0], [2.6, 0.4], [4.8, 2.6], [6.2, 6.4], [6.8, 10.4], [6.2, 14.8], [3.8, 18], [0, 19]],
  pie: [[-2.4, -2.6], [2.4, -2.6], [5, 2], [5.4, 5.4], [-2.6, 5.4], [-3.4, 1.4]],
};

// Los polígonos de la silueta original, pasados a ejes de cada hueso para poder
// doblarlos. `m` es la escala y los pares son las articulaciones de ese dibujo.
const NOMBRES = {
  chest: 'pecho', abs: 'abdomen', obliques: 'oblicuos', neck: 'trapecio', front_deltoids: 'deltoides', back_deltoids: 'deltoides',
  biceps: 'biceps', triceps: 'triceps', back_triceps: 'triceps', forearm: 'antebrazo', back_forearm: 'antebrazo', hands: 'mano', back_hands: 'mano',
  abductors: 'aductores', abductor: 'aductores', quadriceps: 'cuadriceps', knees: 'rodilla', back_knees: 'rodilla', calves: 'gemelos', back_calves: 'gemelos', soleus: 'gemelos',
  cadera: 'abductores', hamstring: 'isquios', gluteal: 'gluteos', trapezius: 'trapecio', upper_back: 'dorsal', lower_back: 'lumbar', head: 'cabeza',
};
const HUESO = {
  torso: ['chest', 'abs', 'obliques', 'neck', 'trapezius', 'upper_back', 'lower_back', 'gluteal', 'cadera'], cabeza: ['head'],
  brazo: ['front_deltoids', 'back_deltoids', 'biceps', 'triceps', 'back_triceps'], antebrazo: ['forearm', 'back_forearm', 'hands', 'back_hands'],
  muslo: ['abductors', 'abductor', 'quadriceps', 'knees', 'hamstring', 'back_knees'], pierna: ['calves', 'back_calves', 'soleus'],
};
function articular(partes, { m, cadera, hombroY, hombro, codo, muneca, hip, rodilla, tobillo }) {
  const local = (a, b) => { const [d, l] = eje(a, b); return ([x, y]) => { const dx = x - a[0], dy = y - a[1]; return [(dx * d[0] + dy * d[1]) / l, (dy * d[0] - dx * d[1]) * m]; }; };
  const ejes = {
    torso: ([x, y]) => [(x - 50) * m, (cadera - y) / (cadera - hombroY)], cabeza: ([x, y]) => [(x - 50) * m, (29 - y) * m],
    brazo: local(hombro, codo), antebrazo: local(codo, muneca), muslo: local(hip, rodilla), pierna: local(rodilla, tobillo),
  };
  const out = {};
  for (const [h, nombres] of Object.entries(HUESO)) {
    out[h] = nombres.flatMap(n => (partes[n] || []).map(t => {
      const v = t.split(' ').map(Number);
      return [NOMBRES[n], v.reduce((r, x, i) => (i % 2 ? r : [...r, [x, v[i + 1]]]), [])];
    })).filter(([, q]) => h === 'cabeza' || q.reduce((a, p) => a + p[0], 0) / q.length > 50)   // sólo el lado derecho
      .map(([k, q]) => [k, q.map(ejes[h])]);
  }
  return out;
}
// La silueta de frente no tiene el abductor (costado de la cadera): se agrega.
const ADELANTE = articular({ ...FRONT_PARTS, cadera: ['61.4 85 66.4 80.6 69.6 91 66.4 92.8'] }, { m: 0.77, cadera: 100, hombroY: 40, hombro: [75, 43], codo: [80, 72], muneca: [95, 99], hip: [61, 100], rodilla: [68.5, 149], tobillo: [76, 195] });
const ATRAS = articular(BACK_PARTS, { m: 0.72, cadera: 106, hombroY: 40, hombro: [77, 43], codo: [80, 79], muneca: [94, 107], hip: [61, 108], rodilla: [67, 160], tobillo: [71, 216] });

const espejar = (medio) => [...medio, ...medio.slice(1, -1).reverse().map(([x, u]) => [-x, u])];

/**
 * Pose de frente. Las medidas son hacia AFUERA (x positivo = se aleja del
 * centro), así una pose simétrica se escribe una sola vez:
 *   c:[x,y]    centro de la cadera
 *   tl, inc    largo visible del torso (se acorta al inclinarse) y ladeo; `tl`
 *              negativo: volcado hacia quien mira, se ve la espalda desde arriba
 *   br:[cx,cy,mx,my]   codo y mano respecto del hombro
 *   pi:[rx,ry,tx,ty]   rodilla y tobillo respecto de (100, 0) del lienzo
 *   brL / piL  el otro lado, si es distinto · rot  gira toda la figura
 *   enc        cuánto suben los hombros
 */
function poseFrente(P, espalda) {
  const [cx, cy] = P.c;
  const tl = P.tl ?? L.torso, inc = (P.inc || 0) * D, enc = P.enc || 0;
  const rot = (P.rot || 0) * D;
  const giro = ([x, y]) => {
    if (!rot) return [x, y];
    const dx = x - cx, dy = y - cy;
    return [cx + dx * Math.cos(rot) - dy * Math.sin(rot), cy + dx * Math.sin(rot) + dy * Math.cos(rot)];
  };
  const T = (x, u) => [cx + x * Math.cos(inc) + u * tl * Math.sin(inc), cy - u * tl * Math.cos(inc) + x * Math.sin(inc)];
  // Los hombros suben solos (encogimiento) sin arrastrar la cintura.
  const H = (x, u) => { const q = T(x, u); return [q[0], q[1] - enc * suave((u - 0.6) / 0.3) * suave((Math.abs(x) - 2) / 8)]; };
  const pt = {};
  const volcado = tl < 0, cuerpoPiernas = [];
  const cuerpo = [], piernas = [], torso = [], brazos = [], sobreBrazos = [];
  const G = (pts) => pts.map(giro);

  // Cabeza: mide lo mismo aunque el torso se vea más corto por la inclinación.
  const base = T(0, 1.13), hc = P.cabY || 0;
  const ky = volcado ? -0.9 : 1;
  const C = ([x, y]) => [base[0] + x * Math.cos(inc) + y * Math.sin(inc), base[1] - y * ky * Math.cos(inc) + x * Math.sin(inc) + hc];
  cuerpo.push(G(espejar(FRENTE.torso).map(([x, u]) => H(x, u))));
  cuerpo.push(G([[-4, -3], [-3.4, 3], [3.4, 3], [4, -3]].map(C)), G(espejar(FRENTE.cabeza).map(C)));
  const M = espalda ? ATRAS : ADELANTE;
  const cara = M.cabeza.map(([k, pts]) => musculo(k, G(pts.map(C))));
  for (const s of [1, -1]) {
    const pi = (s < 0 && P.piL) || P.pi, br = (s < 0 && P.brL) || P.br;
    const cad = T(7 * s, -0.02), rod = [100 + pi[0] * s, pi[1]], tob = [100 + pi[2] * s, pi[3]];
    const seg = (a, b, pts, minimo = 0) => { const [d, l] = eje(a, b); return G(pts.map(([u, v]) => sobre(a, u * Math.max(l, minimo), v * -s, d))); };
    const cp = volcado ? cuerpoPiernas : cuerpo;
    cp.push(seg(cad, rod, FRENTE.muslo, 8), seg(rod, tob, FRENTE.pierna, 8));
    piernas.push(
      ...M.pierna.map(([k, pts]) => musculo(k, seg(rod, tob, pts, 8))),
      ...M.muslo.map(([k, pts]) => musculo(k, seg(cad, rod, pts, 8))));
    // Parado el pie apunta para abajo; si la pierna está acostada, la acompaña.
    const [dp, lp] = eje(rod, tob), ap = Math.atan2(-dp[0], dp[1]);
    const gp = ap * suave((Math.abs(ap) / D - 30) / 30) * suave((lp - 12) / 10);
    const Z = ([x, y]) => giro([tob[0] + x * s * Math.cos(gp) - (y - 1) * Math.sin(gp), tob[1] + x * s * Math.sin(gp) + (y - 1) * Math.cos(gp)]);
    cp.push(FRENTE.pie.map(Z));
    piernas.push(musculo('pie', FRENTE.pie.map(Z)));

    torso.push(...M.torso.map(([k, pts]) => musculo(k, G(pts.map(([x, u]) => H(x * s, u))))));

    const hom = H(17 * s, 0.95);
    const codo = [hom[0] + br[0] * s, hom[1] + br[1]], mano = [hom[0] + br[2] * s, hom[1] + br[3]];
    brazos.push([seg(hom, codo, FRENTE.brazo, 9), seg(hom, codo, FRENTE.hombro, 14), seg(codo, mano, FRENTE.antebrazo, 9), seg(codo, mano, FRENTE.mano, 9)]);
    // El hombro no se acorta con el brazo: mide siempre lo mismo.
    sobreBrazos.push([
      ...M.antebrazo.map(([k, pts]) => musculo(k, seg(codo, mano, pts, 9))),
      ...M.brazo.map(([k, pts]) => musculo(k, seg(hom, codo, pts, k === 'deltoides' ? 20 : 9))),
    ]);
    pt[s > 0 ? 'manoN' : 'manoF'] = giro(mano);
    pt[s > 0 ? 'tobN' : 'tobF'] = giro(tob);
    pt[s > 0 ? 'rodN' : 'rodF'] = giro(rod);
  }
  const formas = [...(volcado ? [...capa(cuerpoPiernas, piernas).map(f => ({ ...f, lejos: true })), ...capa(cuerpo, [...torso, ...cara])] : capa(cuerpo, [...piernas, ...torso, ...cara])), ...capa(brazos[0], sobreBrazos[0]), ...capa(brazos[1], sobreBrazos[1])];
  pt.cadera = [cx, cy]; pt.caderaF = [cx, cy - 4]; pt.nuca = giro(T(0, 1.02)); pt.pecho = giro(T(0, 0.8));
  return { formas, pt };
}

// ── Elementos (banco, cajón, poleas, cargas) ───────────────────────────────
const rect = (k, x, y, w, h) => ({ t: 'p', k, pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]] });

function carga(tipo, pt, frente, enPunto) {
  const N = enPunto ? pt[enPunto] : pt.manoN, F = enPunto ? pt[enPunto] : pt.manoF;
  const medio = [(N[0] + F[0]) / 2, (N[1] + F[1]) / 2];
  const linea = (a, b, k = 'carga') => ({ t: 'l', k, pts: [a, b] });
  const aro = (c, r, k = 'carga') => ({ t: 'c', k, c, r });
  const hexa = (c, r, k = 'carga') => ({ t: 'p', k, pts: [0, 1, 2, 3, 4, 5].map(i => [c[0] + r * Math.cos((i * 60 + 30) * D), c[1] + r * Math.sin((i * 60 + 30) * D)]) });
  switch (tipo) {
    case 'barra':
      if (!frente) return [aro(N, 14), aro(N, 10.5, 'carga-d'), aro(N, 5, 'carga-d'), aro(N, 1.8, 'eje')];
      return [linea([medio[0] - 58, medio[1]], [medio[0] + 58, medio[1]]),
        rect('carga', medio[0] - 58, medio[1] - 12, 5, 24), rect('carga', medio[0] + 53, medio[1] - 12, 5, 24)];
    case 'mancuernas': case 'mancuerna': {
      const una = (p) => frente
        ? [linea([p[0] - 6, p[1]], [p[0] + 6, p[1]]), rect('carga', p[0] - 10, p[1] - 4.5, 4.5, 9), rect('carga', p[0] + 5.5, p[1] - 4.5, 4.5, 9)]
        : [hexa(p, 6.2), hexa(p, 4, 'carga-d'), aro(p, 1.5, 'eje')];
      return tipo === 'mancuerna' ? una(enPunto ? N : N) : [...una(N), ...una(F).map(s => ({ ...s, lejos: !frente }))];
    }
    case 'kettlebell': case 'kettlebells': {
      const en = (p, pts) => pts.map(([x, y]) => [p[0] + x, p[1] + y]);
      const una = (p) => [{ t: 'l', k: 'asa', pts: en(p, [[-4.6, 7], [-4.4, 1.6], [-2.6, -1], [2.6, -1], [4.4, 1.6], [4.6, 7]]) },
        { t: 'p', k: 'carga', curva: true, pts: en(p, [[-3.6, 5.4], [3.6, 5.4], [7.4, 9.6], [7, 15.4], [3.8, 18.6], [-3.8, 18.6], [-7, 15.4], [-7.4, 9.6]]) }, aro([p[0], p[1] + 12], 3.4, 'carga-d')];
      return tipo === 'kettlebells' ? [...una(N), ...una(F)] : una(frente ? medio : N);
    }
    case 'volante': return [aro(medio, 14), aro(medio, 10, 'carga-d'), linea(N, F, 'carga-d')];
    case 'disco': return [aro(frente ? medio : N, 11.5), aro(frente ? medio : N, 8.4, 'carga-d'), aro(frente ? medio : N, 2.4, 'eje')];
    case 'balon': { const c = frente ? medio : [N[0] + 4, N[1]]; return [aro(c, 9), aro(c, 5.4, 'carga-d')]; }
    case 'rueda': return [aro(N, 9), aro(N, 6.2, 'carga-d'), aro(N, 2, 'eje')];
    default: return [];
  }
}

function elemento(e, pt, frente, k) {
  const [tipo, ...v] = e;
  const P = (x) => (typeof x === 'string' ? pt[x] : x);
  switch (tipo) {
    case 'caja': return [rect('apoyo', v[0], v[1], v[2], PISO + 1 - v[1]), rect('apoyo-d', v[0] + 3, v[1] + 3.5, v[2] - 6, Math.max(1, PISO - 5.5 - v[1]))];
    case 'banco': return [{ t: 'l', k: 'apoyo', pts: [[v[0] + 2, PISO], [v[0] + 10, PISO]] }, { t: 'l', k: 'apoyo', pts: [[v[0] + v[2] - 10, PISO], [v[0] + v[2] - 2, PISO]] }, { t: 'l', k: 'apoyo', pts: [[v[0] + 6, v[1] + 5], [v[0] + 6, PISO]] }, { t: 'l', k: 'apoyo', pts: [[v[0] + v[2] - 6, v[1] + 5], [v[0] + v[2] - 6, PISO]] }, rect('tapizado', v[0], v[1], v[2], 6)];
    case 'tabla': return [{ t: 'l', k: 'apoyo-g', pts: [v[0], v[1]] }];         // respaldo inclinado
    case 'linea': return [{ t: 'l', k: 'apoyo', pts: [P(v[0]), P(v[1])] }];
    // Banco visto desde arriba, detrás del cuerpo.
    case 'bancoArriba': return [rect('tapizado', v[0], v[1], v[2], v[3])];
    // Poste del que se agarra una mano.
    case 'poste': { const c = P(v[0]); return [{ t: 'l', k: 'apoyo-g', pts: [[c[0], v[1]], [c[0], PISO]] }]; }
    // Brazo de una máquina: del eje a la manija que se agarra.
    case 'palanca': { const c = P(v[1]); return [{ t: 'l', k: 'apoyo-g', pts: [v[0], c] }, { t: 'c', k: 'apoyo', c: v[0], r: 4 }, { t: 'c', k: 'apoyo-g', c, r: 4 }]; }
    // Barra T: gira en el piso, se agarra en el medio y lleva los discos en la punta.
    case 'barraT': { const c = P(v[1]), [d] = eje(v[0], c), q = [c[0] + d[0] * v[2], c[1] + d[1] * v[2]];
      return [{ t: 'l', k: 'apoyo-g', pts: [v[0], q] }, { t: 'c', k: 'apoyo', c: v[0], r: 3 }, { t: 'c', k: 'carga', c: q, r: 12 }, { t: 'c', k: 'carga-d', c: q, r: 8.8 }, { t: 'c', k: 'eje', c: q, r: 2.2 }]; }
    // Almohadilla que acompaña al cuerpo; con poste si apoya en el piso.
    case 'pad': { const c = P(v[0]), y = c[1] + (v[3] || 0), x = c[0] + (v[4] || 0);
      return [...(v[5] ? [{ t: 'l', k: 'apoyo', pts: [[x, y], [x, PISO]] }] : []), rect('tapizado', x - v[1] / 2, y - v[2] / 2, v[1], v[2])]; }
    case 'barraFija': return [{ t: 'c', k: 'apoyo-g', c: v[0], r: 5 }];
    case 'pared': return [{ t: 'l', k: 'apoyo-g', pts: [[v[0], 20], [v[0], PISO]] }];
    // Cable, banda o cinta: del anclaje a la mano (o al tobillo).
    case 'cable': return [{ t: 'l', k: v[2] === 'banda' ? 'banda' : 'cable', pts: [P(v[0]), P(v[1])] }, ...(typeof v[0] === 'string' ? [] : [{ t: 'c', k: 'apoyo', c: v[0], r: 3 }])];
    // Plataforma perpendicular a la pierna, pegada a la planta del pie.
    case 'placa': { const c = P(v[0]), d = [0.9, -0.43]; const q = [c[0] + d[0] * 5, c[1] + d[1] * 5];
      return [{ t: 'l', k: 'apoyo-g', pts: [[q[0] - d[1] * -v[1] * 0.45, q[1] + d[0] * v[1] * 0.45], [q[0] + d[1] * v[1], q[1] - d[0] * v[1]]] }]; }
    case 'pelota': { // en la mano, sale, pega y vuelve
      const u = k < 0.4 ? 0 : k < 0.55 ? (k - 0.4) / 0.15 : k < 0.85 ? 1 - (k - 0.55) / 0.3 : 0;
      const q = lerp(P(v[0]), v[1], u); return [{ t: 'c', k: 'carga', c: q, r: 9 }, { t: 'c', k: 'carga-d', c: q, r: 5.4 }]; }
    case 'soga': { // la cuerda pasa por arriba y por abajo
      return [{ t: 'q', k: 'cable', pts: [pt.manoF, [100, 98 + 170 * Math.cos((k - 0.5) * 2 * Math.PI)], pt.manoN] }];
    }
    default: return [];
  }
}

// Si un miembro está definido de distinta forma en dos poses (la mano apoyada en
// una y suelta en la otra), se pasan las dos a ángulos y se gira por el lado
// corto. Interpolar un punto contra un ángulo haría saltar el brazo.
const TIPOS = ['a', 'p', 'c'];
const BASE = { f: 'n', lf: 'ln' };
const tipoDe = (m) => TIPOS.find(t => m?.[t]);
const angulo = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]) / D;
function enAngulos(P, k) {
  const { pt } = poseLado(P);
  const [o, j, e] = { n: [pt.hombro, pt.codoN, pt.manoN], f: [pt.hombro, pt.codoF, pt.manoF], ln: [pt.cadera, pt.rodN, pt.tobN], lf: [pt.cadera, pt.rodF, pt.tobF] }[k];
  return [angulo(o, j), angulo(j, e)];
}
const corto = (de, a) => a.map((x, i) => x + 360 * Math.round((de[i] - x) / 360));

function emparejar(A, B) {
  const a = { ...A }, b = { ...B };
  for (const k of ['f', 'lf', 'n', 'ln']) {
    if (!a[k] && b[k] && a[BASE[k]]) a[k] = a[BASE[k]];
    if (!b[k] && a[k] && b[BASE[k]]) b[k] = b[BASE[k]];
    if (!a[k] || !b[k] || tipoDe(a[k]) === tipoDe(b[k])) continue;
    const ua = tipoDe(a[k]) === 'a' ? a[k].a : enAngulos(a, k);
    const ub = tipoDe(b[k]) === 'a' ? b[k].a : enAngulos(b, k);
    const limpio = (m, x) => { const r = { ...m, a: x }; delete r.p; delete r.c; delete r.s; return r; };
    // Manda el lado escrito en ángulos: su valor dice por dónde se gira.
    if (tipoDe(a[k]) === 'a') { a[k] = limpio(a[k], ua); b[k] = limpio(b[k], corto(ua, ub)); }
    else { b[k] = limpio(b[k], ub); a[k] = limpio(a[k], corto(ub, ua)); }
  }
  return [a, b];
}

// ¿La mano agarra algo? Entonces va en puño; si no, abierta.
const cierra = (a) => (a.carga && !a.cargaEn) || a.cargaEn === 'nuca' || a.cargaEn === 'caderaF' || a.puno
  || (a.elementos || []).some(e => ['barraFija', 'pelota', 'palanca'].includes(e[0]) || (e[0] === 'cable' && /^mano/.test(e[2])));

// Un pie con inclinación propia en una sola de las dos poses: en la otra, si
// está apoyado, es 0 (plano). Si se dejara fijo, se hundiría en el piso.
const mezcla = (kk, con, sin, s) => (kk === 'k' || kk === 'k2' ? lerp(con[kk], 1, s) : kk === 'fa' && (sin.p?.[1] ?? 0) > 130 ? lerp(con.fa, 0, s) : con[kk]);

// Lo que vale una medida cuando la pose no la nombra (el resto, 0).
const NATURAL = { tl: L.torso };

// Cómo se recorre cada tramo. Un cuerpo en el aire frena al subir y acelera al
// caer (parábola): con el mismo vaivén suave para todo, los saltos flotaban.
const CURVAS = {
  suave: (u) => u * u * (3 - 2 * u), parejo: (u) => u,
  empuja: (u) => u * u, sube: (u) => 1 - (1 - u) * (1 - u), cae: (u) => u * u, frena: (u) => 1 - (1 - u) * (1 - u),
};

// Pie o mano que pasa de un apoyo a otro: se levanta, no patina. `desliza` es
// para los que sí van arrastrados; `cinta`, para las marchas en el lugar, donde
// sólo se levanta el que va hacia adelante.
function alzar(anim, a, b, s, cajas, tope) {
  const dx = b[0] - a[0];
  if (anim.desliza || Math.abs(dx) < 8 || (anim.cinta && dx < 0) || !apoyado(a, cajas) || !apoyado(b, cajas)) return 0;
  return 4 * s * (1 - s) * (Math.min(tope, Math.abs(dx) * 0.35) + Math.abs(b[1] - a[1]) * 0.15);
}

// Subir o bajar de un cajón: el pie sube primero y avanza después (al bajar, al
// revés). En línea recta atravesaba el canto.
function pisada(anim, a, b, s, cajas, tope = 11) {
  const alto = b[1] - a[1], q = lerp(a, b, s);
  if (Math.abs(alto) > 12 && !anim.desliza && apoyado(a, cajas) && apoyado(b, cajas)) {
    const antes = 1 - (1 - s) ** 3, tarde = s ** 3;
    q[0] = lerp(a[0], b[0], alto < 0 ? tarde : antes);
    q[1] = lerp(a[1], b[1], alto < 0 ? antes : tarde);
  }
  return [q[0], q[1] - alzar(anim, a, b, s, cajas, tope)];
}

/** Formas de una animación en el instante k (0..1 del ciclo). */
export function formasEn(anim, k) {
  const fr = anim.poses, n = fr.length;
  let i, u, curva = null;
  const cajas = (anim.elementos || []).filter(e => e[0] === 'caja');
  if (anim.tramos) {                                              // [duración, curva] de cada pose a la que sigue
    let x = (k % 1) * anim.tramos.reduce((t, [d]) => t + d, 0);
    for (i = 0; i < n - 1 && x >= anim.tramos[i][0]; i++) x -= anim.tramos[i][0];
    u = Math.min(1, x / anim.tramos[i][0]); curva = CURVAS[anim.tramos[i][1]];
  } else if (n === 1) { i = 0; u = 0; } else if (anim.ciclo) {          // A → B → C → A
    const x = (k % 1) * n; i = Math.floor(x) % n; u = x - Math.floor(x);
  } else {                                                        // A → B → A
    const y = k < 0.5 ? k * 2 : 2 - k * 2, x = y * (n - 1);
    i = Math.min(n - 2, Math.floor(x)); u = x - i;
  }
  // Se queda un instante en cada extremo: ahí es donde se lee la postura.
  const q = anim.rapido ? u : Math.min(1, Math.max(0, (u - 0.12) / 0.76));
  const s = curva ? curva(u) : CURVAS.suave(q);
  let A = fr[i], B = fr[(i + 1) % n] || A;
  if (!anim.frente && A !== B) [A, B] = emparejar(A, B);
  if (anim.frente) {
    for (const [l, d] of [['brL', 'br'], ['piL', 'pi']]) {
      if (A[l] && !B[l]) B = { ...B, [l]: B[d] };
      else if (B[l] && !A[l]) A = { ...A, [l]: A[d] };
    }
  }
  const P = {};
  for (const key of new Set([...Object.keys(A), ...Object.keys(B)])) {
    const a = A[key], b = B[key];
    if (a === undefined || b === undefined) P[key] = typeof (a ?? b) === 'number' ? lerp(a ?? (NATURAL[key] || 0), b ?? (NATURAL[key] || 0), s) : (s < 0.5 ? a ?? b : b ?? a);
    else if (a && typeof a === 'object' && !Array.isArray(a)) {
      const m = {};
      for (const kk of new Set([...Object.keys(a), ...Object.keys(b)])) m[kk] = a[kk] === undefined ? mezcla(kk, b, a, 1 - s) : b[kk] === undefined ? mezcla(kk, a, b, s) : lerp(a[kk], b[kk], s);
      if (a.p && b.p) m.p = pisada(anim, a.p, b.p, s, cajas, key[0] === 'l' ? 11 : 12);
      P[key] = m;
    } else P[key] = lerp(a, b, s);
  }
  if (anim.frente) {
    for (const [key, lado] of [['pi', 1], ['piL', -1]]) {
      const a = A[key] || A.pi, b = B[key] || B.pi;
      if (!P[key] || !a || !b) continue;
      const [x, y] = pisada(anim, [100 + a[2] * lado, a[3]], [100 + b[2] * lado, b[3]], s, cajas);
      const dx = (x - 100) * lado - P[key][2], dy = y - P[key][3];
      if (dx || dy) P[key] = [P[key][0] + dx * 0.5, P[key][1] + dy * 0.5, P[key][2] + dx, P[key][3] + dy];
    }
  }
  const { formas, pt } = anim.frente ? poseFrente(P, anim.espalda) : poseLado(P, cierra(anim) ? 1 : 0, cajas);
  const extra = (anim.elementos || []).flatMap(e => elemento(e, pt, anim.frente, k));
  const c = anim.carga ? carga(anim.carga, pt, anim.frente, anim.cargaEn) : [];
  const piso = anim.sinPiso ? [] : [{ t: 'l', k: 'piso', pts: [[-60, PISO + 1], [260, PISO + 1]] }];
  return [...piso, ...extra, ...formas, ...c];
}

// ── Dibujo ─────────────────────────────────────────────────────────────────
const NS = 'http://www.w3.org/2000/svg';
const r1 = (x) => Math.round(x * 10) / 10;

// Curva cerrada que pasa por todos los puntos (Catmull-Rom).
function curva(pts) {
  const n = pts.length;
  let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const a = pts[(i - 1 + n) % n], b = pts[i], c = pts[(i + 1) % n], e = pts[(i + 2) % n];
    d += `C${r1(b[0] + (c[0] - a[0]) / 6)} ${r1(b[1] + (c[1] - a[1]) / 6)} ${r1(c[0] - (e[0] - b[0]) / 6)} ${r1(c[1] - (e[1] - b[1]) / 6)} ${r1(c[0])} ${r1(c[1])}`;
  }
  return d + 'Z';
}

function atributos(s) {
  if (s.t === 'c') return { cx: r1(s.c[0]), cy: r1(s.c[1]), r: s.r };
  if (s.t === 'q') return { d: `M${s.pts[0].map(r1)} Q${s.pts[1].map(r1)} ${s.pts[2].map(r1)}` };
  if (s.t === 'm') return { d: s.subs.map(curva).join('') };
  if (s.curva) return { d: curva(s.pts) };
  return { points: s.pts.map(p => `${r1(p[0])},${r1(p[1])}`).join(' ') };
}
const ETIQUETA = { p: 'polygon', l: 'polyline', c: 'circle', q: 'path', m: 'path' };
const etiqueta = (s) => (s.curva ? 'path' : ETIQUETA[s.t]);
const clase = (s, activos) => `fig-${s.k}${s.musculo ? ' fig-musculo' : ''}${s.lejos ? ' fig-lejos' : ''}${!s.musculo ? '' : activos.principal.has(s.k) ? ' fig-activo' : activos.secundario.has(s.k) ? ' fig-apoya' : ''}`;

// Encuadre: el cuadrado más chico donde entra todo el recorrido. Sin esto un
// ejercicio acostado usa un tercio del cuadro y en la miniatura no se entiende.
const vistas = new WeakMap();
function vista(anim) {
  const guardada = vistas.get(anim.poses);
  if (guardada) return guardada;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let k = 0; k < 1; k += 1 / 24) {
    for (const s of formasEn(anim, k)) {
      if (['piso', 'banda'].includes(s.k) || (s.k === 'cable' && s.t !== 'q') || (s.k === 'apoyo' && s.t === 'c')) continue;
      const r = s.t === 'c' ? s.r : 0;
      for (const [x, y] of s.t === 'c' ? [s.c] : s.t === 'q' ? [lerp(lerp(s.pts[0], s.pts[2], 0.5), s.pts[1], 0.5)] : s.pts || s.subs.flat()) {
        x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r);
      }
    }
  }
  const lado = Math.max(x1 - x0, y1 - y0, 120) + 10;
  const v = [(x0 + x1) / 2 - lado / 2, (y0 + y1) / 2 - lado / 2, lado, lado].map(r1);
  vistas.set(anim.poses, v);
  return v;
}

/** SVG quieto (como texto). `k` elige el instante. */
export function figuraSvg(anim, activos, k = 0) {
  const cuerpo = formasEn(anim, k).map(s => {
    const at = Object.entries(atributos(s)).map(([n, v]) => `${n}="${v}"`).join(' ');
    return `<${etiqueta(s)} class="${clase(s, activos)}" ${at}/>`;
  }).join('');
  return `<svg class="figura" viewBox="${vista(anim).join(' ')}" aria-hidden="true" focusable="false">${cuerpo}</svg>`;
}

// Un solo reloj para todas las figuras en pantalla. Se apaga cuando no queda
// ninguna, y saca de la lista las que ya no están en el documento.
//
// NO se frena con "Reducir movimiento" del teléfono: acá el movimiento es el
// contenido, no un adorno, y quien tenía ese ajuste prendido veía un dibujo
// quieto y pensaba que la animación no existía. Para pararla se la toca.
const vivas = new Set();
let reloj = 0, ultimo = 0;
function paso(ahora) {
  reloj = 0;
  if (ahora - ultimo >= 32) {
    ultimo = ahora;
    for (const v of vivas) {
      if (!v.svg.isConnected) { vivas.delete(v); ojo?.unobserve(v.svg); continue; }
      if (!v.svg._visible || v.svg._pausa) continue;
      const k = (ahora / v.anim.ms) % 1;
      formasEn(v.anim, k).forEach((s, i) => {
        const el = v.nodos[i];
        if (el) for (const [n, val] of Object.entries(atributos(s))) el.setAttribute(n, val);
      });
    }
  }
  if (vivas.size) reloj = requestAnimationFrame(paso);
}

// Sólo se mueven las que están a la vista: una lista larga no gasta batería.
const ojo = typeof IntersectionObserver === 'undefined' ? null
  : new IntersectionObserver(es => es.forEach(e => { e.target._visible = e.isIntersecting; }));

/** Pone en movimiento un SVG hecho con figuraSvg(). */
export function animar(svg, anim) {
  if (!svg || !anim || anim.poses.length < 2) return;
  svg._visible = !ojo;
  ojo?.observe(svg);
  // La fase sale del reloj global: si la pantalla se vuelve a dibujar, la
  // figura sigue por donde iba en vez de arrancar de cero.
  vivas.add({ svg, anim: { ms: 2600, ...anim }, nodos: [...svg.children] });
  if (!reloj) reloj = requestAnimationFrame(paso);
}

/** Frena o sigue; devuelve si quedó en pausa. */
export function pausar(svg) { svg._pausa = !svg._pausa; return svg._pausa; }
