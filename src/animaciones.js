/**
 * Qué movimiento le corresponde a cada ejercicio del catálogo.
 *
 * MOVIMIENTOS son los patrones (poses para el motor de utils/figura.js).
 * ASIGNADOS dice qué ejercicios usa cada uno. Un ejercicio nuevo del catálogo
 * tiene que sumarse a una lista: el test tests/animaciones.test.js falla si no.
 * Los ejercicios creados desde la app no están acá y no muestran figura.
 */
import { EJERCICIOS_CATALOGO } from './ejercicios-catalogo.js';
import { enPunta } from './utils/figura.js';

// ── Bases de perfil ────────────────────────────────────────────────────────
const pie = (x = 98) => ({ ln: { p: [x, 176] }, lf: { p: [x - 7, 176] } });
const parado = (o = {}) => ({ hip: [97, 104], t: 2, ...pie(), n: { a: [2, 6] }, ...o });
const abajo = (o = {}) => ({ hip: [78, 143], t: 34, ...pie(), n: { a: [2, 6] }, ...o });       // sentadilla
const bisagra = (o = {}) => ({ hip: [74, 113], t: 72, ...pie(94), n: { a: [0, 0] }, cab: -18, ...o });
// Cuerpo recto del tobillo al hombro, apoyado en la punta de los pies. Se da la
// altura del hombro (`sy`) y sale todo lo demás: así los pies no se corren y la
// rodilla no se dobla, suba o baje el pecho.
const RECTO = 73.7 + 46;
function tabla({ sy = 124.2, toe = 30, fa = 70, piso = 180, ...o } = {}) {
  const [ax, ay] = enPunta(toe, fa, piso), s = (ay - sy) / RECTO, c = Math.sqrt(1 - s * s);
  return { hip: [ax + 73.7 * c, ay - 73.7 * s], t: 90 - Math.asin(s) * 180 / Math.PI, cab: 4, n: { p: [140, 177.5] }, ln: { p: [ax, ay], fa }, ...o };
}
const plancha = tabla;
const planchaBaja = (o = {}) => tabla({ sy: 158, ...o });
// En codos: el codo queda quieto en x=146 aunque el cuerpo se hamaque.
function enCodos({ toe = 30, fa = 70, ...o } = {}) {
  let sy = 149.2, P, dx;
  for (let i = 0; i < 6; i++) {
    P = tabla({ toe, fa, sy });
    dx = P.hip[0] + 46 * Math.sin(P.t * Math.PI / 180) - 146;
    sy = 176 - Math.sqrt(27 * 27 - dx * dx);
  }
  return { ...P, cab: 2, n: { a: [-Math.asin(dx / 27) * 180 / Math.PI, 90] }, ...o };
}
const cuatro = (o = {}) => ({ hip: [72, 137], t: 78, cab: 0, n: { p: [120, 177.5] }, ln: { a: [0, -90] }, ...o });
const supino = (o = {}) => ({ hip: [104, 170], t: -90, n: { a: [90, 90] }, ln: { p: [142, 175] }, ...o });
const enBanco = (o = {}) => ({ hip: [104, 133], t: -90, n: { a: [180, 180] }, ln: { p: [142, 176] }, ...o });
const sentado = (o = {}) => ({ hip: [84, 134], t: 0, n: { a: [4, 8] }, ln: { p: [122, 170] }, ...o });
const BANCO = ['banco', 46, 141, 66];
const ASIENTO = ['banco', 66, 142, 40];
const estocada = (o = {}) => ({ hip: [95, 136], t: 4, ln: { p: [124, 176] }, lf: { p: [56, 171], fa: 60 }, n: { a: [2, 6] }, ...o });
const tijera = (o = {}) => ({ hip: [93, 108], t: 2, ln: { p: [116, 176] }, lf: { p: [62, 171], fa: 50 }, n: { a: [2, 6] }, ...o });
const RACK = { c: [6, 17] };            // carga en el hombro
const GOBLET = { c: [13, 15] };         // carga en el pecho
const TRX_ALTO = [168, 14];

// ── Bases de frente ────────────────────────────────────────────────────────
const PIERNAS = [9, 140, 10, 175];
const frente = (o = {}) => ({ c: [100, 104], br: [4, 26, 6, 51], pi: PIERNAS, ...o });
const COLGADOS = [4, 26, 6, 51];
const EN_PECHO = [6, 22, -10, 14];

// ── De costado (plancha lateral y parecidas) ───────────────────────────────
// Se ve de frente, con el cuerpo acostado hacia la izquierda. Los apoyos se dan
// en puntos del lienzo (codo, manos, tobillos) y acá se pasan a la pose de frente:
// lo que toca el piso tiene que quedar quieto aunque la cadera suba o baje.
//   c cadera · inc inclinación del torso (-90 acostado) · arriba/abajo: brazo
//   [codo, mano] · pie/pieL: tobillo de arriba y de abajo · rod/rodL: rodilla
function costado({ c, inc, arriba, abajo, pie, pieL, rod, rodL }) {
  const a = inc * Math.PI / 180;
  const T = (x, u) => [c[0] + x * Math.cos(a) + u * 46 * Math.sin(a), c[1] - u * 46 * Math.cos(a) + x * Math.sin(a)];
  const brazo = ([co, ma], s) => { const h = T(17 * s, 0.95); return [(co[0] - h[0]) * s, co[1] - h[1], (ma[0] - h[0]) * s, ma[1] - h[1]]; };
  const pierna = (tob, r, s) => {
    const h = T(7 * s, -0.02), k = r || [h[0] + (tob[0] - h[0]) * 0.51, h[1] + (tob[1] - h[1]) * 0.51];
    return [(k[0] - 100) * s, k[1], (tob[0] - 100) * s, tob[1]];
  };
  return { c, inc, br: brazo(arriba, 1), brL: brazo(abajo, -1), pi: pierna(pie, rod, 1), piL: pierna(pieL, rodL, -1) };
}
const ANTEBRAZO = [[53, 174], [36, 175.5]];      // codo bajo el hombro, antebrazo en el piso
const EN_CADERA = [[84, 103], [100, 131]];
const LADO_ARRIBA = { c: [100, 150], inc: -72, abajo: ANTEBRAZO, arriba: EN_CADERA, pie: [168, 165], pieL: [168, 171] };
const LADO_ABAJO = { c: [100, 163], inc: -58, abajo: ANTEBRAZO, arriba: [[88, 113], [104, 143]], pie: [168, 165], pieL: [168, 171] };

// ── Saltos ─────────────────────────────────────────────────────────────────
// Agachado → en puntas con la pierna estirada → el aire → cae en puntas → frena
// flexionando. El pie recién deja el piso cuando la pierna terminó de empujar.
const mover = (P, dx) => {
  const q = { ...P, hip: [P.hip[0] + dx, P.hip[1]] };
  for (const k of ['n', 'f', 'ln', 'lf']) if (P[k]?.p) q[k] = { ...P[k], p: [P[k].p[0] + dx, P[k].p[1]] };
  return q;
};
const agachado = (o = {}) => abajo({ hip: [82, 135], t: 38, n: { a: [-40, -30] }, ...o });
const enPuntas = (o = {}) => ({ hip: [102, 96], t: 4, ln: { p: enPunta(110, 45), fa: 45 }, lf: { p: enPunta(103, 45), fa: 45 }, n: { a: [150, 160] }, ...o });
const enAire = (h, o = {}) => ({ hip: [102, 96 - h], t: 2, ln: { p: [102, 168.5 - h], fa: 60 }, lf: { p: [95, 168.5 - h], fa: 60 }, n: { a: [170, 174] }, ...o });
const SALTO = [[0.3, 'empuja'], [0.3, 'sube'], [0.3, 'cae'], [0.35, 'frena']];
const CAIDA = { n: { a: [80, 90] } };

// El mismo gesto para el otro lado, de frente.
const espejo = ({ c, inc = 0, br, brL, pi, piL }) => ({ c: [200 - c[0], c[1]], inc: -inc, br: brL || br, brL: br, pi: piL || pi, piL: pi });

// Estocada con salto: 1 cerca adelante, -1 cerca atrás.
const tijeraEn = (lado, adelante, atras, o) => (lado > 0 ? { ln: adelante, lf: atras, ...o } : { ln: atras, lf: adelante, ...o });
const BRAZOS_TIJERA = { 1: { n: { a: [-26, 60] }, f: { a: [30, 110] } }, [-1]: { n: { a: [30, 110] }, f: { a: [-26, 60] } } };
const caeTijera = (l) => tijeraEn(l, { p: [124, 176] }, { p: enPunta(62, 60), fa: 60 }, { hip: [95, 134], t: 4, ...BRAZOS_TIJERA[l] });
const altaTijera = (l) => tijeraEn(l, { p: enPunta(134, 25), fa: 25 }, { p: enPunta(64, 60), fa: 60 }, { hip: [95, 110], t: 4, ...BRAZOS_TIJERA[l] });
const AIRE_TIJERA = { hip: [95, 86], t: 2, ln: { a: [10, -14] }, lf: { a: [10, -14] }, n: { a: [2, 84] }, f: { a: [2, 84] } };

const LATERAL = { c: [73, 121], inc: -3, br: [12, 22, 2, 40], pi: [-10, 147, -16, 175], piL: [38, 147, 36, 175] };
const LATERAL_ALTO = { c: [80, 104], inc: 5, br: [16, 18, 10, 36], pi: [-14, 139, -16, 172], piL: [32, 139, 34, 172] };
const LATERAL_AIRE = { c: [100, 84], br: [22, 10, 36, 24], pi: [13, 121, 9, 148] };
const PATIN = { c: [126, 118], inc: 12, br: [10, 22, -6, 40], brL: [20, 14, 38, 28], pi: [34, 144, 32, 175], piL: [-2, 148, -14, 166] };
const PATIN_ALTO = { c: [118, 105], inc: 4, br: [14, 20, 4, 40], brL: [18, 16, 26, 32], pi: [31, 139, 34, 172], piL: [2, 140, 0, 164] };
const PATIN_AIRE = { c: [100, 94], br: [18, 16, 20, 36], pi: [18, 129, 14, 158] };
const manosAlPiso = (o = {}) => ({ hip: [76, 146], t: 62, ln: { p: [92, 176] }, n: { p: [118, 177.5] }, ...o });
const BURPEE_ATRAS = { toe: 8, n: { p: [118, 177.5] } };
// Los pies en el aire, con la cadera alta para que las rodillas pasen sin rozar.
const SALTO_ATRAS = { hip: [72, 126], t: 82, ln: { p: [48, 163], fa: 40 }, n: { p: [118, 177.5] } };

// Brazos que se abren a los costados, vistos de perfil y un poco en diagonal: el
// de adelante viene hacia quien mira y el de atrás asoma por encima de la espalda.
// `al` es cuánto se abrieron (0 cuelgan, 90 en cruz); el codo va apenas flexionado.
const abiertos = (al) => {
  const hueso = (g, lado) => {
    const c = Math.cos(g * Math.PI / 180), q = Math.sin(g * Math.PI / 180) * lado;
    const x = 0.55 * q, y = c + 0.44 * q;
    return [Math.atan2(x, y) * 180 / Math.PI, Math.hypot(x, y)];
  };
  const brazo = (lado) => { const [a1, k] = hueso(al, lado), [a2, k2] = hueso(al * 0.88, lado); return { a: [a1, a2], k, k2 }; };
  return { n: brazo(1), f: brazo(-1) };
};
const pajaro = (al) => bisagra({ hip: [70, 114], t: 86, cab: -14, ...abiertos(al) });

