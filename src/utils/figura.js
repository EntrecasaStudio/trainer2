/**
 * Figura articulada para mostrar la mecánica de un ejercicio.
 *
 * Mismo lenguaje que las siluetas de músculos (polígonos de trazo fino, el
 * músculo que trabaja relleno con el color del grupo), pero con articulaciones.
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
// Cada parte tiene dos cosas: un CONTORNO (la forma del cuerpo) y los MÚSCULOS
// que van encima. Todo son puntos en ejes propios, unidos con una curva suave:
// u de una articulación a la otra (0..1), v el ancho, positivo hacia adelante.
//
// Los contornos de una misma capa se dibujan juntos, primero el borde de todos y
// después el relleno: así las partes se funden y se ve un cuerpo, no un muñeco
// de piezas encimadas.
const eje = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [[(b[0] - a[0]) / l, (b[1] - a[1]) / l], l]; };
const enEje = (a, b, pts) => { const [dir, l] = eje(a, b); return pts.map(([u, v]) => sobre(a, u * l, v, dir)); };
const suave = (x) => { const q = Math.min(1, Math.max(0, x)); return q * q * (3 - 2 * q); };
const musculo = (k, pts) => ({ t: 'p', k, curva: true, musculo: true, pts });
const detalle = (k, pts, curva = true) => ({ t: 'p', k, curva, pts });

// Mismo sentido de giro en todos los contornos: si no, donde se pisan dos con
// sentido contrario el relleno se anula y queda un agujero.
function orientar(pts) {
  let area = 0;
  pts.forEach(([x, y], i) => { const q = pts[(i + 1) % pts.length]; area += x * q[1] - q[0] * y; });
  return area < 0 ? [...pts].reverse() : pts;
}
const capa = (contornos, encima) => {
  const subs = contornos.map(orientar);
  return [{ t: 'm', k: 'borde', subs }, { t: 'm', k: 'cuerpo', subs }, ...encima];
};

const PERFIL = {
  muslo: {
    contorno: [[-0.13, 1], [-0.06, 7], [0.1, 9.4], [0.3, 10], [0.55, 8.9], [0.8, 6.3], [0.95, 5.6], [1.05, 4.6], [1.1, 0.5], [1.05, -3.6], [0.85, -4.7], [0.6, -6.9], [0.3, -8.6], [0.05, -8.2], [-0.1, -5]],
    musculos: [
      ['cuadriceps', [[0.06, 6.6], [0.25, 9.2], [0.52, 8.2], [0.78, 5.6], [0.89, 4.2], [0.76, 4], [0.5, 5.4], [0.2, 5.2]]],
      ['cuadriceps', [[0.12, 4.4], [0.4, 4.8], [0.7, 3.8], [0.91, 2.8], [0.9, 0.2], [0.66, -1], [0.36, -1.2], [0.14, -0.4]]],
      ['isquios', [[0.16, -1.8], [0.45, -2.2], [0.78, -1.6], [1, -2.6], [0.86, -3.8], [0.55, -4.9], [0.2, -4.9]]],
      ['isquios', [[0.18, -5.8], [0.5, -5.7], [0.86, -4.2], [0.62, -6.4], [0.35, -7.9], [0.2, -7.8]]],
    ],
    rotula: [[0.92, 4.7], [0.99, 5.3], [1.05, 4.1], [1.03, 2.2], [0.95, 2.3]],
  },
  pierna: {
    contorno: [[-0.1, 0], [-0.04, 4.6], [0.08, 4.9], [0.3, 4.4], [0.65, 3], [0.92, 2.7], [1.05, 2.4], [1.08, -2.2], [0.95, -2.9], [0.78, -2.7], [0.58, -4.9], [0.34, -7.5], [0.14, -6.6], [0, -4.4]],
    musculos: [
      ['tibial', [[0.08, 3], [0.3, 3.7], [0.62, 2.4], [0.88, 1.7], [0.7, 1], [0.35, 0.8], [0.12, 1]]],
      ['peroneo', [[0.12, 0.2], [0.4, 0.1], [0.75, 0.3], [0.86, -0.7], [0.62, -1.4], [0.35, -1.1], [0.14, -0.7]]],
      ['gemelos', [[0.05, -1.6], [0.25, -1.9], [0.46, -2.4], [0.56, -3.9], [0.44, -6], [0.28, -6.7], [0.12, -5.6]]],
      ['gemelos', [[0.52, -2], [0.6, -3.7], [0.76, -1.9], [0.92, -1.9], [0.8, -1.1], [0.62, -1.3]]],
    ],
  },
  brazo: {
    contorno: [[-0.12, 0], [-0.05, 5], [0.2, 5.5], [0.55, 5.9], [0.85, 4.4], [1.02, 3.8], [1.1, 0], [1.02, -3.6], [0.82, -4], [0.5, -5.7], [0.22, -5.6], [-0.05, -5]],
    musculos: [
      ['biceps', [[0.28, 1.2], [0.4, 4.4], [0.6, 5], [0.84, 3.4], [0.95, 1.8], [0.72, 0.8], [0.45, 0.4]]],
      ['biceps', [[0.52, -0.2], [0.75, 0.2], [0.96, 1], [0.97, -0.8], [0.8, -1.2], [0.6, -1.1]]],
      ['triceps', [[0.3, -0.8], [0.52, -1.4], [0.74, -1.8], [0.96, -2.4], [0.72, -3], [0.46, -3]]],
      ['triceps', [[0.2, -3], [0.42, -3.7], [0.74, -3.5], [0.54, -4.9], [0.3, -4.9]]],
    ],
  },
  antebrazo: {
    contorno: [[-0.08, 0], [-0.02, 3.8], [0.18, 4.7], [0.45, 3.7], [0.74, 2.3], [0.88, 2.1], [0.9, -1.8], [0.74, -2], [0.45, -3.4], [0.18, -4.3], [0, -3.7]],
    musculos: [
      ['antebrazo', [[0.02, 1.2], [0.1, 3.5], [0.26, 3.8], [0.52, 2.5], [0.74, 1.3], [0.5, 0.5], [0.22, 0.5]]],
      ['antebrazo', [[0.06, -0.5], [0.35, -0.3], [0.74, 0.2], [0.72, -1.2], [0.42, -2.6], [0.14, -3.3]]],
    ],
  },
};
const PUNO = [[0.8, 2], [0.87, 3.4], [0.98, 4], [1.09, 3.4], [1.13, 0.6], [1.1, -2.4], [1, -3.2], [0.88, -2.6], [0.8, -1.8]];
const ABIERTA = [[0.8, 2], [0.92, 3.8], [1.02, 3.1], [1.18, 2], [1.31, 0.8], [1.28, -0.8], [1.1, -2], [0.95, -2.2], [0.8, -1.8]];
const NUDILLOS = [[[1.0, 3.2], [1.03, 0.4]], [[1.1, 1.4], [1.02, 0.2]], [[1.09, -0.8], [1.01, -1]]];
const DEDOS = [[[1.08, 1.4], [1.24, 0.9]], [[1.08, 0], [1.26, 0]], [[0.94, 2.4], [1, 1.4]]];

const TORSO = {
  // u desde la cadera (0) hacia el hombro (1), v hacia adelante
  contorno: [[-0.12, 2], [-0.04, 7.4], [0.12, 8.2], [0.34, 8.1], [0.55, 9.6], [0.72, 12], [0.86, 11.2], [0.97, 7.2], [1.06, 3.8], [1.1, -1], [1.07, -5], [0.97, -8.2], [0.82, -10.3], [0.64, -9.8], [0.44, -7], [0.28, -6.5], [0.1, -8.4], [-0.06, -7]],
  musculos: [
    ['abdomen', [[0.08, 7.3], [0.2, 7.5], [0.2, 4.4], [0.08, 4.4]]],
    ['abdomen', [[0.225, 7.4], [0.34, 7.4], [0.34, 4.2], [0.225, 4.3]]],
    ['abdomen', [[0.365, 7.6], [0.47, 8.2], [0.47, 4.3], [0.365, 4.2]]],
    ['abdomen', [[0.495, 8.4], [0.58, 9.2], [0.6, 4.8], [0.495, 4.4]]],
    ['oblicuos', [[0.1, 3.3], [0.3, 3.2], [0.5, 3.4], [0.56, 1.2], [0.46, -2], [0.28, -2.6], [0.14, -1]]],
    ['lumbar', [[0.16, -6], [0.29, -5.6], [0.42, -6], [0.36, -3.5], [0.2, -3.2]]],
    ['dorsal', [[0.34, -3], [0.46, -5.8], [0.64, -8.9], [0.8, -8.4], [0.87, -4], [0.78, -1], [0.62, -0.4], [0.46, -1.6]]],
    ['serrato', [[0.58, 0.8], [0.62, 3.8], [0.65, 4], [0.64, 0.6]]],
    ['serrato', [[0.66, 0.4], [0.69, 3.7], [0.72, 3.6], [0.72, 0.4]]],
    ['trapecio', [[0.84, -9.2], [0.97, -7], [1.08, -4.3], [1.22, -3.4], [1.16, -0.8], [1.03, -2], [0.92, -4.6]]],
    ['pecho', [[0.63, 8.6], [0.72, 11], [0.86, 10.2], [0.95, 6.6], [0.96, 2.4], [0.84, 1.2], [0.7, 4.4]]],
    ['abductores', [[0.21, -1.6], [0.2, 3], [0.06, 4], [-0.04, 1], [0.04, -3]]],
  ],
};
// Cabeza de perfil, lisa: u hacia arriba desde el cuello, v hacia adelante. La
// mandíbula alcanza para saber para dónde mira; no lleva cara.
const CABEZA = [[1.4, 5.4], [3.4, 7], [7, 7.6], [11, 7.6], [15, 6.4], [18, 2.8], [18.8, -1], [17.4, -5], [14, -7.8], [9.8, -8.2], [6, -6.4], [3.4, -3.6], [1.8, 0.6]];
const MANDIBULA = [[3.2, 5.4], [4, 1.6], [6.4, -1], [9.6, -1.6]];
// Pie descalzo: talón, empeine y dedos en una sola forma.
const PIE = [[-3.4, -4], [-4.6, -0.6], [-5, 2.6], [-3.4, 4], [2, 3.4], [7, 3.8], [12, 4], [13.6, 2.8], [12.4, 1.2], [8.6, -0.6], [5, -2.8], [2.8, -5]];
const EMPEINE = [[2.6, -2], [6, -0.2], [9.6, 1.6]];
const TOBILLO = [[-1.4, -1.6], [0.2, -2.6], [1.4, -1.4], [0, -0.2]];
// Hombro: sigue al brazo para que no quede un hueco al levantarlo.
const HOMBRO = {
  contorno: [[-5.8, 0], [-4.4, 5], [1.5, 7.4], [7.5, 6.4], [12, 1], [7.5, -6.4], [1.5, -7.4], [-4.4, -5]],
  musculos: [
    ['delt_ant', [[-4, 2.4], [-2, 5.4], [3, 6.3], [8, 4.6], [11.4, 1], [4, 2.4]]],
    ['delt_lat', [[-5, 0], [-3.4, 1.7], [3.6, 1.7], [11.4, 0.2], [3.6, -1.7], [-3.4, -1.7]]],
    ['delt_post', [[-4, -2.4], [-2, -5.4], [3, -6.3], [8, -4.6], [11.4, -0.6], [4, -2.4]]],
  ],
};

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
  const [rodN, tobN] = miembro(ln, hip, L.muslo, L.pierna, 1);
  const [rodF, tobF] = miembro(lf, hip, L.muslo, L.pierna, 1);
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
        detalle('rotula', enEje(hip, rod, PERFIL.muslo.rotula)),
        musculo('gluteos', gluteo),
        detalle('hueso', TOBILLO.map(q)), { t: 'l', k: 'raya', pts: EMPEINE.map(q) },
      ],
    };
  };

  const brazo = (codo, m) => {
    // Con la mano apoyada en el piso la palma queda plana.
    const [d] = eje(codo, m);
    const w = (1 - puno) * suave((m[1] - 168) / 7);
    const lado = Math.abs(d[0]) > 0.6 ? Math.sign(d[0]) : (Math.cos(t * D) < -0.3 ? -1 : 1);
    const al = Math.atan2(d[1], d[0]);
    const meta = lado > 0 ? 0 : (al < 0 ? -Math.PI : Math.PI);
    const ag = al + (meta - al) * w, dg = [Math.cos(ag), Math.sin(ag)];
    const mun = [m[0] - d[0] * L.antebrazo * 0.16, m[1] - d[1] * L.antebrazo * 0.16];
    const M = ([u, v]) => { const x = (u - 0.84) * L.antebrazo; return [mun[0] + dg[0] * x + dg[1] * v, mun[1] + dg[1] * x - dg[0] * v]; };
    const forma = lerp(ABIERTA, PUNO, puno).map(M);
    return {
      contornos: [enEje(hom, codo, PERFIL.brazo.contorno), enEje(codo, m, PERFIL.antebrazo.contorno), HOMBRO.contorno.map(([u, v]) => sobre(hom, u, v, eje(hom, codo)[0])), forma],
      musculos: [
        ...PERFIL.brazo.musculos.map(([k, pts]) => musculo(k, enEje(hom, codo, pts))),
        ...HOMBRO.musculos.map(([k, pts]) => musculo(k, pts.map(([u, v]) => sobre(hom, u, v, eje(hom, codo)[0])))),
        ...PERFIL.antebrazo.musculos.map(([k, pts]) => musculo(k, enEje(codo, m, pts))),
        ...lerp(DEDOS, NUDILLOS, puno).map(l => ({ t: 'l', k: 'raya', pts: l.map(M) })),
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
        musculo('cuello', [enTorso(1.0, 3), enTorso(1.08, 2.4), cab([4, 0.4]), cab([5.4, -3]), enTorso(1.12, -0.8)]), { t: 'l', k: 'raya', pts: MANDIBULA.map(cab) },
        ...pN.musculos,
      ]),
      ...capa(bN.contornos, bN.musculos),
    ],
    pt: { manoN, manoF, cadera: hip, hombro: hom, tobN, tobF, rodN, rodF, codoN, codoF,
      caderaF: enTorso(0.02, 9), nuca: enTorso(1.04, -7), pecho: enTorso(0.8, 10) },
  };
}

// Medio cuerpo; el otro lado es el espejo. x hacia afuera, u de cadera a hombro.
const FRENTE = {
  torso: [[0, 1.14], [3.6, 1.14], [4.4, 1.07], [9, 1.03], [14.5, 1], [17, 0.92], [15.4, 0.78], [14.4, 0.64], [12.2, 0.44], [11.6, 0.3], [13.2, 0.12], [14.6, -0.04], [12, -0.18], [5, -0.2], [0, -0.16]],
  adelante: [
    ['trapecio', [[4, 1.13], [5, 1.06], [11.5, 1.01], [8, 0.99], [3.4, 1.0]]],
    ['pecho', [[0.8, 0.95], [6, 0.965], [12.4, 0.93], [14.4, 0.82], [11.4, 0.69], [6, 0.64], [1, 0.68]]],
    ['serrato', [[13.6, 0.71], [11.6, 0.66], [10.4, 0.62], [12.8, 0.655]]],
    ['serrato', [[13.2, 0.64], [11, 0.59], [10, 0.55], [12.4, 0.585]]],
    ['abdomen', [[0.7, 0.62], [5.2, 0.6], [5.6, 0.5], [0.7, 0.5]]],
    ['abdomen', [[0.7, 0.475], [5.5, 0.475], [5.4, 0.37], [0.7, 0.365]]],
    ['abdomen', [[0.7, 0.34], [5.3, 0.345], [5.2, 0.235], [0.7, 0.22]]],
    ['abdomen', [[0.7, 0.195], [5, 0.21], [4, 0.04], [1.6, -0.08], [0.7, -0.08]]],
    ['oblicuos', [[6.6, 0.56], [9.6, 0.55], [11.4, 0.42], [10.7, 0.28], [11.6, 0.15], [8, 0.11], [6.2, 0.24]]],
    ['abductores', [[8.4, 0.08], [12.4, 0.09], [13.6, -0.05], [11.4, -0.16], [8.4, -0.06]]],
  ],
  atras: [
    ['dorsal', [[2, 0.5], [6, 0.66], [13.8, 0.8], [14, 0.66], [11.6, 0.44], [8, 0.3], [2, 0.36]]],
    ['dorsal', [[5.6, 0.72], [8, 0.86], [14.6, 0.89], [14, 0.8], [9, 0.72]]],
    ['trapecio', [[0.6, 1.14], [3.4, 1.12], [6, 1.04], [14, 0.97], [8, 0.89], [4.6, 0.7], [0.6, 0.48]]],
    ['lumbar', [[0.8, 0.44], [2.2, 0.35], [6, 0.29], [6.4, 0.17], [2.6, 0.12], [0.8, 0.14]]],
    ['oblicuos', [[8.4, 0.28], [11, 0.38], [10.8, 0.27], [11.6, 0.16], [8, 0.16]]],
    ['abductores', [[5, 0.15], [11.6, 0.14], [13.4, 0.02], [10, 0.03]]],
    ['gluteos', [[0.8, 0.1], [5, 0.11], [11, 0.01], [13, -0.1], [9.6, -0.22], [3.4, -0.22], [0.8, -0.14]]],
  ],
  // Muslo, pierna y brazo: v positivo hacia ADENTRO.
  muslo: [[-0.1, 0], [-0.04, -6.6], [0.16, -8.6], [0.42, -8.6], [0.72, -6.4], [0.92, -5], [1.06, -4.6], [1.08, 4.4], [0.94, 5], [0.76, 5.6], [0.45, 6.6], [0.1, 6.8]],
  musloAd: [
    ['aductores', [[0.08, 2.6], [0.3, 3.8], [0.56, 4.4], [0.44, 5.8], [0.12, 6]]],
    ['cuadriceps', [[0.08, -2.4], [0.3, -3.2], [0.62, -2.6], [0.84, -1], [0.72, 1.5], [0.4, 2.2], [0.14, 1.4]]],
    ['cuadriceps', [[0.12, -5], [0.3, -7.6], [0.55, -7.2], [0.86, -4.2], [0.74, -3], [0.4, -4.2]]],
    ['cuadriceps', [[0.52, 3], [0.7, 2.4], [0.9, 1.8], [0.93, 3.8], [0.78, 5], [0.6, 4.7]]],
  ],
  musloAt: [
    ['isquios', [[0.2, -6.6], [0.45, -7], [0.74, -5], [1, -4], [0.84, -1.8], [0.5, -1], [0.22, -1.2]]],
    ['isquios', [[0.22, -0.4], [0.5, -0.2], [0.84, 1.4], [1, 3.8], [0.74, 4.8], [0.45, 5.6], [0.22, 5]]],
  ],
  rotula: [[0.93, -1.8], [0.93, 1.8], [1.01, 2.6], [1.07, 1.4], [1.07, -1.4], [1.01, -2.6]],
  pierna: [[-0.06, 0], [-0.02, -4.5], [0.12, -5], [0.32, -6.4], [0.58, -4.6], [0.84, -2.6], [1.04, -2.8], [1.06, 2.8], [0.84, 2.6], [0.6, 4], [0.34, 6], [0.12, 4.8], [-0.02, 4.4]],
  piernaAd: [
    ['tibial', [[0.12, -1.8], [0.34, -3.2], [0.6, -2.4], [0.88, -0.6], [0.6, 0], [0.3, 0.2]]],
    ['gemelos', [[0.16, -4.2], [0.34, -5.6], [0.56, -4], [0.44, -3.7], [0.28, -3.8]]],
    ['gemelos', [[0.14, 3.4], [0.33, 5.2], [0.56, 3.8], [0.66, 2], [0.44, 2], [0.24, 2.2]]],
  ],
  piernaAt: [
    ['gemelos', [[0.06, -2.8], [0.26, -5.6], [0.46, -4.8], [0.54, -2], [0.4, -0.4], [0.12, -0.5]]],
    ['gemelos', [[0.06, 2.6], [0.27, 5.4], [0.5, 4.6], [0.6, 2], [0.42, 0.4], [0.12, 0.5]]],
    ['gemelos', [[0.58, -2.6], [0.62, 0], [0.64, 2.2], [0.84, 1.1], [0.96, 0], [0.84, -1.2]]],
  ],
  brazo: [[-0.14, 1], [-0.1, -4], [0.2, -5.2], [0.55, -5], [0.85, -3.8], [1.04, -3.4], [1.08, 2.8], [0.85, 3.4], [0.55, 4.8], [0.2, 4.6], [-0.06, 4]],
  hombro: [[-0.2, 3], [-0.18, -3], [0.05, -5.8], [0.26, -6], [0.5, -2.8], [0.42, 1.5], [0.2, 4.4]],
  antebrazo: [[-0.06, 0], [0, -3.3], [0.2, -4.4], [0.48, -3.4], [0.8, -2], [0.9, -1.9], [0.9, 1.9], [0.78, 2], [0.46, 3], [0.2, 3.9], [0, 3]],
  mano: [[0.82, -1.9], [0.92, -2.8], [1.05, -2.8], [1.14, -1.8], [1.16, 0.8], [1.1, 2.6], [0.98, 3.4], [0.88, 2.2]],
  cabeza: [[0, 0], [2.6, 0.4], [4.8, 2.6], [6.2, 6.4], [6.8, 10.4], [6.2, 14.8], [3.8, 18], [0, 19]],
  pie: [[-2.6, -3], [2.6, -3], [3.6, 0.6], [5.4, 3.6], [5, 5.8], [1, 6.2], [-2.4, 5.8], [-3.4, 2.4]],
};
const espejar = (medio) => [...medio, ...medio.slice(1, -1).reverse().map(([x, u]) => [-x, u])];

/**
 * Pose de frente. Las medidas son hacia AFUERA (x positivo = se aleja del
 * centro), así una pose simétrica se escribe una sola vez:
 *   c:[x,y]    centro de la cadera
 *   tl, inc    largo visible del torso (se acorta al inclinarse) y ladeo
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
  const cuerpo = [], piernas = [], torso = [], brazos = [], sobreBrazos = [];
  const G = (pts) => pts.map(giro);

  // Cabeza: mide lo mismo aunque el torso se vea más corto por la inclinación.
  const base = T(0, 1.13), hc = P.cabY || 0;
  const C = ([x, y]) => [base[0] + x * Math.cos(inc) + y * Math.sin(inc), base[1] - y * Math.cos(inc) + x * Math.sin(inc) + hc];
  cuerpo.push(G(espejar(FRENTE.torso).map(([x, u]) => H(x, u))));
  cuerpo.push(G([[-4, -3], [-3.4, 3], [3.4, 3], [4, -3]].map(C)), G(espejar(FRENTE.cabeza).map(C)));
  // Sin cara: el mentón (o la nuca) y el cuello dicen de qué lado se ve.
  const cara = [{ t: 'l', k: 'raya', pts: G((espalda ? [[-3.4, 4.4], [0, 5.6], [3.4, 4.4]] : [[-4, 4.2], [-1.6, 2.2], [1.6, 2.2], [4, 4.2]]).map(C)) }];
  if (!espalda) for (const s of [1, -1]) cara.push(musculo('cuello', G([[0.6 * s, -2.4], [2.6 * s, 1.4], [3.4 * s, 1], [2.4 * s, -2]].map(C))));
  for (const s of [1, -1]) {
    const pi = (s < 0 && P.piL) || P.pi, br = (s < 0 && P.brL) || P.br;
    const cad = T(7 * s, -0.02), rod = [100 + pi[0] * s, pi[1]], tob = [100 + pi[2] * s, pi[3]];
    const seg = (a, b, pts, minimo = 0) => { const [d, l] = eje(a, b); return G(pts.map(([u, v]) => sobre(a, u * Math.max(l, minimo), v * -s, d))); };
    cuerpo.push(seg(cad, rod, FRENTE.muslo, 8), seg(rod, tob, FRENTE.pierna, 8));
    piernas.push(
      ...(espalda ? FRENTE.musloAt : FRENTE.musloAd).map(([k, pts]) => musculo(k, seg(cad, rod, pts, 8))),
      ...(espalda ? FRENTE.piernaAt : FRENTE.piernaAd).map(([k, pts]) => musculo(k, seg(rod, tob, pts, 8))));
    if (!espalda) piernas.push(detalle('rotula', seg(cad, rod, FRENTE.rotula, 8)));
    // Parado el pie apunta para abajo; si la pierna está acostada, la acompaña.
    const [dp, lp] = eje(rod, tob), ap = Math.atan2(-dp[0], dp[1]);
    const gp = ap * suave((Math.abs(ap) / D - 30) / 30) * suave((lp - 12) / 10);
    const Z = ([x, y]) => giro([tob[0] + x * s * Math.cos(gp) - (y - 1) * Math.sin(gp), tob[1] + x * s * Math.sin(gp) + (y - 1) * Math.cos(gp)]);
cuerpo.push(FRENTE.pie.map(Z));
    piernas.push(...[-0.6, 1.4, 3.2].map(x => ({ t: 'l', k: 'raya', pts: [[x * 0.7, 1.4], [x, 4.6]].map(Z) })));

    torso.push(...(espalda ? FRENTE.atras : FRENTE.adelante).map(([k, pts]) => musculo(k, G(pts.map(([x, u]) => H(x * s, u))))));

    const hom = H(17 * s, 0.95);
    const codo = [hom[0] + br[0] * s, hom[1] + br[1]], mano = [hom[0] + br[2] * s, hom[1] + br[3]];
    brazos.push([seg(hom, codo, FRENTE.brazo, 9), seg(hom, codo, FRENTE.hombro, 14), seg(codo, mano, FRENTE.antebrazo, 9), seg(codo, mano, FRENTE.mano, 9)]);
    const B = espalda
      ? [['triceps', [[0.26, -3.6], [0.5, -4.3], [0.8, -2.8], [0.64, -0.8], [0.4, -0.4]]], ['triceps', [[0.3, 0.3], [0.62, -0.1], [0.84, 1.2], [0.6, 3.8], [0.36, 3.6]]]]
      : [['biceps', [[0.32, -1.6], [0.58, -3], [0.86, -1.6], [0.95, 0.4], [0.76, 2.6], [0.5, 3.6], [0.32, 2.4]]], ['triceps', [[0.42, -3.6], [0.6, -4.4], [0.88, -3], [0.62, -3.5]]]];
    sobreBrazos.push([
      ...B.map(([k, pts]) => musculo(k, seg(hom, codo, pts, 9))),
      musculo('delt_lat', seg(hom, codo, [[-0.1, -3], [0.06, -5], [0.26, -5.2], [0.48, -2.6], [0.2, -1.8]], 14)),
      musculo(espalda ? 'delt_post' : 'delt_ant', seg(hom, codo, [[-0.13, -2], [0.16, -1.2], [0.44, -1.8], [0.36, 1.4], [0.14, 3.6], [-0.12, 2.4]], 14)),
      musculo('antebrazo', seg(codo, mano, [[0.04, -2.4], [0.2, -3.7], [0.48, -2.7], [0.76, -1], [0.5, -0.4], [0.16, -0.6]], 9)),
      musculo('antebrazo', seg(codo, mano, [[0.1, 0.2], [0.44, 0.4], [0.76, 0.6], [0.46, 2.4], [0.2, 3.2]], 9)),
      ...[-1.4, 0, 1.4].map(v => ({ t: 'l', k: 'raya', pts: seg(codo, mano, [[1.02, v], [1.11, v * 0.9]], 9) })),
    ]);
    pt[s > 0 ? 'manoN' : 'manoF'] = giro(mano);
    pt[s > 0 ? 'tobN' : 'tobF'] = giro(tob);
    pt[s > 0 ? 'rodN' : 'rodF'] = giro(rod);
  }
  const formas = [...capa(cuerpo, [...piernas, ...torso, ...cara]), ...capa(brazos[0], sobreBrazos[0]), ...capa(brazos[1], sobreBrazos[1])];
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
      return [{ t: 'q', k: 'cable', pts: [pt.manoF, [100, 80 + 165 * Math.cos((k - 0.5) * 2 * Math.PI)], pt.manoN] }];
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

/** Formas de una animación en el instante k (0..1 del ciclo). */
export function formasEn(anim, k) {
  const fr = anim.poses, n = fr.length;
  let i, u;
  if (n === 1) { i = 0; u = 0; } else if (anim.ciclo) {          // A → B → C → A
    const x = (k % 1) * n; i = Math.floor(x) % n; u = x - Math.floor(x);
  } else {                                                        // A → B → A
    const y = k < 0.5 ? k * 2 : 2 - k * 2, x = y * (n - 1);
    i = Math.min(n - 2, Math.floor(x)); u = x - i;
  }
  // Se queda un instante en cada extremo: ahí es donde se lee la postura.
  const q = anim.rapido ? u : Math.min(1, Math.max(0, (u - 0.12) / 0.76));
  const s = q * q * (3 - 2 * q);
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
      P[key] = m;
    } else P[key] = lerp(a, b, s);
  }
  const { formas, pt } = anim.frente ? poseFrente(P, anim.espalda) : poseLado(P, cierra(anim) ? 1 : 0, (anim.elementos || []).filter(e => e[0] === 'caja'));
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

