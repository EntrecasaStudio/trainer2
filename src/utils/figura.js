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
  if (m.a) {
    const j = punta(o, m.a[0], l1);
    return [j, punta(j, m.a[1], l2)];
  }
  const fin = m.p || sobre(o, m.c[0], m.c[1], ejes);
  return ik(o, fin, l1, l2, signo * (m.s || 1));
}

// ── Polígonos ──────────────────────────────────────────────────────────────
// Cada pieza en ejes propios: u de una articulación a la otra (0..1), v el
// ancho, positivo hacia adelante del cuerpo.
const PIEZAS = {
  muslo: [
    ['cuadriceps', [[0.02, 0.5], [0.12, 7.5], [0.45, 7.8], [0.8, 5], [0.97, 3.6], [0.95, 0.4], [0.5, 0.8]]],
    ['isquios', [[0.04, -1], [0.14, -7], [0.45, -6.6], [0.8, -4], [0.96, -3], [0.94, -0.8], [0.5, -0.4]]],
  ],
  pierna: [
    ['tibial', [[0.02, 3.4], [0.2, 3.8], [0.6, 2.6], [0.97, 2], [0.97, 0], [0.3, 0.4]]],
    ['gemelos', [[0.03, -2.6], [0.2, -6], [0.42, -5.6], [0.7, -2.6], [0.97, -2], [0.97, -0.8], [0.3, -0.6]]],
  ],
  brazo: [
    ['biceps', [[0.18, 0.4], [0.24, 4], [0.55, 4.6], [0.92, 2.6], [0.96, 0.3]]],
    ['triceps', [[0.16, -0.4], [0.24, -4.2], [0.5, -4.6], [0.85, -3], [0.98, -2.4], [0.96, -0.5]]],
  ],
  antebrazo: [
    ['antebrazo', [[0, 2.6], [0.25, 3.6], [0.85, 1.8], [0.85, -1.6], [0.25, -3.2], [0, -2.4]]],
    ['mano', [[0.87, 1.8], [1.02, 2.4], [1.12, 0.6], [1.06, -2], [0.88, -1.6]]],
  ],
};

const eje = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [[(b[0] - a[0]) / l, (b[1] - a[1]) / l], l]; };

function piezas(tipo, a, b, espejo = 1) {
  const [dir, l] = eje(a, b);
  return PIEZAS[tipo].map(([k, pts]) => ({ t: 'p', k, pts: pts.map(([u, v]) => sobre(a, u * l, v * espejo, dir)) }));
}

const TORSO = [
  // u desde la cadera (0) hacia el hombro (1), v hacia adelante
  ['gluteos', [[-0.16, -7], [-0.02, -10], [0.14, -8], [0.2, -3], [0.02, 0], [-0.14, -1.5]]],
  ['lumbar', [[0.18, -7.4], [0.42, -6.4], [0.42, -2], [0.2, -2]]],
  ['dorsal', [[0.44, -6.6], [0.7, -9], [0.94, -8], [0.86, -2.4], [0.44, -1.8]]],
  ['trapecio', [[0.96, -7.6], [1.08, -4], [1.2, -1.6], [1.1, 1], [0.94, -2]]],
  ['oblicuos', [[0.14, -1.4], [0.44, -1.2], [0.62, 0.6], [0.46, 2.4], [0.16, 2.2]]],
  ['abdomen', [[0.04, 6], [0.3, 6.4], [0.58, 7], [0.58, 3], [0.3, 3], [0.06, 2.2]]],
  ['pecho', [[0.61, 7.4], [0.76, 9.4], [0.92, 7], [0.98, 2.6], [0.8, 0.6], [0.62, 2.4]]],
];