export const MOVIMIENTOS = {
  // ── Piernas: sentadillas ──
  sentadilla: { poses: [parado({ n: GOBLET }), abajo({ n: GOBLET })] },
  sentadillaBarra: { cargaEn: 'nuca', poses: [parado({ n: { a: [-24, 158] } }), abajo({ n: { a: [-56, 126] } })] },
  sentadillaZercher: { poses: [parado({ n: { a: [18, 120] } }), abajo({ n: { a: [18, 120] } })], cargaEn: 'codoN' },
  sentadillaLibre: { poses: [parado({ n: { a: [20, 30] } }), abajo({ n: { a: [88, 92] } })] },
  sentadillaPress: { poses: [abajo({ n: RACK }), parado({ n: RACK }), parado({ n: { a: [178, 178] } })] },
  sentadillaRemo: { elementos: [['cable', TRX_ALTO, 'manoN']], poses: [{ hip: [70, 140], t: 8, ...pie(), n: { a: [104, 104] } }, { hip: [84, 107], t: -8, ...pie(), n: { a: [10, 100] } }] },
  pallofSentadilla: { frente: true, elementos: [['cable', [4, 86], 'manoF', 'banda']], poses: [frente({ c: [100, 134], tl: 42, br: [7, 22, -13, 18], pi: [26, 138, 17, 175] }), frente({ br: [-4, 6, -15, 12], pi: [13, 140, 17, 175] })] },
  sentadillaUnaPierna: { poses: [parado({ lf: { a: [18, 10] }, n: { a: [40, 60] } }), { hip: [76, 145], t: 36, ln: { p: [98, 176] }, lf: { a: [82, 86] }, n: { a: [88, 92] } }] },
  pistolTrx: { elementos: [['cable', TRX_ALTO, 'manoN']], poses: [parado({ lf: { a: [18, 10] }, n: { a: [70, 110] } }), { hip: [72, 146], t: 16, ln: { p: [98, 176] }, lf: { a: [82, 86] }, n: { a: [108, 108] } }] },
  wallBall: { elementos: [['pared', 172], ['pelota', 'manoN', [160, 34]]], poses: [abajo({ n: GOBLET }), parado({ n: { a: [160, 166] } })] },
  prensa: { puno: true, elementos: [['tabla', [31, 108], [65, 153]], ['tabla', [65, 154], [90, 162]], ['linea', [66, 156], [66, 180]], ['linea', [42, 124], [42, 180]], ['placa', 'tobN', 26]], poses: [{ hip: [72, 146], t: -42, ln: { p: [114, 116], fa: -62 }, n: { a: [20, 60] } }, { hip: [72, 146], t: -42, ln: { p: [138, 106], fa: -62 }, n: { a: [20, 60] } }] },
  extensionPierna: { elementos: [ASIENTO], poses: [sentado({ hip: [80, 134], t: -8, n: { p: [84, 140] }, ln: { a: [88, 0] } }), sentado({ hip: [80, 134], t: -8, n: { p: [84, 140] }, ln: { a: [88, 86] } })] },
  curlFemoral: { elementos: [['banco', 66, 142, 90]], poses: [{ hip: [92, 134], t: 90, n: { p: [150, 158] }, ln: { a: [-90, -86] } }, { hip: [92, 134], t: 90, n: { p: [150, 158] }, ln: { a: [-90, -176] } }] },
  gemelos: { poses: [parado({ ln: { p: [98, 176], fa: 0 }, lf: { p: [92, 176], fa: 0 } }), parado({ hip: [101, 95], ln: { p: [101, 167], fa: 42 }, lf: { p: [95, 167], fa: 42 } })] },
  gemelosMaquina: { elementos: [['pad', 'nuca', 34, 6, 4, 6], ['palanca', [160, 20], 'nuca'], ['caja', 100, 166, 34]], poses: [parado({ hip: [97, 98], ln: { p: [97, 169], fa: -24 } }), parado({ hip: [101, 82], ln: { p: [101, 153], fa: 40 } })] },
  gemelosEscalon: { elementos: [['caja', 100, 166, 34]], poses: [parado({ hip: [97, 98], ln: { p: [97, 169], fa: -24 } }), parado({ hip: [101, 82], ln: { p: [101, 153], fa: 40 } })] },
  gemeloUnaPierna: { poses: [parado({ lf: { a: [8, -70] } }), parado({ hip: [101, 95], ln: { p: [101, 167], fa: 42 }, lf: { a: [8, -70] } })] },
  sumoGemelos: { frente: true, poses: [frente({ pi: [22, 142, 26, 175], br: [-2, 26, -12, 50] }), frente({ c: [100, 128], pi: [36, 138, 26, 175], br: [-2, 26, -12, 50] }), frente({ c: [100, 96], pi: [22, 134, 26, 167], br: [-2, 26, -12, 50] })] },

  // ── Piernas: bisagras ──
  pesoMuerto: { poses: [{ hip: [72, 129], t: 60, ...pie(94), n: { a: [0, 0] }, cab: -20 }, parado({ n: { a: [6, 6] } })] },
  rumano: { poses: [parado({ n: { a: [6, 6] } }), bisagra()] },
  rumanoRemo: { poses: [parado({ n: { a: [6, 6] } }), bisagra(), bisagra({ n: { a: [-66, 20] } }), bisagra()], ciclo: true },
  bisagraLibre: { poses: [parado({ n: { c: [40, 6] } }), bisagra({ n: { c: [40, 8] } })] },
  rumanoUnaPierna: { poses: [parado({ n: { a: [6, 6] } }), { hip: [84, 107], t: 76, cab: -18, ln: { p: [94, 176] }, lf: { a: [-82, -84] }, n: { a: [0, 0] } }] },
  rumanoUnaPiernaRemo: { ciclo: true, poses: [parado({ n: { a: [6, 6] } }), { hip: [84, 107], t: 76, cab: -18, ln: { p: [94, 176] }, lf: { a: [-82, -84] }, n: { a: [0, 0] } }, { hip: [84, 107], t: 76, cab: -18, ln: { p: [94, 176] }, lf: { a: [-82, -84] }, n: { a: [-66, 20] }, f: { a: [0, 0] } }, { hip: [84, 107], t: 76, cab: -18, ln: { p: [94, 176] }, lf: { a: [-82, -84] }, n: { a: [0, 0] } }] },
  rumanoUnaPiernaTrx: { elementos: [['cable', [184, 14], 'manoN']], poses: [parado({ n: { a: [70, 100] } }), { hip: [80, 108], t: 74, cab: -18, ln: { p: [94, 176] }, lf: { a: [-82, -84] }, n: { a: [96, 100] } }] },
  rumanoUnaPiernaRodilla: { poses: [parado({ lf: { a: [92, 4] }, n: { a: [-20, 60] } }), { hip: [84, 107], t: 74, cab: -18, ln: { p: [94, 176] }, lf: { a: [-82, -84] }, n: { a: [0, 0] } }] },
  rumanoDividido: { poses: [parado({ lf: { p: [66, 172], fa: 50 }, n: { a: [6, 6] } }), { hip: [76, 113], t: 70, cab: -18, ln: { p: [98, 176] }, lf: { p: [66, 172], fa: 50 }, n: { a: [0, 0] } }] },
  pullThrough: { elementos: [['cable', [18, 168], 'manoN', 'banda']], poses: [{ hip: [70, 118], t: 68, cab: -18, ...pie(94), n: { a: [-28, -30] } }, parado({ n: { a: [6, 10] } })] },
  swing: { rapido: true, ms: 1700, poses: [{ hip: [70, 117], t: 62, cab: -20, ...pie(94), n: { a: [-30, -34] } }, parado({ n: { a: [88, 90] } })] },
  swingSentadilla: { poses: [{ hip: [70, 117], t: 62, cab: -20, ...pie(94), n: { a: [-30, -34] } }, parado({ n: GOBLET }), abajo({ n: GOBLET })] },

  // ── Piernas: zancadas ──
  zancada: { poses: [mover(parado(), -33), estocada()] },
  zancadaReversa: { poses: [parado({ hip: [118, 104], ln: { p: [120, 176] }, lf: { p: [113, 176] } }), estocada()] },
  zancadaEstatica: { poses: [tijera(), estocada()] },
  zancadaPulsos: { ms: 1500, poses: [estocada({ hip: [95, 124] }), estocada()] },
  zancadaPress: { poses: [estocada({ n: RACK }), parado({ hip: [118, 104], ln: { p: [120, 176] }, lf: { p: [113, 176] }, n: { a: [178, 178] } })] },
  zancadaRemo: { ciclo: true, poses: [parado({ hip: [118, 104], ln: { p: [120, 176] }, lf: { p: [113, 176] } }), estocada({ t: 40, cab: -14, n: { a: [0, 0] } }), estocada({ t: 40, cab: -14, n: { a: [-60, 30] } }), estocada({ t: 40, cab: -14, n: { a: [0, 0] } })] },
  zancadaCurl: { poses: [parado({ hip: [118, 104], ln: { p: [120, 176] }, lf: { p: [113, 176] } }), estocada({ n: { a: [2, 6] } }), estocada({ n: { a: [6, 142] } })] },
  zancadaGiro: { poses: [estocada({ n: { a: [72, 84] } }), estocada({ n: { a: [70, 84], k: 0.42 } })] },
  zancadaChop: { poses: [parado({ hip: [118, 104], ln: { p: [120, 176] }, lf: { p: [113, 176] }, n: { a: [150, 160] } }), estocada({ t: 16, n: { a: [28, 20] } })] },
  zancadaRodilla: { poses: [estocada({ n: { a: [-26, 60] }, f: { a: [30, 110] } }), { hip: [122, 103], t: 2, ln: { p: [124, 176] }, lf: { p: [162, 143] }, n: { a: [30, 110] }, f: { a: [-26, 60] } }] },
  zancadaDeficit: { elementos: [['caja', 104, 160, 50]], poses: [parado({ hip: [124, 88], ln: { p: [126, 156] }, lf: { p: [120, 156] } }), estocada({ hip: [98, 126], ln: { p: [126, 156] }, lf: { p: [58, 171], fa: 60 } })] },
  bulgara: { elementos: [['banco', 26, 142, 40]], poses: [{ hip: [92, 108], t: 6, ln: { p: [112, 176] }, lf: { p: [54, 138], fa: 100 }, n: { a: [2, 6] } }, { hip: [90, 136], t: 14, ln: { p: [112, 176] }, lf: { p: [54, 138], fa: 100 }, n: { a: [0, 4] } }] },
  bulgaraTrx: { elementos: [['cable', [44, 14], 'tobF']], poses: [{ hip: [96, 106], t: 6, ln: { p: [112, 176] }, lf: { p: [62, 136], fa: 100 }, n: { a: [-20, 60] } }, { hip: [90, 134], t: 16, ln: { p: [112, 176] }, lf: { p: [48, 140], fa: 100 }, n: { a: [40, 100] } }] },
  zancadaCruzada: { frente: true, poses: [frente(), { c: [106, 126], inc: 3, br: [24, 6, 48, 4], pi: [20, 142, 16, 175], piL: [-14, 152, -32, 172] }] },
  lateral: { frente: true, poses: [frente({ br: EN_PECHO }), { c: [122, 128], inc: 8, br: EN_PECHO, pi: [42, 140, 34, 175], piL: [10, 150, 34, 175] }] },
  cosaca: { frente: true, poses: [{ c: [100, 112], br: EN_PECHO, pi: [24, 144, 40, 175] }, { c: [128, 146], inc: 10, br: EN_PECHO, pi: [50, 136, 40, 175], piL: [8, 162, 40, 175] }, { c: [100, 112], br: EN_PECHO, pi: [24, 144, 40, 175] }, { c: [72, 146], inc: -10, br: EN_PECHO, pi: [8, 162, 40, 175], piL: [50, 136, 40, 175] }], ciclo: true, ms: 4200 },
  sumo: { frente: true, poses: [frente({ c: [100, 107], pi: [22, 142, 28, 175], br: [-2, 26, -12, 50] }), frente({ c: [100, 136], pi: [40, 138, 28, 175], br: [-2, 26, -12, 46] })] },
  sumoElevacion: { frente: true, poses: [{ c: [100, 134], tl: 34, pi: [40, 138, 28, 175], br: [-2, 22, -12, 40] }, frente({ c: [100, 107], pi: [22, 142, 28, 175], br: [-4, 4, -13, 2] })] },
  angostaAncha: { frente: true, poses: [frente({ c: [100, 130], pi: [16, 140, 10, 175], br: EN_PECHO }), frente({ br: EN_PECHO }), frente({ c: [100, 134], pi: [40, 138, 30, 175], br: EN_PECHO })] },
  subida: { elementos: [['caja', 104, 144, 52]], poses: [{ hip: [88, 106], t: 14, ln: { p: [122, 140] }, lf: { p: [84, 176] }, n: { a: [2, 6] } }, { hip: [121, 68], t: 2, ln: { p: [122, 140] }, lf: { p: [115, 140] }, n: { a: [2, 6] } }] },
  subidaRodilla: { elementos: [['caja', 104, 144, 52]], poses: [{ hip: [88, 106], t: 14, ln: { p: [122, 140] }, lf: { p: [84, 176] }, n: { a: [2, 6] } }, { hip: [121, 68], t: 2, ln: { p: [122, 140] }, lf: { a: [100, 6] }, n: { a: [2, 6] } }] },
  subidaRapida: { ciclo: true, rapido: true, ms: 1300, elementos: [['caja', 110, 150, 52]], poses: [{ hip: [96, 102], t: 8, ln: { p: [123, 146] }, lf: { p: [88, 176] }, n: { a: [-30, 60] }, f: { a: [30, 110] } }, { hip: [90, 104], t: 6, ln: { p: [92, 176] }, lf: { p: [86, 176] }, n: { a: [-4, 90] }, f: { a: [-4, 90] } }, { hip: [96, 102], t: 8, ln: { p: [92, 176] }, lf: { p: [123, 146] }, n: { a: [30, 110] }, f: { a: [-30, 60] } }, { hip: [90, 104], t: 6, ln: { p: [92, 176] }, lf: { p: [86, 176] }, n: { a: [-4, 90] }, f: { a: [-4, 90] } }] },
  curlIsquiosTrx: { elementos: [['cable', [146, 14], 'tobN']], poses: [{ hip: [84, 152], t: -110, n: { a: [90, 90] }, ln: { p: [152, 142], fa: -80 } }, { hip: [84, 142], t: -122, n: { a: [90, 90] }, ln: { p: [116, 142], fa: -60 } }] },
  curlIsquiosTrxUna: { elementos: [['cable', [146, 14], 'tobN']], poses: [{ hip: [84, 152], t: -110, n: { a: [90, 90] }, ln: { p: [152, 142], fa: -80 }, lf: { a: [120, 120] } }, { hip: [84, 142], t: -122, n: { a: [90, 90] }, ln: { p: [116, 142], fa: -60 }, lf: { a: [140, 120] } }] },
  curlIsquiosDesliza: { desliza: true, poses: [{ hip: [92, 162], t: -101, n: { a: [90, 90] }, ln: { p: [160, 175] } }, { hip: [92, 150], t: -115, n: { a: [90, 90] }, ln: { p: [122, 175] } }] },
  copenhague: { frente: true, elementos: [['banco', 138, 142, 54]], poses: [costado({ ...LADO_ABAJO, c: [100, 160], inc: -62, pie: [166, 138], pieL: [164, 172] }), costado({ ...LADO_ARRIBA, c: [100, 146], inc: -78, pie: [168, 138], pieL: [166, 154], arriba: [[82, 105], [100, 130]] })] },

  // ── Glúteos ──
  hipThrust: { elementos: [['banco', 34, 140, 40]], cargaEn: 'caderaF', poses: [{ hip: [102, 162], t: -60, cab: 24, n: { p: [104, 150] }, ln: { p: [142, 176] } }, { hip: [106, 137], t: -91, cab: 20, n: { p: [108, 126] }, ln: { p: [142, 176] } }] },
  hipThrustUna: { elementos: [['banco', 34, 140, 40]], cargaEn: 'caderaF', poses: [{ hip: [102, 162], t: -60, cab: 24, n: { p: [104, 150] }, ln: { p: [142, 176] }, lf: { a: [130, 40] } }, { hip: [106, 137], t: -91, cab: 20, n: { p: [108, 126] }, ln: { p: [142, 176] }, lf: { a: [150, 50] } }] },
  puente: { cargaEn: 'caderaF', poses: [{ hip: [98, 170], t: -90, n: { a: [90, 90] }, ln: { p: [136, 175] } }, { hip: [96, 147], t: -119, cab: 26, n: { a: [84, 90] }, ln: { p: [136, 175] } }] },
  puenteFrench: { poses: [{ hip: [96, 147], t: -119, cab: 26, n: { a: [180, 276] }, ln: { p: [136, 175] } }, { hip: [96, 147], t: -119, cab: 26, n: { a: [180, 180] }, ln: { p: [136, 175] } }] },
  puenteMarcha: { poses: [{ hip: [96, 147], t: -119, cab: 26, n: { a: [84, 90] }, ln: { p: [136, 175] }, lf: { a: [160, 30] } }, { hip: [96, 147], t: -119, cab: 26, n: { a: [84, 90] }, ln: { a: [160, 30] }, lf: { p: [136, 175] } }] },
  puenteRana: { cargaEn: 'caderaF', poses: [{ hip: [98, 169], t: -90, n: { a: [90, 90] }, ln: { p: [124, 175], k: 0.72 } }, { hip: [96, 149], t: -116, cab: 24, n: { a: [84, 90] }, ln: { p: [124, 175], k: 0.72 } }] },
  patadaPolea: { elementos: [['linea', [146, 86], [146, 180]], ['cable', [178, 170], 'tobN']], poses: [parado({ t: 16, n: { p: [146, 84] }, ln: { p: [106, 170] }, lf: { p: [94, 176] } }), parado({ t: 26, n: { p: [146, 84] }, ln: { a: [-52, -52] }, lf: { p: [94, 176] } })] },
  patadaParada: { elementos: [['linea', [140, 94], [140, 180]]], poses: [parado({ t: 10, n: { p: [140, 92] }, ln: { p: [104, 172] }, lf: { p: [94, 176] } }), parado({ t: 22, n: { p: [140, 92] }, ln: { a: [-50, -54] }, lf: { p: [94, 176] } })] },
  patadaCuatro: { poses: [cuatro({ lf: { a: [0, -90] } }), cuatro({ ln: { a: [-96, -168] }, lf: { a: [0, -90] } })] },
  patadaPerro: { ciclo: true, elementos: [['cable', 'rodN', 'rodF', 'banda']], poses: [cuatro({ lf: { a: [0, -90] } }), cuatro({ ln: { a: [-96, -168] }, lf: { a: [0, -90] } }), cuatro({ lf: { a: [0, -90] } }), cuatro({ hip: [72, 136], ln: { a: [36, -84], k: 0.4, k2: 1 }, lf: { a: [0, -90] } })], ms: 3600 },
  perroOrinando: { elementos: [['cable', 'rodN', 'rodF', 'banda']], poses: [cuatro({ ln: { a: [0, -88] }, lf: { a: [0, -90] } }), cuatro({ hip: [72, 136], ln: { a: [36, -84], k: 0.4, k2: 1 }, lf: { a: [0, -90] } })] },
  abduccionMaquina: { frente: true, elementos: [['banco', 72, 134, 56], ['cable', 'rodN', 'rodF', 'banda']], poses: [{ c: [100, 126], br: [8, 24, 14, 34], pi: [10, 138, 10, 174] }, { c: [100, 126], br: [8, 24, 14, 34], pi: [38, 136, 40, 172] }] },
  abduccionSentada: { frente: true, elementos: [['banco', 72, 134, 56], ['pad', 'rodN', 5, 16, 2, 9], ['pad', 'rodF', 5, 16, 2, -9]], poses: [{ c: [100, 126], br: [8, 24, 14, 34], pi: [14, 138, 14, 174] }, { c: [100, 126], br: [8, 24, 14, 34], pi: [38, 136, 40, 172] }] },
  aduccionMaquina: { frente: true, elementos: [['banco', 72, 134, 56], ['pad', 'rodN', 5, 16, 2, -8], ['pad', 'rodF', 5, 16, 2, 8]], poses: [{ c: [100, 126], br: [8, 24, 14, 34], pi: [38, 136, 40, 172] }, { c: [100, 126], br: [8, 24, 14, 34], pi: [14, 138, 14, 174] }] },
  abduccionParada: { frente: true, poses: [frente({ br: [16, 18, 2, 32] }), { c: [97, 104], inc: -4, br: [16, 18, 2, 32], pi: [32, 134, 54, 160], piL: [9, 140, 10, 175] }] },
  pasoLateral: { frente: true, ciclo: true, ms: 2200, elementos: [['cable', 'rodN', 'rodF', 'banda']], poses: [{ c: [92, 116], br: EN_PECHO, pi: [8, 146, 6, 175], piL: [24, 146, 24, 175] }, { c: [100, 118], br: EN_PECHO, pi: [38, 146, 40, 175], piL: [24, 146, 24, 175] }, { c: [110, 116], br: EN_PECHO, pi: [28, 146, 30, 175], piL: [0, 146, -4, 175] }, { c: [100, 118], br: EN_PECHO, pi: [20, 142, 18, 172], piL: [10, 146, 10, 175] }] },
  almeja: { frente: true, elementos: [['cable', 'rodN', 'rodF', 'banda']], poses: [costado({ c: [98, 162], inc: -90, abajo: [[34, 172], [28, 158]], arriba: [[74, 128], [92, 144]], rodL: [132, 170], pieL: [158, 173], rod: [132, 158], pie: [158, 165] }), costado({ c: [98, 162], inc: -90, abajo: [[34, 172], [28, 158]], arriba: [[74, 128], [92, 144]], rodL: [132, 170], pieL: [158, 173], rod: [122, 126], pie: [156, 162] })] },
  elevacionLateral: { frente: true, elementos: [['caja', 82, 162, 42]], poses: [costado({ ...LADO_ARRIBA, c: [102, 148], inc: -78, abajo: [[56, 177], [40, 178]], arriba: [[84, 107], [102, 131]], pie: [172, 160], pieL: [172, 172] }), costado({ ...LADO_ARRIBA, c: [102, 148], inc: -78, abajo: [[56, 177], [40, 178]], arriba: [[84, 107], [102, 131]], pie: [160, 106], pieL: [172, 172] })] },

  // ── Pecho ──
  pressBanco: { elementos: [BANCO], poses: [enBanco(), enBanco({ n: { p: [66, 121] } })] },
  pressPiso: { poses: [supino({ n: { a: [180, 180] } }), supino({ n: { p: [68, 144] } })] },
  pressInclinado: { elementos: [['tabla', [58, 98], [90, 146]], ['tabla', [90, 148], [112, 148]]], poses: [{ hip: [100, 139], t: -48, n: { a: [170, 170] }, ln: { p: [136, 176] } }, { hip: [100, 139], t: -48, n: { c: [10, 16] }, ln: { p: [136, 176] } }] },
  pressInclinadoMaquina: { elementos: [['tabla', [58, 98], [90, 146]], ['tabla', [90, 148], [112, 148]], ['linea', [100, 148], [100, 180]], ['palanca', [30, 92], 'manoN']], poses: [{ hip: [100, 139], t: -48, n: { c: [10, 16] }, ln: { p: [136, 176] } }, { hip: [100, 139], t: -48, n: { a: [160, 160] }, ln: { p: [136, 176] } }] },
  // Palancas con discos, sin polea: giran atrás de la cabeza y se empujan hacia arriba.
  pressHammer: { puno: true, elementos: [['tabla', [41, 94], [92, 147]], ['tabla', [90, 148], [114, 148]], ['linea', [100, 148], [100, 180]], ['linea', [26, 74], [26, 180]], ['linea', [26, 180], [100, 180]], ['barraT', [26, 74], 'manoN', 24]], poses: [{ hip: [100, 139], t: -46, n: { p: [85, 93] }, ln: { p: [138, 176] } }, { hip: [100, 139], t: -46, n: { p: [86, 59] }, ln: { p: [138, 176] } }] },
  jalonParque: { puno: true, elementos: [ASIENTO, ['tabla', [71, 84], [71, 140]], ['linea', [50, 50], [50, 180]], ['palanca', [50, 50], 'manoN']], poses: [sentado({ n: { p: [107, 39] } }), sentado({ n: { p: [103, 75] } })] },
  prensaParque: { elementos: [['palanca', [34, 172], 'cadera'], ['pad', 'cadera', 34, 6, 10, 2], ['pad', 'cadera', 5, 48, -22, -14], ['tabla', [143, 168], [155, 134]], ['linea', [149, 151], [149, 180]]], poses: [{ hip: [96, 130], t: -6, n: { a: [24, 60] }, ln: { p: [136, 150], fa: -62 } }, { hip: [76, 118], t: -14, n: { a: [24, 60] }, ln: { p: [136, 150], fa: -62 } }] },
  twister: { frente: true, ms: 2600, elementos: [['tabla', [76, 180], [124, 180]], ['linea', [62, 98], [138, 98]]], poses: [frente({ br: [12, 20, 16, 40], pi: [2, 140, 0, 173], piL: [17, 140, 15, 173] }), frente({ br: [12, 20, 16, 40], pi: [17, 140, 15, 173], piL: [2, 140, 0, 173] })] },
  volantes: { frente: true, ciclo: true, ms: 3200, tramos: [[1, 'parejo'], [1, 'parejo'], [1, 'parejo'], [1, 'parejo']], elementos: [['volante', [66, 74], 17], ['volante', [134, 74], 17]], poses: [[17, -2], [33, 15], [17, 32], [1, 15]].map(([x, y]) => frente({ br: [Math.max(8, x * 0.5 + 6), 16, x, y] })) },
  abdominalTabla: { elementos: [['tabla', [44, 157], [114, 127]], ['linea', [52, 154], [52, 180]], ['linea', [112, 128], [112, 180]], ['linea', [112, 140], [140, 140]]], poses: [{ hip: [104, 118], t: -113, n: { c: [27, 6] }, ln: { p: [138, 136] } }, { hip: [104, 118], t: -34, arc: 5, n: { c: [27, 6] }, ln: { p: [138, 136] } }] },
  pressMaquina: { elementos: [ASIENTO, ['tabla', [70, 82], [74, 140]], ['palanca', [128, 24], 'manoN']], poses: [sentado({ n: { c: [8, 14] } }), sentado({ n: { a: [84, 88] } })] },
  fondosMaquina: { elementos: [['linea', [66, 101], [140, 101]], ['linea', [136, 101], [136, 180]], ['pad', 'rodN', 34, 6, 8, -6, true]], poses: [{ hip: [96, 94], t: 14, n: { p: [106, 98] }, ln: { a: [4, -86] } }, { hip: [90, 118], t: 28, n: { p: [106, 98] }, ln: { a: [6, -86] } }] },
  aperturas: { frente: true, sinPiso: true, elementos: [['bancoArriba', 82, 22, 36, 98]], poses: [frente({ br: [25, 5, 50, 1], pi: [22, 120, 27, 146] }), frente({ br: [12, 5, -9, 3], pi: [22, 120, 27, 146] })] },
  aperturasPiso: { frente: true, sinPiso: true, poses: [frente({ br: [25, 5, 50, 1], pi: [15, 128, 12, 146] }), frente({ br: [12, 5, -9, 3], pi: [15, 128, 12, 146] })] },
  aperturaUnBrazo: { frente: true, elementos: [['cable', [190, 60], 'manoN', 'banda']], poses: [frente({ br: [25, 2, 50, 0], brL: [18, 18, 4, 32] }), frente({ br: [6, 10, -18, 8], brL: [18, 18, 4, 32] })] },
  cruceAltoABajo: { frente: true, elementos: [['cable', [188, 14], 'manoN']], poses: [frente({ br: [24, -10, 46, -20], brL: [18, 18, 4, 32] }), frente({ br: [6, 22, -20, 40], brL: [18, 18, 4, 32] })] },
  crucePolea: { frente: true, elementos: [['cable', [190, 20], 'manoN'], ['cable', [10, 20], 'manoF']], poses: [frente({ br: [24, -6, 46, -10] }), frente({ br: [12, 18, -13, 26] })] },
  cruceBajoAAlto: { frente: true, elementos: [['cable', [188, 168], 'manoN', 'banda'], ['cable', [12, 168], 'manoF', 'banda']], poses: [frente({ br: [16, 22, 28, 44] }), frente({ br: [4, 4, -13, -12] })] },
  flexion: { poses: [plancha(), planchaBaja()] },
  flexionExplosiva: { ciclo: true, ms: 2100, tramos: [[0.35, 'empuja'], [0.22, 'sube'], [0.22, 'cae'], [0.4, 'frena'], [0.4, 'suave']], poses: [planchaBaja(), plancha(), plancha({ sy: 108, n: { a: [4, 12] } }), plancha(), planchaBaja()] },
  flexionDeclinada: { elementos: [['caja', 10, 140, 36]], poses: [tabla({ piso: 140, toe: 34, fa: 80, sy: 124, n: { p: [152, 177.5] } }), tabla({ piso: 140, toe: 34, fa: 80, sy: 156, cab: -8, n: { p: [152, 177.5] } })] },
  flexionInclinada: { elementos: [['caja', 138, 138, 50]], poses: [tabla({ sy: 93.5, n: { p: [155, 135.5] } }), tabla({ sy: 119, n: { p: [155, 135.5] } })] },
  flexionToque: { ciclo: true, ms: 5200, poses: [plancha(), planchaBaja(), plancha(), plancha({ n: { c: [8, 10] }, f: { p: [140, 177.5] } }), plancha(), plancha({ f: { c: [8, 10] } })] },
  trxPress: { elementos: [['cable', [52, 10], 'manoN']], poses: [{ hip: [91, 116], t: 38, n: { a: [40, 44] }, ln: { p: [45, 174], fa: 30 } }, { hip: [102, 126], t: 50, n: { p: [146, 128] }, ln: { p: [45, 174], fa: 40 } }] },
  trxFly: { frente: true, elementos: [['cable', [114, 6], 'manoN'], ['cable', [86, 6], 'manoF']], poses: [frente({ br: [8, 14, -8, 18] }), frente({ br: [24, 4, 48, 0] })] },
  trxArquero: { frente: true, elementos: [['cable', [114, 6], 'manoN'], ['cable', [86, 6], 'manoF']], poses: [frente({ br: [6, 16, -4, 22] }), frente({ br: [25, 2, 50, 0], brL: [16, 18, 2, 14] })] },
  bandaPress: { elementos: [['cable', [18, 66], 'manoN', 'banda']], poses: [{ ...parado(), lf: { p: [72, 172], fa: 40 }, n: { c: [8, 12] } }, { ...parado(), lf: { p: [72, 172], fa: 40 }, n: { a: [86, 88] } }] },
  bandaPressUna: { elementos: [['cable', [18, 66], 'manoN', 'banda']], poses: [{ ...parado(), lf: { p: [72, 172], fa: 40 }, n: { c: [8, 12] }, f: { c: [36, 8] } }, { ...parado(), lf: { p: [72, 172], fa: 40 }, n: { a: [86, 88] }, f: { c: [36, 8] } }] },
  bandaPressInclinado: { elementos: [['cable', [18, 150], 'manoN', 'banda']], poses: [{ ...parado(), lf: { p: [72, 172], fa: 40 }, n: { c: [8, 12] } }, { ...parado(), lf: { p: [72, 172], fa: 40 }, n: { a: [126, 128] } }] },
  fondos: { elementos: [['linea', [66, 101], [140, 101]], ['linea', [70, 101], [70, 180]], ['linea', [136, 101], [136, 180]]], poses: [{ hip: [98, 94], t: 10, n: { p: [106, 98] }, ln: { a: [4, -76] } }, { hip: [92, 122], t: 28, n: { p: [106, 98] }, ln: { a: [10, -70] } }] },
  fondosAnillas: { elementos: [['cable', [106, 4], 'manoN']], poses: [{ hip: [98, 94], t: 10, n: { p: [106, 98] }, ln: { a: [4, -76] } }, { hip: [92, 122], t: 28, n: { p: [106, 98] }, ln: { a: [10, -70] } }] },
  fondosBanco: { elementos: [['caja', 40, 132, 34]], poses: [{ hip: [82, 126], t: -8, n: { p: [70, 130] }, ln: { p: [138, 175], fa: -30 } }, { hip: [84, 154], t: -8, n: { p: [70, 130] }, ln: { p: [138, 175], fa: -30 } }] },
  paseDePecho: { rapido: true, ms: 1500, elementos: [['pared', 184], ['pelota', 'manoN', [174, 70]]], poses: [parado({ n: { c: [10, 16] }, lf: { p: [74, 172], fa: 40 } }), parado({ t: 6, n: { a: [86, 88] }, lf: { p: [74, 172], fa: 40 } })] },

  // ── Espalda ──
  dominada: { elementos: [['barraFija', [104, 14]]], poses: [{ hip: [98, 112], t: 0, n: { p: [104, 14] }, ln: { a: [6, -58] } }, { hip: [90, 84], t: -8, n: { p: [104, 14] }, ln: { a: [10, -56] } }] },
  dominadaAncha: { frente: true, espalda: true, elementos: [['linea', [36, 10], [164, 10]]], poses: [{ c: [100, 107], enc: 3, br: [12, -26, 24, -50], pi: [8, 143, 6, 170] }, { c: [100, 74], br: [18, 16, 24, -20], pi: [8, 110, 6, 138] }] },
  dominadaMaquina: { elementos: [['barraFija', [104, 14]], ['pad', 'rodN', 34, 6, 8, -6, true]], poses: [{ hip: [98, 112], t: 0, n: { p: [104, 14] }, ln: { a: [2, -88] } }, { hip: [90, 84], t: -6, n: { p: [104, 14] }, ln: { a: [6, -88] } }] },
  muscleUpNegativo: { ms: 4200, elementos: [['barraFija', [104, 40]]], poses: [{ hip: [96, 38], t: 14, n: { p: [104, 40] }, ln: { a: [6, -20] } }, { hip: [84, 70], t: 8, n: { p: [104, 40] }, ln: { a: [10, -40] } }, { hip: [100, 134], t: 0, n: { p: [104, 40] }, ln: { a: [56, -86] } }] },
  jalon: { elementos: [ASIENTO, ['cable', [100, 4], 'manoN']], poses: [sentado({ n: { a: [168, 172] } }), sentado({ t: -12, n: { p: [92, 88] } })] },
  remoPolea: { elementos: [ASIENTO, ['cable', [186, 118], 'manoN'], ['tabla', [148, 144], [148, 178]]], poses: [sentado({ t: 10, ln: { p: [142, 160], fa: -70 }, n: { a: [72, 76] } }), sentado({ t: -4, ln: { p: [142, 160], fa: -70 }, n: { a: [-34, 72] } })] },
  remoPoleaAlto: { frente: true, espalda: true, elementos: [['cable', [100, 70], 'manoN'], ['cable', [100, 70], 'manoF']], poses: [frente({ br: [6, 3, -5, -1] }), frente({ br: [27, 3, 17, 5] })] },
  remoApoyo: { puno: true, elementos: [['tabla', [90, 117], [124, 96]], ['linea', [106, 108], [106, 180]], ['tabla', [22, 172], [56, 180]], ['barraT', [30, 177], 'manoN', 48]], poses: [{ hip: [78, 110], t: 58, cab: -6, n: { p: [120, 138] }, ln: { p: [41, 170], fa: 12 } }, { hip: [78, 110], t: 58, cab: -6, n: { p: [111, 121] }, ln: { p: [41, 170], fa: 12 } }] },
  remoInclinado: { poses: [bisagra({ hip: [72, 116], t: 62 }), bisagra({ hip: [72, 116], t: 62, n: { a: [-58, 24] } })] },
  remoUnBrazo: { poses: [bisagra({ hip: [74, 116], t: 66, lf: { p: [62, 174], fa: 30 }, f: { p: [130, 140] } }), bisagra({ hip: [74, 116], t: 66, lf: { p: [62, 174], fa: 30 }, n: { a: [-62, 24] }, f: { p: [130, 140] } })] },
  remoBancoInclinado: { elementos: [['tabla', [70, 150], [128, 92]], ['linea', [100, 122], [100, 180]]], poses: [{ hip: [72, 134], t: 48, n: { a: [0, 0] }, ln: { p: [46, 173], fa: 40 } }, { hip: [72, 134], t: 48, n: { a: [-58, 20] }, ln: { p: [46, 173], fa: 40 } }] },
  pullover: { elementos: [BANCO], poses: [enBanco({ n: { a: [186, 184] } }), enBanco({ n: { a: [258, 266] } })] },
  pulloverPiso: { poses: [supino({ n: { a: [186, 184] } }), supino({ n: { a: [258, 264] } })] },
  trxRemo: { elementos: [['cable', TRX_ALTO, 'manoN']], poses: [{ hip: [68, 122], t: -44, n: { a: [122, 124] }, ln: { p: [120, 174], fa: -40 } }, { hip: [80, 112], t: -32, n: { a: [6, 116] }, ln: { p: [120, 174], fa: -30 } }] },
  trxRemoAlto: { frente: true, espalda: true, elementos: [['cable', [100, 6], 'manoN'], ['cable', [100, 6], 'manoF']], poses: [frente({ br: [6, 3, -5, -1] }), frente({ br: [27, 3, 17, 5] })] },
  trxPotencia: { elementos: [['cable', TRX_ALTO, 'manoN']], poses: [{ hip: [70, 130], t: -22, ln: { p: [112, 176] }, n: { p: [116, 66] }, f: { a: [40, 60] } }, { hip: [84, 108], t: -8, ln: { p: [108, 176] }, n: { a: [-30, 84] }, f: { a: [168, 172] } }] },
  remoAustraliano: { elementos: [['barraFija', [84, 98]]], poses: [{ hip: [120, 158], t: -75, n: { p: [84, 98] }, ln: { p: [188, 174], fa: -70 } }, { hip: [126, 138], t: -60, n: { p: [84, 98] }, ln: { p: [188, 174], fa: -62 } }] },
  renegado: { ciclo: true, ms: 4200, poses: [1, 2, 3, 4].map(i => tabla({ sy: 108.4, n: i === 2 ? { a: [-60, 14] } : { p: [129, 161.4] }, f: i === 4 ? { a: [-60, 14] } : { p: [138, 161.4] } })) },
  abrirBanda: { frente: true, espalda: true, elementos: [['cable', 'manoN', 'manoF', 'banda']], poses: [frente({ br: [6, 10, -6, 8] }), frente({ br: [24, 4, 48, 4] })] },

  // ── Hombros ──
  vuelos: { frente: true, poses: [frente(), frente({ br: [25, 2, 49, 4] })] },
  vuelosEquilibrio: { frente: true, poses: [{ c: [98, 104], br: COLGADOS, pi: [14, 132, 6, 146], piL: [7, 140, 7, 175] }, { c: [98, 104], br: [25, 2, 49, 4], pi: [14, 132, 6, 146], piL: [7, 140, 7, 175] }] },
  vueloInclinado: { frente: true, elementos: [['poste', 'manoF', 16]], poses: [frente({ inc: 20, br: [2, 27, 2, 52], brL: [14, -20, 10, -44] }), frente({ inc: 20, br: [25, 6, 49, 8], brL: [14, -20, 10, -44] })] },
  pajaros: { ciclo: true, ms: 3200, tramos: [[1, 'empuja'], [1, 'sube'], [1.2, 'cae'], [1.2, 'frena']], poses: [pajaro(0), pajaro(48), pajaro(92), pajaro(48)] },
  cruceInverso: { frente: true, espalda: true, elementos: [['cable', [10, 48], 'manoN'], ['cable', [190, 48], 'manoF']], poses: [frente({ br: [4, 8, -30, 0] }), frente({ br: [25, 0, 49, -2] })] },
  elevacionFrontal: { poses: [parado({ n: { a: [6, 8] } }), parado({ n: { a: [88, 90] } })] },
  encogimiento: { frente: true, poses: [frente(), frente({ enc: 9 })] },
  pressParado: { poses: [parado({ n: RACK }), parado({ n: { a: [177, 178] } })] },
  pressSentado: { elementos: [ASIENTO, ['tabla', [74, 84], [74, 140]]], poses: [sentado({ n: RACK }), sentado({ n: { a: [177, 178] } })] },
  arnold: { frente: true, poses: [frente({ br: [-2, 22, -6, 0] }), frente({ br: [24, 4, 22, -22] }), frente({ br: [6, -26, 2, -52] })] },
  facePull: { frente: true, espalda: true, elementos: [['cable', [100, 62], 'manoN'], ['cable', [100, 62], 'manoF']], poses: [frente({ br: [6, 3, -5, -1] }), frente({ br: [27, -2, 15, -20] })] },
  facePullTrx: { frente: true, espalda: true, elementos: [['cable', [100, 6], 'manoN'], ['cable', [100, 6], 'manoF']], poses: [frente({ br: [6, 3, -5, -1] }), frente({ br: [27, -2, 15, -20] })] },
  rotacionExterna: { frente: true, espalda: true, poses: [frente({ br: [3, 26, -14, 28] }), frente({ br: [3, 26, 28, 24] })] },
  circulosHombro: { frente: true, ciclo: true, ms: 4200, poses: [frente(), frente({ br: [25, 0, 49, 0] }), frente({ br: [6, -26, 6, -52] }), frente({ br: [25, 0, 49, 0] })] },
  cleanPress: { ms: 3800, poses: [{ hip: [70, 122], t: 60, cab: -20, ...pie(94), n: { a: [0, 0] }, f: { a: [-20, -10] } }, parado({ n: RACK, f: { a: [2, 6] } }), parado({ n: { a: [177, 178] }, f: { a: [2, 6] } })] },
  arranque: { ms: 3200, poses: [{ hip: [70, 128], t: 58, cab: -20, ...pie(94), n: { a: [0, 0] }, f: { a: [-20, -10] } }, parado({ hip: [98, 100], n: { a: [-70, 50] }, f: { a: [-10, 10] } }), parado({ n: { a: [177, 178] }, f: { a: [2, 6] } })] },
  lanzamientoAlto: { rapido: true, ms: 1600, elementos: [['pared', 184], ['pelota', 'manoN', [174, 40]]], poses: [parado({ t: -8, n: { a: [190, 240] }, lf: { p: [70, 172], fa: 40 } }), parado({ t: 12, n: { a: [110, 104] }, lf: { p: [70, 172], fa: 40 } })] },

  // ── Brazos ──
  curl: { poses: [parado(), parado({ n: { a: [8, 146] } })] },
  curlEquilibrio: { poses: [parado({ lf: { a: [84, 4] } }), parado({ lf: { a: [84, 4] }, n: { a: [8, 146] } })] },
  curlBanco: { elementos: [ASIENTO, ['tabla', [106, 128], [122, 104]]], poses: [sentado({ t: 14, n: { a: [48, 52] } }), sentado({ t: 14, n: { a: [48, 172] } })] },
  curlConcentrado: { elementos: [ASIENTO], poses: [sentado({ t: 40, n: { a: [18, 8] }, f: { p: [118, 132] } }), sentado({ t: 40, n: { a: [18, 140] }, f: { p: [118, 132] } })] },
  curlPoleaBaja: { elementos: [['cable', [140, 174], 'manoN']], poses: [parado({ n: { a: [6, 14] } }), parado({ n: { a: [8, 142] } })] },
  curlPoleaAlta: { elementos: [['cable', [186, 40], 'manoN']], poses: [parado({ n: { a: [92, 94] } }), parado({ n: { a: [92, 214] } })] },
  curlBayesiano: { elementos: [['cable', [14, 168], 'manoN']], poses: [{ ...parado({ t: 6 }), lf: { p: [72, 172], fa: 40 }, n: { a: [-32, -28] }, f: { a: [4, 8] } }, { ...parado({ t: 6 }), lf: { p: [72, 172], fa: 40 }, n: { a: [-20, 124] }, f: { a: [4, 8] } }] },
  curlBanda: { elementos: [['cable', [114, 179], 'manoN', 'banda']], poses: [parado(), parado({ n: { a: [8, 142] } })] },
  curlTrx: { elementos: [['cable', TRX_ALTO, 'manoN']], poses: [{ hip: [70, 120], t: -42, n: { a: [112, 116] }, ln: { p: [120, 174], fa: -38 } }, { hip: [84, 110], t: -28, n: { a: [104, 226] }, ln: { p: [120, 174], fa: -26 } }] },
  triceps: { elementos: [['cable', [126, 8], 'manoN']], poses: [parado({ t: 8, n: { a: [6, 118] } }), parado({ t: 8, n: { a: [4, 8] } })] },
  tricepsBanda: { elementos: [['cable', [126, 8], 'manoN', 'banda']], poses: [parado({ t: 8, n: { a: [6, 118] } }), parado({ t: 8, n: { a: [4, 8] } })] },
  tricepsUnBrazo: { frente: true, elementos: [['cable', [150, 0], 'manoN']], poses: [frente({ br: [5, 26, 8, 0], brL: [16, 18, 2, 32] }), frente({ br: [5, 26, 12, 51], brL: [16, 18, 2, 32] })] },
  tricepsSobreCabeza: { poses: [parado({ n: { a: [160, 286] } }), parado({ n: { a: [166, 174] } })] },
  frenchPress: { elementos: [BANCO], poses: [enBanco({ n: { a: [186, 284] } }), enBanco({ n: { a: [186, 184] } })] },
  patadaTriceps: { poses: [bisagra({ hip: [74, 116], t: 64, n: { a: [-66, 10] }, f: { p: [128, 144] } }), bisagra({ hip: [74, 116], t: 64, n: { a: [-66, -68] }, f: { p: [128, 144] } })] },
  tricepsTrx: { elementos: [['cable', [52, 10], 'manoN']], poses: [{ hip: [102, 126], t: 50, n: { a: [118, 236] }, ln: { p: [45, 174], fa: 40 } }, { hip: [91, 116], t: 38, n: { a: [92, 94] }, ln: { p: [45, 174], fa: 30 } }] },

  // ── Core ──
  plancha: { poses: [plancha(), plancha({ arc: -1.2 })] },
  planchaCodos: { poses: [enCodos(), enCodos({ arc: -1.2 })] },
  planchaOscila: { desliza: true, poses: [enCodos({ fa: 48 }), enCodos({ fa: 96 })] },
  planchaPie: { ciclo: true, ms: 5200, poses: [plancha({ f: { p: [140, 177.5] } }), plancha({ n: { a: [106, 102] }, f: { p: [140, 177.5] }, lf: { a: [-88, -88], fa: 88 } }), plancha({ f: { p: [140, 177.5] } }), plancha({ f: { a: [106, 102] }, ln: { a: [-88, -88], fa: 88 }, lf: plancha().ln })] },
  planchaHombro: { ciclo: true, ms: 3800, poses: [plancha(), plancha({ n: { c: [6, 10] }, f: { p: [140, 177.5] } }), plancha(), plancha({ f: { c: [6, 10] } })] },
  planchaCommando: { ciclo: true, ms: 5600, poses: [enCodos(), enCodos({ n: { p: [146, 177.5] }, f: { a: [0, 90] } }), plancha({ sy: 134, n: { p: [146, 177.5] }, f: { p: [146, 177.5] } }), plancha({ n: { p: [146, 177.5] }, f: { p: [146, 177.5] } }), plancha({ sy: 134, n: { p: [146, 177.5] }, f: { p: [146, 177.5] } }), enCodos({ f: { p: [146, 177.5] } })] },
  planchaArrastre: { desliza: true, poses: [plancha({ n: { p: [124, 173.8] }, f: { p: [142, 177.5] } }), plancha({ n: { p: [156, 173.8] }, f: { p: [142, 177.5] } })] },
  planchaParalelas: { puno: true, elementos: [['linea', [114, 165], [152, 165]], ['linea', [120, 165], [120, 180]], ['linea', [146, 165], [146, 180]]], poses: [tabla({ sy: 110, n: { p: [133, 162.5] } }), tabla({ sy: 110, arc: -1.2, n: { p: [133, 162.5] } })] },
  planchaLateral: { frente: true, poses: [costado(LADO_ABAJO), costado(LADO_ARRIBA)] },
  planchaEstrella: { frente: true, poses: [costado({ ...LADO_ARRIBA, arriba: [[88, 111], [108, 128]] }), costado({ ...LADO_ARRIBA, arriba: [[64, 94], [64, 67]], pie: [160, 118] })] },
  planchaAlcance: { frente: true, poses: [costado({ ...LADO_ARRIBA, arriba: [[64, 94], [64, 67]] }), costado({ ...LADO_ARRIBA, c: [100, 147], inc: -74, arriba: [[76, 143], [84, 169]] })] },
  bichoMuerto: { ms: 4000, poses: [supino({ n: { a: [180, 180] }, ln: { a: [176, 90] } }), supino({ n: { a: [254, 260] }, ln: { a: [97, 98] } })] },
  dragon: { puno: true, elementos: [BANCO], poses: [{ hip: [84, 100], t: -140, cab: 50, n: { p: [47, 144] }, ln: { a: [142, 142] } }, { hip: [106, 126], t: -100, cab: 10, n: { p: [47, 144] }, ln: { a: [102, 102] } }] },
  hollow: { poses: [supino({ hip: [100, 171], t: -76, arc: 3, cab: 14, n: { a: [256, 252] }, ln: { a: [104, 104] } }), supino({ hip: [100, 171], t: -70, arc: 3, cab: 16, n: { a: [250, 246] }, ln: { a: [110, 110] } })] },
  hollowPress: { poses: [supino({ hip: [100, 171], t: -76, arc: 3, cab: 14, n: { p: [66, 140] }, ln: { a: [104, 104] } }), supino({ hip: [100, 171], t: -76, arc: 3, cab: 14, n: { p: [62, 106] }, ln: { a: [104, 104] } })] },
  bajarPiernas: { poses: [supino({ t: -66, arc: 3, cab: 20, n: { a: [126, 126] }, ln: { a: [172, 172] } }), supino({ n: { a: [90, 90] }, ln: { a: [100, 100] } })] },
  tocarPies: { poses: [supino({ n: { a: [180, 180] }, ln: { a: [176, 176] } }), supino({ t: -52, arc: 6, cab: 14, n: { a: [146, 146] }, ln: { a: [172, 172] } })] },
  crunchOblicuo: { poses: [supino({ n: { c: [-10, 4] }, ln: { p: [136, 175] }, lf: { a: [104, 104] } }), supino({ t: -56, arc: 6, n: { c: [-10, 4] }, ln: { p: [136, 175] }, lf: { a: [160, 60] } })] },
  abdominales: { poses: [supino({ n: { a: [256, 262] }, ln: { a: [96, 96] } }), supino({ t: -40, arc: 5, n: { a: [100, 100] }, ln: { a: [150, 60] } })] },
  crunchPolea: { elementos: [['cable', [140, 8], 'manoN']], poses: [{ hip: [78, 135], t: 20, n: { c: [-10, 12] }, ln: { a: [10, -84] } }, { hip: [76, 135], t: 74, arc: 10, cab: 24, n: { c: [-10, 12] }, ln: { a: [10, -84] } }] },
  lSit: { elementos: [['linea', [74, 151], [106, 151]], ['linea', [78, 151], [78, 180]], ['linea', [102, 151], [102, 180]]], poses: [{ hip: [88, 143], t: 3, n: { p: [92, 148] }, ln: { a: [80, 80] } }, { hip: [88, 141], t: 3, n: { p: [92, 148] }, ln: { a: [94, 94] } }] },
  superman: { poses: [{ hip: [92, 170], t: 90, n: { a: [90, 92] }, ln: { a: [-90, -90] } }, { hip: [92, 170], t: 72, arc: -4, cab: -10, n: { a: [106, 108] }, ln: { a: [-104, -108] } }] },
  perroPajaro: { poses: [cuatro({ n: { p: [120, 177] }, f: { p: [120, 177] }, lf: { a: [0, -90] } }), cuatro({ n: { p: [120, 177] }, f: { a: [104, 100] }, ln: { a: [-94, -92] }, lf: { a: [0, -90] } })] },
  gatoVaca: { ms: 3600, poses: [cuatro({ arc: 9, cab: 44 }), cuatro({ arc: -8, cab: -40 })] },
  rueda: { desliza: true, carga: 'rueda', poses: [{ hip: [66, 134], t: 66, cab: 10, n: { p: [112, 170] }, ln: { a: [8, -86] } }, { hip: [98, 148], t: 84, cab: 0, n: { p: [180, 170] }, ln: { a: [-46, -88] } }] },
  ruedaDePie: { desliza: true, carga: 'rueda', poses: [{ hip: [66, 104], t: 124, cab: 10, n: { p: [104, 170] }, ln: { p: [40, 175] } }, { hip: [92, 146], t: 82, cab: 0, n: { p: [180, 170] }, ln: { p: [24, 173], fa: 60 } }] },
  pallof: { frente: true, elementos: [['cable', [4, 78], 'manoF', 'banda']], poses: [frente({ br: [7, 24, -13, 20], pi: [13, 140, 15, 175] }), frente({ br: [-4, 6, -15, 12], pi: [13, 140, 15, 175] })] },
  giroRuso: { frente: true, ms: 2200, poses: [{ c: [100, 150], br: [-4, 22, 12, 34], brL: [16, 20, -30, 34], pi: [16, 142, 10, 170] }, { c: [100, 150], br: [16, 20, -30, 34], brL: [-4, 22, 12, 34], pi: [16, 142, 10, 170] }] },
  giroParado: { frente: true, ms: 2400, poses: [frente({ br: [18, 12, 34, 18], brL: [-8, 16, -46, 18], pi: [16, 140, 18, 175] }), frente({ br: [-8, 16, -46, 18], brL: [18, 12, 34, 18], pi: [16, 140, 18, 175] })] },
  volante: { frente: true, carga: 'volante', ms: 2600, poses: [frente({ br: [12, 12, -4, 0], brL: [14, 20, -4, 24] }), frente({ br: [14, 20, -4, 24], brL: [12, 12, -4, 0] })] },
  rotacionToracica: { poses: [cuatro({ n: { c: [-14, 4] }, f: { p: [120, 177] }, t: 82, cab: 20 }), cuatro({ n: { a: [196, 200] }, f: { p: [120, 177] }, t: 72, cab: -20 })] },
  lenador: { frente: true, elementos: [['cable', [186, 18], 'manoN', 'banda']], poses: [frente({ inc: 4, br: [18, -16, 30, -36], brL: [-14, -10, -50, -30], pi: [18, 140, 20, 175] }), frente({ c: [96, 114], inc: -10, br: [-12, 20, -48, 44], brL: [10, 24, 16, 48], pi: [20, 144, 20, 175] })] },
  caminata: { ciclo: true, cinta: true, rapido: true, ms: 1700, poses: [{ hip: [97, 105], t: 3, n: { a: [-10, -6] }, f: { a: [22, 26] }, ln: { p: [116, 175] }, lf: { p: [78, 172], fa: 40 } }, { hip: [97, 105], t: 3, n: { a: [-10, -6] }, f: { a: [22, 26] }, ln: { p: [78, 172], fa: 40 }, lf: { p: [116, 175] } }] },
  caminataUna: { ciclo: true, cinta: true, rapido: true, ms: 1700, poses: [{ hip: [97, 105], t: 3, n: { a: [2, 4] }, f: { c: [40, 6] }, ln: { p: [116, 175] }, lf: { p: [78, 172], fa: 40 } }, { hip: [97, 105], t: 3, n: { a: [2, 4] }, f: { c: [40, 6] }, ln: { p: [78, 172], fa: 40 }, lf: { p: [116, 175] } }] },
  caminataArriba: { ciclo: true, cinta: true, rapido: true, ms: 1700, poses: [{ hip: [97, 105], t: 3, n: { a: [178, 180] }, f: { a: [4, 10] }, ln: { p: [116, 175] }, lf: { p: [78, 172], fa: 40 } }, { hip: [97, 105], t: 3, n: { a: [178, 180] }, f: { a: [4, 10] }, ln: { p: [78, 172], fa: 40 }, lf: { p: [116, 175] } }] },
  turco: { ms: 6800, poses: [supino({ n: { a: [180, 180] }, f: { p: [109, 169] }, ln: { p: [136, 175] }, lf: { p: [177, 174] } }), { hip: [100, 168], t: -34, n: { a: [180, 180] }, f: { p: [58, 176] }, ln: { p: [136, 175] }, lf: { p: [173, 174] } }, { hip: [100, 146], t: -40, n: { a: [180, 180] }, f: { p: [58, 176] }, ln: { p: [128, 176] }, lf: { p: [100, 168], fa: 40 } }, { hip: [96, 136], t: 0, n: { a: [180, 180] }, f: { a: [-10, 10] }, ln: { p: [124, 176] }, lf: { p: enPunta(62, 60), fa: 60 } }, mover(parado({ n: { a: [178, 178] }, f: { a: [4, 8] } }), 14)] },
  complejo: { ms: 5200, poses: [bisagra({ hip: [72, 129], t: 60 }), bisagra({ hip: [72, 116], t: 62, n: { a: [-58, 24] } }), parado({ n: RACK }), parado({ n: { a: [177, 178] } })] },
  slam: { rapido: true, ms: 1700, elementos: [['pelota', 'manoN', [112, 170]]], poses: [parado({ hip: [98, 100], n: { a: [174, 170] } }), { hip: [74, 126], t: 58, cab: -10, ...pie(94), n: { a: [20, 14] } }] },
  lanzamientoGiro: { frente: true, rapido: true, ms: 1700, elementos: [['pared', 188], ['pelota', 'manoN', [178, 80]]], poses: [frente({ inc: -6, br: [-10, 20, -46, 34], brL: [12, 22, 20, 40], pi: [18, 142, 22, 175] }), frente({ inc: 4, br: [22, 8, 44, 12], brL: [-14, 12, -46, 12], pi: [18, 142, 22, 175] })] },
  yoga: { desliza: true, ms: 6000, poses: [{ hip: [84, 108], t: 128, cab: 0, n: { a: [54, 54] }, ln: { p: [48, 175] } }, plancha(), { hip: [96, 168], t: 52, arc: -8, cab: -20, n: { p: [138, 177] }, ln: { a: [-92, -92] } }] },
  cadera9090: { frente: true, ms: 3600, poses: [{ c: [100, 152], br: [15, 21, 26, 26], pi: [31, 168, 2, 173], piL: [31, 166, 48, 164] }, { c: [100, 152], br: [15, 21, 26, 26], pi: [13, 142, 14, 173] }, { c: [100, 152], br: [15, 21, 26, 26], pi: [31, 166, 48, 164], piL: [31, 168, 2, 173] }] },
  circulosCadera: { frente: true, ciclo: true, ms: 3600, poses: [frente({ br: [18, 18, 2, 34] }), { c: [100, 104], br: [18, 18, 2, 34], pi: [6, 118, 6, 146], piL: PIERNAS }, { c: [100, 104], br: [18, 18, 2, 34], pi: [40, 114, 38, 146], piL: PIERNAS }] },

  // ── HIIT ──
  correr: { ciclo: true, ms: 800, tramos: [[0.5, 'cae'], [0.5, 'sube'], [0.5, 'cae'], [0.5, 'sube']], poses: [{ hip: [98, 101], t: 12, ln: { a: [82, -6] }, lf: { a: [-26, -46] }, n: { a: [-52, 40] }, f: { a: [42, 130] } }, { hip: [98, 109], t: 12, ln: { p: [104, 176] }, lf: { a: [20, -84] }, n: { a: [-6, 84] }, f: { a: [-4, 88] } }, { hip: [98, 101], t: 12, ln: { a: [-26, -46] }, lf: { a: [82, -6] }, n: { a: [42, 130] }, f: { a: [-52, 40] } }, { hip: [98, 109], t: 12, ln: { a: [20, -84] }, lf: { p: [104, 176] }, n: { a: [-4, 88] }, f: { a: [-6, 84] } }] },
  escalera: { rapido: true, ms: 900, elementos: [['caja', 84, 166, 100], ['caja', 114, 150, 70], ['caja', 144, 134, 40]], poses: [{ hip: [104, 90], t: 16, ln: { p: [126, 146] }, lf: { p: [94, 162] }, n: { a: [-46, 40] }, f: { a: [40, 130] } }, { hip: [104, 90], t: 16, ln: { p: [94, 162] }, lf: { p: [126, 146] }, n: { a: [40, 130] }, f: { a: [-46, 40] } }] },
  rodillasAltas: { ciclo: true, rapido: true, ms: 860, poses: [{ hip: [97, 102], t: 0, ln: { a: [96, 4] }, lf: { p: [94, 173] }, n: { a: [-40, 50] }, f: { a: [36, 130] } }, { hip: [97, 104], t: 1, ln: { p: [97, 176] }, lf: { p: [93, 176] }, n: { a: [-4, 90] }, f: { a: [-4, 90] } }, { hip: [97, 102], t: 0, ln: { p: [94, 173] }, lf: { a: [96, 4] }, n: { a: [36, 130] }, f: { a: [-40, 50] } }, { hip: [97, 104], t: 1, ln: { p: [97, 176] }, lf: { p: [93, 176] }, n: { a: [-4, 90] }, f: { a: [-4, 90] } }] },
  talones: { ciclo: true, rapido: true, ms: 860, poses: [{ hip: [97, 102], t: 4, ln: { a: [2, -142] }, lf: { p: [96, 173] }, n: { a: [-36, 50] }, f: { a: [30, 120] } }, { hip: [97, 104], t: 1, ln: { p: [97, 176] }, lf: { p: [93, 176] }, n: { a: [-4, 90] }, f: { a: [-4, 90] } }, { hip: [97, 102], t: 4, ln: { p: [96, 173] }, lf: { a: [2, -142] }, n: { a: [30, 120] }, f: { a: [-36, 50] } }, { hip: [97, 104], t: 1, ln: { p: [97, 176] }, lf: { p: [93, 176] }, n: { a: [-4, 90] }, f: { a: [-4, 90] } }] },
  burpee: { ciclo: true, ms: 5000, tramos: [[0.6, 'suave'], [0.18, 'empuja'], [0.2, 'frena'], [0.35, 'suave'], [0.35, 'suave'], [0.18, 'empuja'], [0.2, 'frena'], [0.35, 'suave'], [0.3, 'empuja'], [0.3, 'sube'], [0.3, 'cae'], [0.4, 'frena']], poses: [parado(), manosAlPiso(), SALTO_ATRAS, tabla(BURPEE_ATRAS), tabla({ ...BURPEE_ATRAS, sy: 158 }), tabla(BURPEE_ATRAS), SALTO_ATRAS, manosAlPiso(), agachado({ n: { a: [10, 10] } }), enPuntas({ n: { a: [130, 140] } }), enAire(24), enPuntas(CAIDA)] },
  burpeeSinSalto: { ciclo: true, ms: 5600, poses: [parado(), manosAlPiso(), { ...manosAlPiso(), hip: [75, 133], t: 74, ln: tabla(BURPEE_ATRAS).ln, lf: { p: [92, 176] } }, tabla(BURPEE_ATRAS), { ...manosAlPiso(), hip: [75, 133], t: 74, ln: { p: [92, 176] }, lf: tabla(BURPEE_ATRAS).ln }, manosAlPiso()] },
  saltoCajon: { ciclo: true, ms: 4200, elementos: [['caja', 122, 142, 56]], tramos: [[0.3, 'empuja'], [0.32, 'sube'], [0.2, 'cae'], [0.4, 'suave'], [0.6, 'suave'], [0.5, 'suave'], [0.5, 'suave']], poses: [mover(agachado(), -20), mover(enPuntas({ hip: [106, 98], t: 12 }), -20), { hip: [112, 72], t: 18, ln: { a: [92, -12] }, n: { a: [120, 126] } }, { hip: [131, 103], t: 30, ln: { p: [148, 138] }, n: { a: [70, 80] } }, { hip: [147, 66], t: 2, ln: { p: [148, 138] }, n: { a: [4, 8] } }, { hip: [108, 108], t: 14, ln: { p: [148, 138] }, lf: { p: [80, 176] }, n: { a: [10, 20] } }, mover(parado(), -20)] },
  soga: { frente: true, ciclo: true, ms: 760, elementos: [['soga']], tramos: [[0.5, 'sube'], [0.5, 'cae']], poses: [frente({ c: [100, 106], br: [8, 24, 28, 38], pi: [11, 141, 9, 175] }), frente({ c: [100, 95], br: [8, 24, 28, 36], pi: [9, 131, 9, 165] })] },
  saltoLateral: { frente: true, ciclo: true, ms: 2300, elementos: [['linea', [100, 164], [100, 181]]], tramos: [[0.22, 'empuja'], [0.27, 'sube'], [0.27, 'cae'], [0.28, 'frena'], [0.22, 'empuja'], [0.27, 'sube'], [0.27, 'cae'], [0.28, 'frena']], poses: [LATERAL, LATERAL_ALTO, LATERAL_AIRE, espejo(LATERAL_ALTO), espejo(LATERAL), espejo(LATERAL_ALTO), LATERAL_AIRE, LATERAL_ALTO] },
  pasoCajonLateral: { frente: true, ciclo: true, ms: 2400, elementos: [['caja', 72, 154, 56]], poses: [{ c: [58, 108], br: EN_PECHO, pi: [-26, 126, -12, 150], piL: [44, 142, 44, 175] }, { c: [100, 84], br: EN_PECHO, pi: [12, 118, 12, 150] }, { c: [142, 108], br: EN_PECHO, pi: [44, 142, 44, 175], piL: [-26, 126, -12, 150] }, { c: [100, 84], br: EN_PECHO, pi: [12, 118, 12, 150] }] },
  patinador: { frente: true, ciclo: true, ms: 2400, tramos: [[0.24, 'empuja'], [0.24, 'sube'], [0.24, 'cae'], [0.34, 'frena'], [0.24, 'empuja'], [0.24, 'sube'], [0.24, 'cae'], [0.34, 'frena']], poses: [PATIN, PATIN_ALTO, PATIN_AIRE, espejo(PATIN_ALTO), espejo(PATIN), espejo(PATIN_ALTO), PATIN_AIRE, PATIN_ALTO] },
  sentadillaSalto: { ciclo: true, ms: 2200, tramos: [...SALTO, [0.45, 'suave']], poses: [agachado(), enPuntas(), enAire(27), enPuntas(CAIDA), agachado()] },
  saltoRodillas: { ciclo: true, ms: 2200, tramos: [...SALTO, [0.35, 'suave']], poses: [agachado(), enPuntas({ n: { a: [70, 80] } }), { hip: [100, 66], t: 10, ln: { a: [114, -14] }, lf: { a: [110, -18] }, n: { a: [62, 84] } }, enPuntas(CAIDA), agachado()] },
  estocadaSalto: { ciclo: true, ms: 2600, tramos: [[0.24, 'empuja'], [0.26, 'sube'], [0.26, 'cae'], [0.34, 'frena'], [0.24, 'empuja'], [0.26, 'sube'], [0.26, 'cae'], [0.34, 'frena']], poses: [caeTijera(1), altaTijera(1), AIRE_TIJERA, altaTijera(-1), caeTijera(-1), altaTijera(-1), AIRE_TIJERA, altaTijera(1)] },
  estocadasYSalto: { ciclo: true, ms: 7000, tramos: [[0.6, 'suave'], [0.6, 'suave'], [0.6, 'suave'], [0.6, 'suave'], [0.5, 'suave'], ...SALTO], poses: [mover(parado(), -33), estocada(), mover(parado(), -33), { ...estocada(), ln: { p: enPunta(62, 60), fa: 60 }, lf: { p: [124, 176] } }, mover(parado(), -33), mover(agachado(), -33), mover(enPuntas(), -33), mover(enAire(27), -33), mover(enPuntas(CAIDA), -33)] },
  jacks: { frente: true, ciclo: true, ms: 1250, tramos: [[0.25, 'sube'], [0.25, 'cae'], [0.25, 'sube'], [0.25, 'cae']], poses: [frente({ c: [100, 105] }), { c: [100, 93], br: [25, 0, 49, -4], pi: [15, 129, 19, 163] }, frente({ c: [100, 107], br: [18, -20, 6, -46], pi: [24, 141, 34, 175] }), { c: [100, 93], br: [25, 0, 49, -4], pi: [15, 129, 19, 163] }] },
  orugaPlancha: { ms: 6800, poses: [mover(parado(), -57), { hip: [35, 104], t: 118, cab: 0, ln: { p: [40, 176] }, n: { p: [82, 163] } }, { hip: [35, 104], t: 121, cab: 0, ln: { p: [40, 176] }, n: { p: [82, 177.5] } }, { hip: [66, 100], t: 125, cab: 0, ln: { p: enPunta(53, 35), fa: 35 }, n: { p: [112, 177.5] }, f: { p: [97, 177.5] } }, { hip: [91, 118], t: 97, cab: 0, ln: { p: enPunta(53, 55), fa: 55 }, n: { p: [146, 177.5] }, f: { p: [131, 177.5] } }, tabla({ toe: 53, n: { p: [163, 177.5] } })].map(p => ({ ...p, dedosAdelante: 1 })) },
  escalador: { ciclo: true, rapido: true, ms: 1000, poses: [1, 0, -1, 0].map((l, i) => { const M = { hip: [94, 134], t: 77.4, cab: 2, n: { p: [140, 177.5] } }, atras = { p: enPunta(30, 70), fa: 70 }, medio = { p: [60, 157], fa: 66 }, arriba = { p: [100, 160], fa: 60 }; return { ...M, ln: l > 0 ? arriba : l < 0 ? atras : medio, lf: l < 0 ? arriba : l > 0 ? atras : { ...medio, p: [i === 1 ? 64 : 56, 158] } }; }) },
  planchaSaltos: { ciclo: true, ms: 1500, tramos: [[0.25, 'sube'], [0.25, 'cae'], [0.25, 'sube'], [0.25, 'cae']], poses: [plancha(), { ...plancha({ sy: 124 }), hip: [97, 133], t: 78, ln: { p: [27, 155], fa: 74 }, lf: { p: [27, 152], fa: 74 } }, { ...plancha(), lf: { p: [27, 155], fa: 74 } }, { ...plancha({ sy: 124 }), hip: [97, 133], t: 78, ln: { p: [27, 155], fa: 74 }, lf: { p: [27, 152], fa: 74 } }] },
  oso: { ciclo: true, cinta: true, rapido: true, ms: 1700, poses: [{ hip: [70, 126], t: 86, cab: -10, n: { p: [130, 177.5] }, f: { p: [108, 177.5] }, ln: { p: enPunta(50, 55), fa: 55 }, lf: { p: enPunta(72, 55), fa: 55 } }, { hip: [70, 126], t: 86, cab: -10, n: { p: [108, 177.5] }, f: { p: [130, 177.5] }, ln: { p: enPunta(72, 55), fa: 55 }, lf: { p: enPunta(50, 55), fa: 55 } }] },
  sitThrough: { poses: [cuatro({ hip: [72, 138], ln: { p: [46, 170], fa: 60 }, lf: { p: [40, 170], fa: 60 } }), { hip: [86, 156], t: 40, cab: 10, n: { a: [60, 120] }, f: { p: [66, 177] }, ln: { p: [150, 172], fa: -20 }, lf: { p: [112, 176] } }] },
  boxeo: { rapido: true, ms: 1000, poses: [parado({ t: 8, n: { a: [84, 88] }, f: { c: [6, 14] }, lf: { p: [74, 172], fa: 40 } }), parado({ t: 8, n: { c: [6, 14] }, f: { a: [84, 88] }, lf: { p: [74, 172], fa: 40 } })] },
  tironAlto: { rapido: true, ms: 1700, poses: [{ hip: [70, 117], t: 62, cab: -20, ...pie(94), n: { a: [-28, -30] } }, parado({ n: { a: [-76, 84] } })] },
};