// Luz: una copia más chica de cada músculo, corrida hacia arriba a la izquierda.
// Es lo que les da volumen; van todas en un solo trazo.
function conLuz(formas) {
  const chica = ({ pts }) => {
    const n = pts.length, cx = pts.reduce((a, p) => a + p[0], 0) / n, cy = pts.reduce((a, p) => a + p[1], 0) / n;
    return pts.map(([x, y]) => [cx + (x - cx) * 0.5 - 0.5, cy + (y - cy) * 0.6 - 0.5]);
  };
  const out = [];
  let grupo = [];
  // Fibras: dos líneas finas a lo largo de cada músculo. En miniatura se ocultan.
  const fibras = ({ pts }) => {
    let a = pts[0], b = pts[1], max = 0;
    for (const p of pts) for (const q of pts) { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d > max) { max = d; a = p; b = q; } }
    const c = [pts.reduce((x, p) => x + p[0], 0) / pts.length, pts.reduce((y, p) => y + p[1], 0) / pts.length];
    const n = [-(b[1] - a[1]) / (max || 1), (b[0] - a[0]) / (max || 1)];
    let ancho = 0;
    for (const p of pts) ancho = Math.max(ancho, Math.abs((p[0] - c[0]) * n[0] + (p[1] - c[1]) * n[1]));
    return [-0.36, 0.36].map(o => {
      const x = [n[0] * ancho * o, n[1] * ancho * o], e = (p) => [c[0] + (p[0] - c[0]) * 0.72 + x[0] * 0.6, c[1] + (p[1] - c[1]) * 0.72 + x[1] * 0.6];
      return [e(a), [c[0] + x[0] * 1.6, c[1] + x[1] * 1.6], e(b)];
    });
  };
  const cerrar = () => {
    if (grupo.length) out.push({ t: 'm', k: 'luz', subs: grupo.map(chica) }, { t: 'h', k: 'fibra', subs: grupo.flatMap(fibras) });
    grupo = [];
  };
  for (const s of formas) {
    if (!s.musculo) cerrar();
    out.push(s);
    if (s.musculo && !s.lejos) grupo.push(s);
  }
  cerrar();
  return out;
}