function poseLado(P) {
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
    ? miembro({ p: [o[0] - up[0] * m.c[0] + front[0] * m.c[1], o[1] - up[1] * m.c[0] + front[1] * m.c[1]], s: m.s }, o, L.brazo, L.antebrazo, -1)
    : miembro(m, o, L.brazo, L.antebrazo, -1, ejesHombro);
  const [codoN, manoN] = mano(n, hom);
  const [codoF, manoF] = mano(f, hom);
  const [rodN, tobN] = miembro(ln, hip, L.muslo, L.pierna, 1);
  const [rodF, tobF] = miembro(lf, hip, L.muslo, L.pierna, 1);

  const pie = (rod, tob, m) => {
    // Apoyado queda horizontal; en el aire, perpendicular a la pierna.
    const [d] = eje(rod, tob);
    let dir;
    if (m.fa != null) dir = [Math.cos(m.fa * D), Math.sin(m.fa * D)];
    else if (tob[1] > 172) dir = [1, 0];
    else dir = [d[1], -d[0]];
    const q = (u, v) => [tob[0] + dir[0] * u - dir[1] * v, tob[1] + dir[1] * u + dir[0] * v];
    return { t: 'p', k: 'pie', pts: [q(-4, -1), q(3, -2), q(11, 2.2), q(11.5, 4), q(-4.5, 4)] };
  };

  const lejos = (xs) => xs.map(s => ({ ...s, lejos: true }));
  const cabDir = P.cab != null ? P.cab : 0;
  const cuello = enTorso(1.18, 1.5);
  const ct = (t + cabDir) * D;
  const cu = [Math.sin(ct), -Math.cos(ct)], cf = [Math.cos(ct), Math.sin(ct)];
  const cab = (u, v) => [cuello[0] + cu[0] * u + cf[0] * v, cuello[1] + cu[1] * u + cf[1] * v];
  const cabeza = { t: 'p', k: 'cabeza', pts: [[0, -3], [6, -6.5], [13, -6.5], [18, -2.5], [18.5, 3], [14, 7], [8, 7.4], [3, 6], [0, 2.4]].map(([u, v]) => cab(u, v)) };
  // Hombro: sigue al brazo para que no quede un hueco al levantarlo.
  const hombro = (codo) => {
    const [d] = eje(hom, codo);
    return ['delt_ant', 'delt_post'].map((k, i) => {
      const s = i ? -1 : 1;
      return { t: 'p', k, pts: [[-5, 0], [-4, 4.6 * s], [3, 6 * s], [9, 3.4 * s], [11, 0.2 * s]].map(([u, v]) => sobre(hom, u, v, d)) };
    });
  };

  return {
    formas: [
      ...lejos([...piezas('antebrazo', codoF, manoF), ...piezas('brazo', hom, codoF)]),
      ...lejos([...piezas('muslo', hip, rodF), ...piezas('pierna', rodF, tobF), pie(rodF, tobF, lf)]),
      cabeza,
      ...TORSO.map(([k, pts]) => ({ t: 'p', k, pts: pts.map(([u, v]) => enTorso(u, v)) })),
      ...piezas('muslo', hip, rodN), ...piezas('pierna', rodN, tobN), pie(rodN, tobN, ln),
      ...hombro(codoN), ...piezas('brazo', hom, codoN), ...piezas('antebrazo', codoN, manoN),
    ],
    pt: { manoN, manoF, cadera: hip, hombro: hom, tobN, tobF, rodN, rodF, codoN, codoF,
      caderaF: enTorso(0.02, 9), nuca: enTorso(1.04, -7), pecho: enTorso(0.8, 10) },
  };
}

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
  const formas = [], pt = {};
  const poly = (k, pts, extra) => formas.push({ t: 'p', k, pts: pts.map(giro), ...extra });

  // Cabeza y cuello
  const hc = P.cabY || 0;
  poly('cabeza', [[-3, 1.06], [3, 1.06], [3, 1.16], [6.5, 1.24], [7.5, 1.4], [5, 1.54], [0, 1.58], [-5, 1.54], [-7.5, 1.4], [-6.5, 1.24], [-3, 1.16]]
    .map(([x, u]) => { const q = T(x, 1); return [q[0] + (u - 1) * L.torso * Math.sin(inc), q[1] - (u - 1) * L.torso * Math.cos(inc) + hc]; }));

  for (const s of [1, -1]) {
    const pi = (s < 0 && P.piL) || P.pi, br = (s < 0 && P.brL) || P.br;
    const cad = T(7 * s, -0.02), rod = [100 + pi[0] * s, pi[1]], tob = [100 + pi[2] * s, pi[3]];
    const [dm, lm] = eje(cad, rod), [dp, lp] = eje(rod, tob);
    const seg = (o, d, l, pts) => pts.map(([u, v]) => sobre(o, u * l, v * -s, d));
    // v positivo = hacia adentro
    if (espalda) {
      poly('isquios', seg(cad, dm, lm, [[0.1, -7], [0.5, -6.4], [0.95, -3.4], [0.95, 3.2], [0.5, 5], [0.16, 5]]));
      poly('gemelos', seg(rod, dp, lp, [[0.04, -3.4], [0.25, -6], [0.6, -4], [0.95, -2], [0.95, 2], [0.6, 3.4], [0.25, 5], [0.04, 3]]));
    } else {
      poly('cuadriceps', seg(cad, dm, lm, [[0.02, -6.4], [0.4, -7.6], [0.85, -4.6], [0.95, 0], [0.85, 3], [0.4, 1.4]]));
      poly('aductores', seg(cad, dm, lm, [[0.08, 2], [0.4, 2.4], [0.8, 3.8], [0.6, 5.4], [0.12, 6]]));
      poly('gemelos', seg(rod, dp, lp, [[0.04, -3.4], [0.25, -5.4], [0.6, -3.6], [0.95, -2], [0.95, 2], [0.6, 3], [0.25, 4.6], [0.04, 3]]));
    }
    formas.push({ t: 'p', k: 'pie', pts: [[-3, 0], [3, 0], [5 * 1, 6], [-3, 6]].map(([x, y]) => giro([tob[0] + x * s, tob[1] + y - 1])) });

    // Torso, medio cuerpo por lado
    const H = (x, u) => { const q = T(x * s, u); return [q[0], q[1] - (u > 0.8 ? enc : 0)]; };
    if (espalda) {
      poly('trapecio', [H(1, 1.12), H(4, 1.08), H(13, 0.96), H(6, 0.78), H(1, 0.55)]);
      poly('dorsal', [H(1, 0.52), H(6, 0.74), H(14, 0.86), H(12, 0.6), H(8, 0.36), H(1, 0.4)]);
      poly('lumbar', [H(1, 0.37), H(7, 0.33), H(8, 0.14), H(1, 0.16)]);
      poly('gluteos', [H(1, 0.12), H(9, 0.12), H(12, -0.06), H(9, -0.2), H(1, -0.16)]);
    } else {
      poly('trapecio', [H(3, 1.12), H(4, 1.08), H(12, 1.01), H(3, 1.01)]);
      poly('pecho', [H(1, 0.97), H(9, 0.97), H(14, 0.88), H(12, 0.7), H(6, 0.64), H(1, 0.68)]);
      poly('abdomen', [H(0.8, 0.64), H(5.4, 0.6), H(5.6, 0.3), H(3.4, 0.02), H(0.8, -0.06)]);
      poly('oblicuos', [H(6.4, 0.61), H(11.6, 0.66), H(10, 0.36), H(10.6, 0.1), H(6.4, 0.26)]);
      poly('abductores', [H(5, 0.1), H(10.8, 0.06), H(11.6, -0.12), H(6, -0.1)]);
    }
    const hom = H(17, 0.95);
    const codo = [hom[0] + br[0] * s, hom[1] + br[1]], mano = [hom[0] + br[2] * s, hom[1] + br[3]];
    const [db, lb] = eje(hom, codo), [da, la] = eje(codo, mano);
    const bs = (o, d, l, pts) => pts.map(([u, v]) => sobre(o, u * l, v * -s, d));
    const corto = Math.min(1, lb / 14);
    poly('delt_lat', bs(hom, db, Math.max(lb, 8), [[-0.16, 2.4], [-0.12, -4], [0.2, -5.6], [0.42, -2], [0.2, 3.6]]));
    poly(espalda ? 'triceps' : 'biceps', bs(hom, db, lb, [[0.3, -3.6 * corto - 0.6], [0.6, -4.2], [0.96, -2.4], [0.96, 2.4], [0.6, 4], [0.3, 3.4]]));
    poly('antebrazo', bs(codo, da, Math.max(la, 6), [[0.02, -2.8], [0.3, -3.6], [0.86, -1.8], [0.86, 1.8], [0.3, 3.2], [0.02, 2.6]]));
    poly('mano', bs(codo, da, Math.max(la, 6), [[0.88, -2], [1.06, -2.4], [1.12, 0.6], [1.02, 2.2], [0.88, 1.8]]));
    pt[s > 0 ? 'manoN' : 'manoF'] = giro(mano);
    pt[s > 0 ? 'tobN' : 'tobF'] = giro(tob);
    pt[s > 0 ? 'rodN' : 'rodF'] = giro(rod);
  }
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
  switch (tipo) {
    case 'barra':
      if (!frente) return [aro(N, 13), aro(N, 2.4)];
      return [linea([medio[0] - 58, medio[1]], [medio[0] + 58, medio[1]]),
        rect('carga', medio[0] - 58, medio[1] - 12, 5, 24), rect('carga', medio[0] + 53, medio[1] - 12, 5, 24)];
    case 'mancuernas': case 'mancuerna': {
      const una = (p) => frente
        ? [linea([p[0] - 6, p[1]], [p[0] + 6, p[1]]), rect('carga', p[0] - 10, p[1] - 4.5, 4.5, 9), rect('carga', p[0] + 5.5, p[1] - 4.5, 4.5, 9)]
        : [aro(p, 5.5), aro(p, 1.8)];
      return tipo === 'mancuerna' ? una(enPunto ? N : N) : [...una(N), ...una(F).map(s => ({ ...s, lejos: !frente }))];
    }
    case 'kettlebell': case 'kettlebells': {
      const una = (p) => [linea([p[0] - 3.5, p[1] + 1], [p[0] - 5, p[1] + 6]), linea([p[0] + 3.5, p[1] + 1], [p[0] + 5, p[1] + 6]), aro([p[0], p[1] + 11.5], 7)];
      return tipo === 'kettlebells' ? [...una(N), ...una(F)] : una(frente ? medio : N);
    }
    case 'volante': return [aro(medio, 14), linea(N, F)];
    case 'disco': return [aro(frente ? medio : N, 11), aro(frente ? medio : N, 3)];
    case 'balon': return [aro(frente ? medio : [N[0] + 4, N[1]], 9)];
    case 'rueda': return [aro([N[0], N[1]], 9), aro([N[0], N[1]], 2)];
    default: return [];
  }
}

