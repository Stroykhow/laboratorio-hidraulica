// Gráficas en SVG sin librerías externas (funcionan sin internet).
// grafica(contenedor, { titulo, ejeX:{titulo,log}, ejeY:{titulo,log}, series:[{nombre, puntos:[{x,y}], tipo:'puntos'|'linea', color}] })

const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, texto) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (texto != null) e.textContent = texto;
  return e;
};

function ticksLineales(min, max, n = 6) {
  if (min === max) { min -= 1; max += 1; }
  const paso0 = (max - min) / n;
  const mag = Math.pow(10, Math.floor(Math.log10(paso0)));
  const r = paso0 / mag;
  const paso = (r <= 1 ? 1 : r <= 2 ? 2 : r <= 2.5 ? 2.5 : r <= 5 ? 5 : 10) * mag;
  const ini = Math.floor(min / paso) * paso, fin = Math.ceil(max / paso) * paso;
  const t = [];
  for (let v = ini; v <= fin + paso / 2; v += paso) t.push(+v.toPrecision(12));
  return { min: ini, max: fin, ticks: t };
}

function ticksLog(min, max) {
  const a = Math.floor(Math.log10(min));
  const b = Math.max(a + 1, Math.ceil(Math.log10(max)));
  const t = [];
  const multis = b - a <= 2 ? [1, 2, 5] : [1];
  for (let e = a; e <= b; e++) for (const m of multis) { const v = m * Math.pow(10, e); if (v >= Math.pow(10, a) && v <= Math.pow(10, b)) t.push(v); }
  return { min: Math.pow(10, a), max: Math.pow(10, b), ticks: t };
}

const etiqueta = (v) => {
  const a = Math.abs(v);
  if (a !== 0 && (a < 1e-3 || a >= 1e5)) return v.toExponential(1).replace('.', ',');
  return (+v.toPrecision(6)).toLocaleString('es-CO', { maximumFractionDigits: 6 });
};

export const COLORES = ['#0e7c86', '#d6455d', '#3b6fd6', '#c98a12', '#7b5ea7'];