// ── A qué movimiento va cada ejercicio ─────────────────────────────────────
// Un elemento puede ser el nombre o [nombre, { ajustes }] (p. ej. otra carga).
const ASIGNADOS = {
  sentadilla: ['Sentadilla goblet', 'Sentadilla profunda con pausa'],
  sentadillaBarra: ['Sentadilla con barra'],
  sentadillaZercher: ['Sentadilla zercher'],
  sentadillaLibre: ['Sentadilla corporal'],
  sentadillaPress: ['Squat to press con kettlebell', 'Squat to press a una mano con kettlebell', 'Sentadilla goblet con press', 'Thruster con kettlebell'],
  sentadillaRemo: ['Sentadilla con remo en TRX'],
  pallofSentadilla: ['Sentadilla con press Pallof'],
  sentadillaUnaPierna: ['Pistol squat'],
  pistolTrx: ['Pistol squat asistido con TRX'],
  wallBall: ['Wall ball', 'Wall ball sobre el hombro'],
  prensa: ['Prensa de piernas'],
  extensionPierna: ['Extensión de cuádriceps'],
  curlFemoral: ['Curl femoral'],
  gemelosMaquina: ['Gemelos en máquina'],
  gemelos: ['Calf raises'],
  gemelosEscalon: ['Elevación de talones en escalón'],
  gemeloUnaPierna: ['Elevación de talones a una pierna'],
  sumoGemelos: ['Sumo squat to calf raise'],
  pesoMuerto: ['Peso muerto con barra'],
  rumano: ['Peso muerto rumano', 'Peso muerto rumano con kettlebell'],
  rumanoRemo: ['Peso muerto rumano con remo'],
  bisagraLibre: ['Hip hinge corporal'],
  rumanoUnaPierna: ['Peso muerto a una pierna con barra', 'Peso muerto a una pierna'],
  rumanoUnaPiernaRemo: ['Peso muerto a una pierna con remo'],
  rumanoUnaPiernaTrx: ['Peso muerto a una pierna con TRX'],
  rumanoUnaPiernaRodilla: ['Peso muerto a una pierna con rodilla arriba'],
  rumanoDividido: ['Peso muerto dividido'],
  pullThrough: ['Pull-through con banda'],
  swing: ['Swing con kettlebell'],
  swingSentadilla: ['Swing a sentadilla goblet'],
  zancada: ['Zancadas'],
  zancadaReversa: [['Zancada reversa deslizante', { desliza: true }], ['Zancada reversa en landmine', { carga: 'barra' }]],
  zancadaEstatica: ['Estocadas estáticas'],
  zancadaPulsos: ['Split squat pulses'],
  zancadaPress: ['Zancada reversa con press a un brazo'],
  zancadaRemo: ['Zancada reversa con remo'],
  zancadaCurl: ['Zancada reversa con curl martillo'],
  zancadaGiro: ['Zancada con rotación'],
  zancadaChop: ['Zancada reversa con chop diagonal'],
  zancadaRodilla: ['Estocada reversa con rodilla arriba'],
  zancadaDeficit: ['Déficit reverse lunge', 'Sentadilla dividida con pie delantero elevado'],
  bulgara: ['Sentadilla búlgara'],
  bulgaraTrx: ['Sentadilla búlgara con TRX'],
  zancadaCruzada: ['Zancada cruzada con vuelo lateral'],
  lateral: ['Zancada lateral con goblet', 'Zancada lateral con TRX'],
  cosaca: ['Sentadilla cosaca'],
  sumo: ['Sentadilla sumo', 'Plié squat', 'Plié dips', 'Peso muerto sumo', 'Sumo squat to RDL', 'Sumo squat pulse con banda'],
  sumoElevacion: ['Peso muerto sumo con elevación frontal'],
  angostaAncha: ['Narrow to wide squat', 'Banded narrow to wide squat'],
  subida: ['Step up', 'Step-up alto con inclinación'],
  subidaRodilla: ['Step-up con rodilla al pecho'],
  subidaRapida: ['Step-up rápidos alternados'],
  curlIsquiosTrx: ['Curl de isquios con TRX'],
  curlIsquiosTrxUna: ['Curl de isquios con TRX a una pierna'],
  curlIsquiosDesliza: ['Curl de isquios deslizante'],
  copenhague: ['Copenhague'],

  hipThrust: ['Empuje de cadera en cajon', 'Hip thrust con barra'],
  hipThrustUna: ['Hip thrust a una pierna', 'Hip thrust a una pierna con barra'],
  puente: ['Empuje de cadera en piso con peso', 'Puente de glúteo con banda en rodillas', 'Empuje de cadera'],
  puenteFrench: ['French press en puente de glúteos'],
  puenteMarcha: ['Marcha en puente de glúteos con banda'],
  puenteRana: ['Puente rana con peso'],
  patadaPolea: ['Gluteos patada en polea'],
  patadaParada: ['Patada de glúteo con tobillera'],
  patadaCuatro: ['Extensión de cadera en 4 puntos', 'Activación glúteo con loop band'],
  patadaPerro: ['Patada de glúteo a perro orinando con banda'],
  perroOrinando: ['Perro orinando con banda'],
  abduccionSentada: ['Abductores en maquina'],
  abduccionMaquina: ['Abducción sentada con banda'],
  aduccionMaquina: ['Aductores en maquina'],
  abduccionParada: ['Loop band abducción parada', 'Standing weighted hip abduction', 'Abducción con pausa'],
  pasoLateral: ['Banda lateral walk', 'Monster walk con banda'],
  almeja: ['Clamshell con banda'],
  elevacionLateral: ['Elevated side leg lifts'],

  pressBanco: ['Press de banca con barra'],
  pressPiso: ['Floor press'],
  pressInclinado: ['Press inclinado con mancuernas'],
  pressInclinadoMaquina: [['Press inclinado en máquina', { carga: null }]],
  pressHammer: ['Press Hammer'],
  jalonParque: ['Jalón en máquina de parque'],
  prensaParque: ['Prensa de piernas en parque'],
  twister: ['Giro de cadera en twister'],
  volantes: ['Volantes de hombros en parque'],
  abdominalTabla: ['Abdominales en tabla inclinada'],
  pressMaquina: ['Press de pecho'],
  fondosMaquina: ['Fondos de pecho suspendido en maquina'],
  aperturas: ['Aperturas con mancuernas'],
  aperturasPiso: ['Aperturas con mancuernas en piso'],
  aperturaUnBrazo: ['Banda fly de pecho a un brazo'],
  cruceAltoABajo: ['Banda cruce alto de pecho a un brazo'],
  crucePolea: ['Pecho con polea doble'],
  cruceBajoAAlto: ['Banda cruce bajo a alto'],
  flexion: ['Flexiones', 'Flexiones diamante'],
  flexionExplosiva: ['Flexiones explosivas'],
  flexionDeclinada: ['Flexiones declinadas'],
  flexionInclinada: ['Flexiones inclinadas'],
  flexionToque: ['Flexión con toque de hombro'],
  trxPress: ['TRX chest press', 'TRX chest press narrow'],
  trxFly: ['TRX pec press'],
  trxArquero: ['TRX archer press'],
  bandaPress: ['Banda press de pecho'],
  bandaPressUna: ['Banda press de pecho a un brazo'],
  bandaPressInclinado: ['Banda press inclinado'],
  fondos: ['Dips en paralelas'],
  fondosAnillas: ['Fondos en anillas'],
  fondosBanco: ['Fondos en banco'],
  paseDePecho: ['Lanzamiento de pecho contra la pared'],

  dominadaAncha: ['Dominadas abiertas'],
  dominada: ['Dominadas', 'Dominadas cerradas', 'Dominadas grip neutro'],
  dominadaMaquina: ['Dominada en maquina ascensor'],
  muscleUpNegativo: ['Muscle-up negativo en barra'],
  jalon: ['Jalón al pecho', 'Pulldown agarre cerrado'],
  remoPolea: ['Remo en maquina', 'Remo en maquina separado'],
  remoPoleaAlto: ['Remo alto en polea'],
  remoApoyo: ['Remo en máquina con apoyo de pecho'],
  remoInclinado: ['Remo con barra'],
  remoUnBrazo: [['Remo', { carga: 'kettlebell' }]],
  remoBancoInclinado: ['Remo en banco inclinado con mancuernas', 'Remo en banco inclinado con barra'],
  pullover: ['Pullover con mancuerna'],
  pulloverPiso: ['Pullover con mancuerna en piso'],
  trxRemo: ['TRX row'],
  trxRemoAlto: ['Remo alto en TRX'],
  trxPotencia: ['TRX power pull'],
  remoAustraliano: ['Dominadas australianas'],
  renegado: ['Renegade row'],
  abrirBanda: ['Banda pull-apart'],

  vuelos: ['Vuelos laterales'],
  vuelosEquilibrio: ['Vuelos laterales en equilibrio'],
  vueloInclinado: [['Vuelo lateral inclinado', { carga: 'mancuerna' }]],
  pajaros: ['Pájaros con mancuerna'],
  cruceInverso: ['Cruce inverso en polea doble'],
  elevacionFrontal: ['Elevaciones de hombro adelante', 'Elevaciones de hombro adelante con disco'],
  encogimiento: ['Elevaciones de hombro hacia arriba'],
  pressParado: ['Press militar', 'Press militar suave con kettlebell'],
  pressSentado: ['Empuje de hombros con barra en banco'],
  arnold: ['Arnold press'],
  facePull: ['Face pulls', ['Face pull con banda', { banda: true }]],
  facePullTrx: ['TRX face pull'],
  rotacionExterna: ['Rotación de hombros con banda', 'Rotación de hombros'],
  circulosHombro: ['Movilidad de hombros'],
  cleanPress: ['Clean con press a un brazo'],
  arranque: ['Arranque con mancuerna'],
  lanzamientoAlto: ['Lanzamiento sobre la cabeza contra la pared'],

  curl: ['Bíceps curl con barra', 'Bíceps curl martillo', 'Bíceps curl', 'Bíceps curl suave'],
  curlEquilibrio: ['Bíceps curl en equilibrio'],
  curlBanco: ['Biceps en banco'],
  curlConcentrado: [['Bíceps curl concentrado', { carga: 'mancuerna' }]],
  curlPoleaBaja: ['Bíceps curl en polea baja', 'Curl martillo con cuerda en polea baja'],
  curlPoleaAlta: ['Biceps alto en polea'],
  curlBayesiano: ['Curl bayesiano'],
  curlBanda: ['Bíceps curl con banda'],
  curlTrx: ['Bíceps curl en TRX'],
  triceps: ['Triceps con polea'],
  tricepsBanda: ['Banda triceps pushdown', 'Extensión de tríceps con banda'],
  tricepsUnBrazo: ['Triceps con polea a un brazo'],
  tricepsSobreCabeza: ['Extensión de triceps sobre cabeza'],
  frenchPress: ['French press'],
  patadaTriceps: [['Patada de tríceps con mancuerna', { carga: 'mancuerna' }]],
  tricepsTrx: ['Tríceps alto en TRX', 'Tríceps alto en TRX a un brazo'],

  plancha: ['Plancha'],
  planchaCodos: ['Plancha en codos'],
  planchaOscila: ['Plancha oscilante en codos'],
  planchaPie: ['Plancha con elevación alternada'],
  planchaHombro: ['Plancha toque de hombro'],
  planchaCommando: ['Plancha commando'],
  planchaArrastre: [['Plancha con arrastre', { carga: 'mancuerna' }]],
  planchaParalelas: ['Plancha en paralelas'],
  planchaLateral: ['Plancha lateral', 'Plancha lateral dinámica'],
  planchaEstrella: [['Plancha estrella con peso', { carga: 'mancuerna' }]],
  planchaAlcance: ['Elevated side reaches'],
  bichoMuerto: ['Dead bug'],
  dragon: ['Dragonfly'],
  hollow: ['Hollow body'],
  hollowPress: ['Hollow body con press de pecho'],
  bajarPiernas: ['Toe touch con descenso de piernas'],
  tocarPies: ['Toe touch con disco'],
  crunchOblicuo: ['Crunch oblicuo a una pierna'],
  abdominales: ['Abs complex'],
  crunchPolea: ['Crunch en polea'],
  lSit: ['L-sit en paralelas'],
  superman: ['Espinales con disco'],
  perroPajaro: ['Bird-dog'],
  gatoVaca: ['Cat-cow'],
  rueda: ['Ab wheel', 'Ab wheel en diagonal'],
  ruedaDePie: ['Ab wheel de pie'],
  pallof: ['Pallof press'],
  giroRuso: ['Rotación con disco'],
  giroParado: ['Oscilaciones laterales con disco'],
  volante: ['Bus driver con disco'],
  rotacionToracica: ['Rotación torácica'],
  lenador: ['Leñador con banda'],
  caminata: ['Caminata de granjero'],
  caminataUna: [['Caminata de maleta', { carga: 'mancuerna' }]],
  caminataArriba: [['Caminata con brazo arriba', { carga: 'mancuerna' }]],
  turco: ['Levantamiento turco'],
  complejo: ['Complex'],
  slam: ['Slam de balón medicinal'],
  lanzamientoGiro: ['Lanzamiento rotacional contra la pared'],
  yoga: ['Yoga suave'],
  cadera9090: ['Hip 90/90 mobility'],
  circulosCadera: ['Movilidad de cadera'],

  correr: ['Pasadas de velocidad'],
  escalera: ['Sprint de escalera'],
  rodillasAltas: ['Rodillas altas'],
  talones: ['Talones a la cola'],
  burpee: ['Burpees'],
  burpeeSinSalto: ['Burpee sin salto'],
  saltoCajon: ['Saltos al cajón'],
  soga: ['Saltar la cuerda'],
  saltoLateral: ['Saltos laterales'],
  pasoCajonLateral: ['Lateral step overs'],
  patinador: ['Patinadores'],
  sentadillaSalto: ['Sentadilla con salto'],
  saltoRodillas: ['Tuck jumps'],
  estocadaSalto: ['Estocada con salto'],
  estocadasYSalto: ['Estocada-estocada-sentadilla con salto'],
  jacks: ['Jumping jacks'],
  orugaPlancha: ['Caminata a plancha'],
  escalador: ['Mountain climbers', 'Escaladores cruzados'],
  planchaSaltos: ['Plancha con saltos'],
  oso: ['Bear crawl'],
  sitThrough: ['Sit-through'],
  boxeo: ['Boxeo de sombra'],
  tironAlto: ['High pull con kettlebell'],
};

