import { describe, it, expect, beforeEach } from 'vitest';
import {
  KG_POR_LB, getUnidad, setUnidad, toDisplay, fromDisplay, fmt, fmtNum,
  equivalente, fmtConEquiv, incrementoDisplay, incrementoValido,
} from '../src/utils/units.js';

// El entorno de tests es node: no trae localStorage.
const _mem = {};
globalThis.localStorage = {
  getItem: (k) => (k in _mem ? _mem[k] : null),
  setItem: (k, v) => { _mem[k] = String(v); },
  removeItem: (k) => { delete _mem[k]; },
  clear: () => { for (const k of Object.keys(_mem)) delete _mem[k]; },
};

describe('unidad de peso', () => {
  beforeEach(() => { localStorage.clear(); });

  it('por defecto kg, y es por usuario', () => {
    expect(getUnidad('lean')).toBe('kg');
    setUnidad('lb', 'nat');
    expect(getUnidad('nat')).toBe('lb');
    expect(getUnidad('lean')).toBe('kg');
  });

  it('45 lb tipeadas vuelven a mostrarse 45 (no 44.9)', () => {
    const kg = fromDisplay(45, 'lb');
    expect(kg).toBeCloseTo(20.4117, 3);
    expect(toDisplay(kg, 'lb')).toBe(45);
    expect(fmt(kg, 'lb')).toBe('45 lb');
  });

  it('lo guardado en kg no se deforma tras ida y vuelta de varias cargas', () => {
    for (const lb of [2.5, 5, 10, 12.5, 25, 35, 45, 100, 135, 225]) {
      expect(toDisplay(fromDisplay(lb, 'lb'), 'lb')).toBe(lb);
    }
  });

  it('20 kg se ve como 44 lb (a 0.5), sin 44.09', () => {
    expect(toDisplay(20, 'lb')).toBe(44);
    expect(fmtNum(20, 'lb')).toBe('44');
  });

  it('en kg no cambia nada', () => {
    expect(toDisplay(2.5, 'kg')).toBe(2.5);
    expect(fromDisplay(12.5, 'kg')).toBe(12.5);
    expect(fmt(20, 'kg')).toBe('20 kg');
  });

  it('equivalencia en la otra unidad; vacía con peso 0', () => {
    expect(equivalente(20, 'kg')).toBe('≈ 44.1 lb');
    expect(equivalente(fromDisplay(45, 'lb'), 'lb')).toBe('≈ 20.4 kg');
    expect(equivalente(0, 'lb')).toBe('');
    expect(fmtConEquiv(fromDisplay(45, 'lb'), 'lb')).toBe('45 lb (≈ 20.4 kg)');
  });

  it('incrementos de progresión: +2.5 kg → +5 lb, nunca +5.5', () => {
    expect(incrementoDisplay(2.5, 'lb')).toBe(5);
    expect(incrementoDisplay(1, 'lb')).toBe(2.5);
    expect(incrementoDisplay(5, 'lb')).toBe(10);
    expect(incrementoDisplay(2.5, 'kg')).toBe(2.5);
  });

  it('un incremento de otra unidad vuelve al default', () => {
    expect(incrementoValido(2.5, 'lb')).toBe(2.5);
    expect(incrementoValido(1, 'lb')).toBe(5);
    expect(incrementoValido(10, 'kg')).toBe(2.5);
  });

  it('constante exacta', () => { expect(KG_POR_LB).toBe(0.45359237); });
});