export function grafica(contenedor, cfg) {
  contenedor.innerHTML = '';
  const W = 640, H = 410, m = { l: 74, r: 18, t: cfg.titulo ? 56 : 34, b: 54 };
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'grafica', role: 'img', 'aria-label': cfg.titulo || 'Gráfica' });
  const todos = cfg.series.flatMap((s) => s.puntos).filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y)
    && (!cfg.ejeX.log || p.x > 0) && (!cfg.ejeY.log || p.y > 0));
  if (!todos.length) {
    svg.appendChild(el('text', { x: W / 2, y: H / 2, 'text-anchor': 'middle', class: 'g-vacio' }, 'Ingresa datos para ver la gráfica'));
    contenedor.appendChild(svg);
    return;
  }
  const xs = todos.map((p) => p.x), ys = todos.map((p) => p.y);
  const ax = cfg.ejeX.log ? ticksLog(Math.min(...xs), Math.max(...xs)) : ticksLineales(cfg.ejeX.desdeCero ? Math.min(0, ...xs) : Math.min(...xs), Math.max(...xs));
  const ay = cfg.ejeY.log ? ticksLog(Math.min(...ys), Math.max(...ys)) : ticksLineales(cfg.ejeY.desdeCero ? Math.min(0, ...ys) : Math.min(...ys), Math.max(...ys));
  const f = (v, a, log) => (log ? (Math.log10(v) - Math.log10(a.min)) / (Math.log10(a.max) - Math.log10(a.min)) : (v - a.min) / (a.max - a.min));
  const X = (v) => m.l + f(v, ax, cfg.ejeX.log) * (W - m.l - m.r);
  const Y = (v) => H - m.b - f(v, ay, cfg.ejeY.log) * (H - m.t - m.b);

  if (cfg.titulo) svg.appendChild(el('text', { x: m.l, y: 20, class: 'g-titulo' }, cfg.titulo));
  // Rejilla y ejes
  for (const t of ax.ticks) {
    svg.appendChild(el('line', { x1: X(t), x2: X(t), y1: m.t, y2: H - m.b, class: 'g-rejilla' }));
    svg.appendChild(el('text', { x: X(t), y: H - m.b + 18, 'text-anchor': 'middle', class: 'g-tick' }, etiqueta(t)));
  }
  for (const t of ay.ticks) {
    svg.appendChild(el('line', { x1: m.l, x2: W - m.r, y1: Y(t), y2: Y(t), class: 'g-rejilla' }));
    svg.appendChild(el('text', { x: m.l - 8, y: Y(t) + 4, 'text-anchor': 'end', class: 'g-tick' }, etiqueta(t)));
  }
  svg.appendChild(el('rect', { x: m.l, y: m.t, width: W - m.l - m.r, height: H - m.t - m.b, class: 'g-marco' }));
  svg.appendChild(el('text', { x: m.l + (W - m.l - m.r) / 2, y: H - 12, 'text-anchor': 'middle', class: 'g-eje' }, cfg.ejeX.titulo));
  svg.appendChild(el('text', { x: 16, y: m.t + (H - m.t - m.b) / 2, 'text-anchor': 'middle', class: 'g-eje', transform: `rotate(-90 16 ${m.t + (H - m.t - m.b) / 2})` }, cfg.ejeY.titulo));

  // Series
  const leyenda = [];
  cfg.series.forEach((s, i) => {
    const color = s.color || COLORES[i % COLORES.length];
    const pts = s.puntos.filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y) && (!cfg.ejeX.log || p.x > 0) && (!cfg.ejeY.log || p.y > 0))
      .filter((p) => p.x >= ax.min && p.x <= ax.max && p.y >= ay.min && p.y <= ay.max);
    if (s.tipo === 'linea') {
      const d = pts.sort((a, b) => a.x - b.x).map((p, k) => `${k ? 'L' : 'M'}${X(p.x).toFixed(1)},${Y(p.y).toFixed(1)}`).join('');
      svg.appendChild(el('path', { d, fill: 'none', stroke: color, 'stroke-width': 2, 'stroke-dasharray': s.punteada ? '6 4' : '' }));
    } else {
      for (const p of pts) {
        const c = el('circle', { cx: X(p.x), cy: Y(p.y), r: 4.5, fill: p.excluido ? '#fff' : color, stroke: color, 'stroke-width': 1.5 });
        c.appendChild(el('title', {}, `${s.nombre}: (${etiqueta(p.x)}; ${etiqueta(p.y)})${p.excluido ? ' — excluido del ajuste' : ''}`));
        svg.appendChild(c);
      }
    }
    if (s.nombre) leyenda.push({ nombre: s.nombre, color, tipo: s.tipo, punteada: s.punteada });
  });
  // Leyenda
  let lx = W - m.r - 8;
  const ly = m.t - 12; // leyenda encima del área de la gráfica
  [...leyenda].reverse().forEach((l) => {
    const w = 26 + l.nombre.length * 6.4;
    lx -= w;
    svg.appendChild(el('rect', { x: lx - 6, y: ly - 11, width: w, height: 17, rx: 4, class: 'g-leyenda' }));
    if (l.tipo === 'linea') svg.appendChild(el('line', { x1: lx, x2: lx + 14, y1: ly - 3, y2: ly - 3, stroke: l.color, 'stroke-width': 2, 'stroke-dasharray': l.punteada ? '4 3' : '' }));
    else svg.appendChild(el('circle', { cx: lx + 7, cy: ly - 3, r: 4, fill: l.color }));
    svg.appendChild(el('text', { x: lx + 18, y: ly + 1, class: 'g-tick' }, l.nombre));
    lx -= 6;
  });
  contenedor.appendChild(svg);
}

// Genera puntos de una curva y = f(x) para dibujarla como línea
export function curva(fn, xmin, xmax, n = 60, log = false) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const x = log ? Math.pow(10, Math.log10(xmin) + (i / n) * (Math.log10(xmax) - Math.log10(xmin))) : xmin + (i / n) * (xmax - xmin);
    pts.push({ x, y: fn(x) });
  }
  return pts;
}