function elemento(e, pt, frente, k) {
  const [tipo, ...v] = e;
  const P = (x) => (typeof x === 'string' ? pt[x] : x);
  switch (tipo) {
    case 'caja': return [rect('apoyo', v[0], v[1], v[2], PISO + 1 - v[1])];
    case 'banco': return [rect('apoyo', v[0], v[1], v[2], 5), { t: 'l', k: 'apoyo', pts: [[v[0] + 6, v[1] + 5], [v[0] + 6, PISO]] }, { t: 'l', k: 'apoyo', pts: [[v[0] + v[2] - 6, v[1] + 5], [v[0] + v[2] - 6, PISO]] }];
    case 'tabla': return [{ t: 'l', k: 'apoyo-g', pts: [v[0], v[1]] }];         // respaldo inclinado
    case 'linea': return [{ t: 'l', k: 'apoyo', pts: [P(v[0]), P(v[1])] }];
    case 'barraFija': return [{ t: 'c', k: 'apoyo-g', c: v[0], r: 5 }];
    case 'pared': return [{ t: 'l', k: 'apoyo-g', pts: [[v[0], 20], [v[0], PISO]] }];
    // Cable, banda o cinta: del anclaje a la mano (o al tobillo).
    case 'cable': return [{ t: 'l', k: v[2] === 'banda' ? 'banda' : 'cable', pts: [P(v[0]), P(v[1])] }, ...(typeof v[0] === 'string' ? [] : [{ t: 'c', k: 'apoyo', c: v[0], r: 3 }])];
    // Plataforma perpendicular a la pierna, pegada a la planta del pie.
    case 'placa': { const c = P(v[0]), d = [0.9, -0.43]; const q = [c[0] + d[0] * 5, c[1] + d[1] * 5];
      return [{ t: 'l', k: 'apoyo-g', pts: [[q[0] - d[1] * -v[1] * 0.45, q[1] + d[0] * v[1] * 0.45], [q[0] + d[1] * v[1], q[1] - d[0] * v[1]]] }]; }
    case 'pelota': { // en la mano, sale, pega y vuelve
      const u = k < 0.4 ? 0 : k < 0.55 ? (k - 0.4) / 0.15 : k < 0.85 ? 1 - (k - 0.55) / 0.3 : 0;
      const q = lerp(P(v[0]), v[1], u); return [{ t: 'c', k: 'carga', c: q, r: 9 }]; }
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
    if (a === undefined || b === undefined) P[key] = typeof (a ?? b) === 'number' ? lerp(a ?? 0, b ?? 0, s) : (s < 0.5 ? a ?? b : b ?? a);
    else if (a && typeof a === 'object' && !Array.isArray(a)) {
      const m = {};
      for (const kk of new Set([...Object.keys(a), ...Object.keys(b)])) m[kk] = a[kk] === undefined ? b[kk] : b[kk] === undefined ? a[kk] : lerp(a[kk], b[kk], s);
      P[key] = m;
    } else P[key] = lerp(a, b, s);
  }
  const { formas, pt } = anim.frente ? poseFrente(P, anim.espalda) : poseLado(P);
  const extra = (anim.elementos || []).flatMap(e => elemento(e, pt, anim.frente, k));
  const c = anim.carga ? carga(anim.carga, pt, anim.frente, anim.cargaEn) : [];
  const piso = anim.sinPiso ? [] : [{ t: 'l', k: 'piso', pts: [[-60, PISO + 1], [260, PISO + 1]] }];
  return [...piso, ...extra, ...formas, ...c];
}

