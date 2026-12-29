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

  it('planchas y saltos pisan: nada atraviesa el piso ni la plancha queda en el aire', () => {
    const bajo = (n, k) => Math.max(...formasEn(animacionDe(n), k).filter(f => f.t === 'p' && !['apoyo', 'carga'].includes(f.k)).flatMap(f => f.pts.map(p => p[1])));
    const planchas = ['Plancha', 'Plancha en codos', 'Plancha oscilante en codos', 'Plancha con elevación alternada', 'Plancha toque de hombro', 'Plancha commando', 'Plancha con arrastre', 'Plancha en paralelas', 'Renegade row', 'Flexiones', 'Flexiones explosivas'];
    const saltos = ['Burpees', 'Burpee sin salto', 'Saltos al cajón', 'Saltar la cuerda', 'Saltos laterales', 'Sentadilla con salto', 'Tuck jumps', 'Estocada con salto', 'Estocada-estocada-sentadilla con salto', 'Jumping jacks', 'Patinadores', 'Pasadas de velocidad', 'Plancha con saltos', 'Mountain climbers', 'Caminata a plancha', 'Levantamiento turco'];
    const malos = [];
    for (const n of [...planchas, ...saltos]) for (let k = 0; k < 1; k += 0.02) {
      const y = bajo(n, k);
      if (y > 182.5 || (planchas.includes(n) && y < 178)) { malos.push(`${n} ${y.toFixed(1)} @${k.toFixed(2)}`); break; }
    }
    expect(malos).toEqual([]);
  });

  it('ningún movimiento pega saltos', () => {
    const malos = [];
    for (const [nombre, m] of Object.entries(MOVIMIENTOS)) {
      const cuerpo = (k) => formasEn(m, k).filter(f => f.t === 'p' && !['apoyo', 'carga', 'pie'].includes(f.k));
      let antes = cuerpo(0), max = 0, donde = '';
      // Con tramos el ritmo está en tiempo real: se mira cada 12 ms, dure lo que dure el ciclo.
      const salto = m.tramos ? Math.min(0.005, 12 / m.ms) : 0.005;
      for (let k = salto; k <= 1.0001; k += salto) {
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