// Qué lleva en las manos. Primero lo que dice el nombre; si no, el primer
// equipo de mano que pide el catálogo. Una mano o las dos según el movimiento.
const UNA_CARGA = /goblet|a una mano|a un brazo|arranque|swing|high pull|turco|pullover|press Pallof|sobre cabeza|cosaca|zercher|chop|rotación|sumo|plié|narrow|puente|empuje de cadera|hip thrust/i;
const EQUIPO_MANO = { barra: 'barra', barra_z: 'barra', mancuernas: 'mancuernas', kettlebell: 'kettlebells', discos: 'disco', balon_medicinal: 'balon' };

function cargaDe(cat) {
  const n = cat.nombre;
  let c = null;
  if (/polea|TRX|banda|máquina|maquina|hammer|contra la pared|slam|wall ball|deslizante/i.test(n)) c = null;
  else if (/con barra|zercher/i.test(n)) c = 'barra';
  else if (/kettlebell/i.test(n)) c = 'kettlebells';
  else if (/mancuerna/i.test(n)) c = 'mancuernas';
  else if (/disco/i.test(n)) c = 'disco';
  else if (cat.usaPeso) {
    for (const op of (cat.equipo || []).flat()) if (EQUIPO_MANO[op]) { c = EQUIPO_MANO[op]; break; }
  }
  if (UNA_CARGA.test(n)) c = c === 'mancuernas' ? 'mancuerna' : c === 'kettlebells' ? 'kettlebell' : c;
  return c;
}

