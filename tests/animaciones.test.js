import { describe, it, expect } from 'vitest';
import { EJERCICIOS_CATALOGO } from '../src/ejercicios-catalogo.js';
import { MOVIMIENTOS, animacionDe, musculosActivos } from '../src/animaciones.js';
import { formasEn } from '../src/utils/figura.js';

describe('animaciones de ejercicios', () => {
  it('todos los ejercicios del catálogo tienen animación', () => {
    expect(EJERCICIOS_CATALOGO.filter(e => !animacionDe(e.nombre)).map(e => e.nombre)).toEqual([]);
  });

  it('todos pintan al menos un músculo que existe en su figura', () => {
    const sin = EJERCICIOS_CATALOGO.filter(e => {
      const { principal, secundario } = musculosActivos(e.nombre);
      const ks = new Set(formasEn(animacionDe(e.nombre), 0).map(f => f.k));
      return ![...principal, ...secundario].some(p => ks.has(p));
    }).map(e => e.nombre);
    expect(sin).toEqual([]);
  });

  it('cada cuadro da coordenadas válidas y siempre la misma cantidad de formas', () => {
    const malos = [];
    for (const e of EJERCICIOS_CATALOGO) {
      const a = animacionDe(e.nombre);
      const n = formasEn(a, 0).length;
      for (let k = 0; k < 1; k += 0.05) {
        const f = formasEn(a, k);
        if (f.length !== n || JSON.stringify(f).includes('null')) { malos.push(e.nombre); break; }
      }
    }
    expect(malos).toEqual([]);
  });

  it('ningún movimiento pega saltos', () => {
    const malos = [];
    for (const [nombre, m] of Object.entries(MOVIMIENTOS)) {
      const cuerpo = (k) => formasEn(m, k).filter(f => f.t === 'p' && !['apoyo', 'carga', 'pie'].includes(f.k));
      let antes = cuerpo(0), max = 0, donde = '';
      for (let k = 0.005; k <= 1.0001; k += 0.005) {
        const ahora = cuerpo(k % 1);
        ahora.forEach((f, i) => f.pts.forEach((p, j) => {
          // La mano está en la punta del brazo: recorre un poco más que el resto.
          const d = Math.hypot(p[0] - antes[i].pts[j][0], p[1] - antes[i].pts[j][1]) * (f.k === 'mano' ? 0.88 : 1);
          if (d > max) { max = d; donde = `${f.k}@${k.toFixed(3)}`; }
        }));
        antes = ahora;
      }
      if (max > 16) malos.push(`${nombre} ${max.toFixed(0)} ${donde}`);
    }
    expect(malos).toEqual([]);
  });
});