// ── Dibujo ─────────────────────────────────────────────────────────────────
const NS = 'http://www.w3.org/2000/svg';
const r1 = (x) => Math.round(x * 10) / 10;

function atributos(s) {
  if (s.t === 'c') return { cx: r1(s.c[0]), cy: r1(s.c[1]), r: s.r };
  if (s.t === 'q') return { d: `M${s.pts[0].map(r1)} Q${s.pts[1].map(r1)} ${s.pts[2].map(r1)}` };
  return { points: s.pts.map(p => `${r1(p[0])},${r1(p[1])}`).join(' ') };
}
const ETIQUETA = { p: 'polygon', l: 'polyline', c: 'circle', q: 'path' };
const clase = (s, activos) => `fig-${s.k}${s.lejos ? ' fig-lejos' : ''}${activos.principal.has(s.k) ? ' fig-activo' : activos.secundario.has(s.k) ? ' fig-apoya' : ''}`;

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
      for (const [x, y] of s.t === 'c' ? [s.c] : s.pts) {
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
  const cuerpo = formasEn(anim, k).map(s => {
    const at = Object.entries(atributos(s)).map(([n, v]) => `${n}="${v}"`).join(' ');
    return `<${ETIQUETA[s.t]} class="${clase(s, activos)}" ${at}/>`;
  }).join('');
  return `<svg class="figura" viewBox="${vista(anim).join(' ')}" aria-hidden="true" focusable="false">${cuerpo}</svg>`;
}