const POR_NOMBRE = new Map();
for (const [mov, lista] of Object.entries(ASIGNADOS)) {
  for (const x of lista) {
    const [nombre, ajustes] = Array.isArray(x) ? x : [x, {}];
    POR_NOMBRE.set(nombre, { mov, ajustes });
  }
}
const CATALOGO = new Map(EJERCICIOS_CATALOGO.map(e => [e.nombre, e]));

/** Animación lista para dibujar, o null si el ejercicio no tiene una. */
export function animacionDe(nombre) {
  const a = POR_NOMBRE.get(nombre), cat = CATALOGO.get(nombre);
  if (!a || !cat) return null;
  const base = MOVIMIENTOS[a.mov];
  if (!base) return null;
  const anim = { ...base, carga: base.carga !== undefined ? base.carga : cargaDe(cat), ...a.ajustes };
  if (a.ajustes.banda) anim.elementos = base.elementos.map(e => (e[0] === 'cable' ? [e[0], e[1], e[2], 'banda'] : e));
  return anim;
}

// ── Músculos que se pintan ─────────────────────────────────────────────────
const PARTES = [
  [/isquio/, ['isquios']], [/cuádriceps/, ['cuadriceps']], [/glúteo|cadera/, ['gluteos', 'abductores']],
  [/abductor/, ['abductores', 'gluteos']], [/aductor/, ['aductores']], [/gemelo|sóleo|pantorr/, ['gemelos']], [/tibial/, ['tibial']],
  [/pector|pecho|serrato/, ['pecho']], [/deltoides|hombro/, ['deltoides']],
  [/bíceps|braquial/, ['biceps']], [/tríceps/, ['triceps']], [/antebrazo|agarre/, ['antebrazo']],
  [/oblicuo/, ['oblicuos']], [/abdominal|abdomen|core|transverso/, ['abdomen', 'oblicuos']],
  [/dorsal|espalda|romboides|redondo|infraespinoso/, ['dorsal']], [/trapecio/, ['trapecio']], [/lumbar|erector|espinal/, ['lumbar']],
];

/** { principal, secundario }: el primer músculo del catálogo va pleno, el resto suave. */
export function musculosActivos(nombre) {
  const principal = new Set(), secundario = new Set();
  const lista = (CATALOGO.get(nombre)?.musculos || '').toLowerCase().split(',');
  lista.forEach((m, i) => {
    const partes = PARTES.find(([re]) => re.test(m))?.[1] || [];
    partes.forEach(p => (i === 0 ? principal : secundario).add(p));
  });
  principal.forEach(p => secundario.delete(p));
  return { principal, secundario };
}
