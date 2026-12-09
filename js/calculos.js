// Cálculos comunes. Cada función indica la página de la guía de donde sale.

// Regresión Q = C·Hⁿ por mínimos cuadrados (Anexo, pág. 36):
// log Q = log C + n log H  →  y = b + n x
// b = (Σy Σx² − Σx Σxy) / (N Σx² − (Σx)²)
// n = (N Σxy − Σx Σy) / (N Σx² − (Σx)²)
// N: número de puntos considerados
export function regresionPotencial(puntos) {
  const p = puntos.filter((q) => q.x > 0 && q.y > 0);
  const N = p.length;
  if (N < 2) return null;
  let Sx = 0, Sy = 0, Sxx = 0, Sxy = 0;
  for (const { x: H, y: Q } of p) {
    const x = Math.log10(H), y = Math.log10(Q);
    Sx += x; Sy += y; Sxx += x * x; Sxy += x * y;
  }
  const den = N * Sxx - Sx * Sx;
  if (Math.abs(den) < 1e-15) return null;
  const b = (Sy * Sxx - Sx * Sxy) / den;
  const n = (N * Sxy - Sx * Sy) / den;
  return { b, n, C: Math.pow(10, b), N, sumas: { Sx, Sy, Sxx, Sxy } };
}

// Porcentaje de error respecto al valor experimental
export const errorPorc = (calculado, experimental) => (Math.abs(calculado - experimental) / Math.abs(experimental)) * 100;

export const promedio = (arr) => {
  const v = arr.filter(Number.isFinite);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN;
};

// Conversión de unidades a SI
export const UNIDADES = {
  masa:    { g: 1e-3, kg: 1 },
  volumen: { mL: 1e-6, L: 1e-3, 'cm³': 1e-6, 'm³': 1 },
  longitud:{ mm: 1e-3, cm: 1e-2, m: 1 }
};
export const aSI = (valor, tipo, unidad) => valor * UNIDADES[tipo][unidad];

export function num(v) {
  if (v === '' || v == null) return NaN;
  return Number(String(v).replace(',', '.'));
}

export function fmt(v, dec = 4) {
  if (!Number.isFinite(v)) return '—';
  const a = Math.abs(v);
  if (a !== 0 && (a < 1e-3 || a >= 1e6)) return v.toExponential(3).replace('.', ',');
  return v.toLocaleString('es-CO', { maximumFractionDigits: dec, minimumFractionDigits: 0, useGrouping: false });
}

// Notación científica con mantisa fija (para valores muy pequeños como el volumen específico)
export function fmtExp(v, dec = 4) {
  if (!Number.isFinite(v)) return '—';
  const [m, e] = v.toExponential(dec).split('e');
  return `${m.replace('.', ',')} × 10<sup>${Number(e)}</sup>`;
}