// Un solo reloj para todas las figuras en pantalla. Se apaga cuando no queda
// ninguna, y saca de la lista las que ya no están en el documento.
const vivas = new Set();
let reloj = 0, ultimo = 0;
function paso(ahora) {
  reloj = 0;
  if (ahora - ultimo >= 32) {
    ultimo = ahora;
    for (const v of vivas) {
      if (!v.svg.isConnected) { vivas.delete(v); continue; }
      if (v.svg.closest('.exercise-collapse-wrap:not(.show)')) continue;
      const k = (ahora / v.anim.ms) % 1;
      formasEn(v.anim, k).forEach((s, i) => {
        const el = v.nodos[i];
        if (el) for (const [n, val] of Object.entries(atributos(s))) el.setAttribute(n, val);
      });
    }
  }
  if (vivas.size) reloj = requestAnimationFrame(paso);
}

const quieto = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Pone en movimiento un SVG hecho con figuraSvg(). */
export function animar(svg, anim) {
  if (!svg || !anim || anim.poses.length < 2 || quieto()) return;
  // La fase sale del reloj global: si la pantalla se vuelve a dibujar, la
  // figura sigue por donde iba en vez de arrancar de cero.
  vivas.add({ svg, anim: { ms: 2600, ...anim }, nodos: [...svg.children] });
  if (!reloj) reloj = requestAnimationFrame(paso);
}

/** Para quien pidió menos movimiento: inicio y final, uno al lado del otro. */
export function figuraHtml(anim, activos) {
  if (!quieto()) return figuraSvg(anim, activos, 0);
  return figuraSvg(anim, activos, 0) + figuraSvg(anim, activos, anim.ciclo ? 1 / anim.poses.length : 0.5);
}