function atributos(s) {
  if (s.t === 'c') return { cx: r1(s.c[0]), cy: r1(s.c[1]), r: s.r };
  if (s.t === 'q') return { d: `M${s.pts[0].map(r1)} Q${s.pts[1].map(r1)} ${s.pts[2].map(r1)}` };
  if (s.t === 'h') return { d: s.subs.map(([a, b, c]) => `M${a.map(r1)}Q${b.map(r1)} ${c.map(r1)}`).join('') };
  if (s.t === 'm') return { d: s.subs.map(curva).join('') };
  if (s.curva) return { d: curva(s.pts) };
  return { points: s.pts.map(p => `${r1(p[0])},${r1(p[1])}`).join(' ') };
}
const ETIQUETA = { p: 'polygon', l: 'polyline', c: 'circle', q: 'path', m: 'path', h: 'path' };
const etiqueta = (s) => (s.curva ? 'path' : ETIQUETA[s.t]);
const clase = (s, activos) => `fig-${s.k}${s.musculo ? ' fig-musculo' : ''}${s.lejos ? ' fig-lejos' : ''}${activos.principal.has(s.k) ? ' fig-activo' : activos.secundario.has(s.k) ? ' fig-apoya' : ''}`;

// Encuadre: el cuadrado más chico donde entra todo el recorrido. Sin esto un
// ejercicio acostado usa un tercio del cuadro y en la miniatura no se entiende.
const vistas = new WeakMap();
function vista(anim) {
  const guardada = vistas.get(anim.poses);
  if (guardada) return guardada;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let k = 0; k < 1; k += 1 / 24) {
    for (const s of formasEn(anim, k)) {
      if (['piso', 'cable', 'banda'].includes(s.k) || s.t === 'q' || (s.k === 'apoyo' && s.t === 'c')) continue;
      const r = s.t === 'c' ? s.r : 0;
      for (const [x, y] of s.t === 'c' ? [s.c] : s.pts || s.subs.flat()) {
        x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r);
      }
    }
  }
  const lado = Math.max(x1 - x0, y1 - y0, 120) + 10;
  const v = [(x0 + x1) / 2 - lado / 2, y1 + 5 - lado, lado, lado].map(r1);
  if (anim.sinPiso) v[1] = r1((y0 + y1) / 2 - lado / 2);
  vistas.set(anim.poses, v);
  return v;
}

/** SVG quieto (como texto). `k` elige el instante. */
export function figuraSvg(anim, activos, k = 0) {
  const cuerpo = conLuz(formasEn(anim, k)).map(s => {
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
      conLuz(formasEn(v.anim, k)).forEach((s, i) => {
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
