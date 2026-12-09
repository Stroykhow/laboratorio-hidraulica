// Práctica 3 — Aforador de caudal (guía de Mecánica de Fluidos, págs. 30–36)
// Métodos: volumétrico, gravimétrico, tubo Venturi y orificio o diafragma.
import { campo, selector, tablaDatos, tablaResultados, areaTexto, esc } from '../ui.js';
import { num, fmt, aSI, promedio, regresionPotencial, errorPorc } from '../calculos.js';
import { densidadAgua, G, FUENTE_TABLA } from '../agua.js';
import { grafica, curva } from '../grafica.js';

const UM = ['g', 'kg'], UV = ['L', 'mL', 'cm³', 'm³'], UP = [['mmHg', 'mmHg'], ['mmH2O', 'mm de agua']];
const UQ = { 'L/s': 1e3, 'm³/s': 1 };
const etP = (u) => (u === 'mmH2O' ? 'mm de agua' : 'mmHg');

// Caudal gravimétrico (pág. 31): Q = W / (γ·t), con W = m·g y γ = ρ(T)·g
function qGravimetrico(pesoConjunto, pesoRecipiente, unidadM, t, T) {
  const m = aSI(pesoConjunto - pesoRecipiente, 'masa', unidadM); // kg
  const rho = densidadAgua(T);
  const gamma = rho * G;
  const W = m * G;
  return { m, rho, gamma, W, Q: W / (gamma * t) };
}

function aviso(texto) { return `<p class="nota">${texto}</p>`; }

function seccionCalibracion(st, k, titulo, conGravimetrico) {
  const cols = [
    ...(conGravimetrico ? [{ k: 'w', t: `Peso del conjunto (${st[k]?.uM || 'g'})<br><small>método gravimétrico</small>` }] : []),
    { k: 'v', t: `Volumen del agua (${st[k]?.uV || 'L'})<br><small>método volumétrico</small>` },
    { k: 't', t: 'Tiempo (s)' },
    { k: 'p1', t: `Presión 1 (${etP(st[k]?.uP)})` },
    { k: 'p2', t: `Presión 2 (${etP(st[k]?.uP)})` }
  ];
  return `<section class="tarjeta" id="sec-${k}">
    <h2>${titulo}</h2>
    <div class="grid g4">
      ${conGravimetrico ? selector(st, `${k}.uM`, 'Unidad de peso', UM, 'g') : ''}
      ${selector(st, `${k}.uV`, 'Unidad de volumen', UV, 'L')}
      ${selector(st, `${k}.uP`, 'Unidad de presión', UP, 'mmHg')}
      ${selector(st, `${k}.uQ`, 'Unidad de Q para el ajuste', Object.keys(UQ), 'L/s')}
      ${campo(st, `${k}.T`, 'Temperatura (°C)')}
      ${conGravimetrico ? campo(st, `${k}.rec`, 'Peso del recipiente') : ''}
    </div>
    ${conGravimetrico ? aviso('En cada dato llena <b>o</b> el peso del conjunto (gravimétrico) <b>o</b> el volumen (volumétrico).') : ''}
    ${tablaDatos(st, `${k}.filas`, cols, 10, { excluir: true })}
    <p class="nota">Guía, pág. 34: mínimo 10 caudales diferentes. Marca <b>Excluir</b> en los puntos que no se ajusten a la curva para despreciarlos en el ajuste.</p>
    <h3>Resultados</h3>
    <div id="res-${k}"></div>
    <div class="graficas"><div id="g1-${k}" class="fig"></div><div id="g2-${k}" class="fig"></div></div>
    <h3>Comparación con el método gráfico</h3>
    <p class="nota">Guía, pág. 34, punto 6: escribe los K y n que obtengas trazando la recta en papel doblemente logarítmico para compararlos con los de mínimos cuadrados.</p>
    <div class="grid g4">${campo(st, `${k}.Kg`, 'K (método gráfico)')}${campo(st, `${k}.ng`, 'n (método gráfico)')}</div>
    <div id="cmp-${k}"></div>
    ${areaTexto(st, `${k}.obs`, 'Análisis y observaciones')}
  </section>`;
}

function calcularCalibracion(st, k, conGravimetrico) {
  const s = st[k] || {};
  const T = num(s.T), uM = s.uM || 'g', uV = s.uV || 'L', uQ = s.uQ || 'L/s';
  const filas = (s.filas || []).map((f, i) => {
    if (!f) return null;
    const t = num(f.t), p1 = num(f.p1), p2 = num(f.p2), w = num(f.w), v = num(f.v);
    let Q = NaN, metodo = '';
    if (conGravimetrico && Number.isFinite(w)) {
      const r = qGravimetrico(w, num(s.rec), uM, t, T);
      Q = r.Q; metodo = 'grav.';
    } else if (Number.isFinite(v)) { Q = aSI(v, 'volumen', uV) / t; metodo = 'vol.'; }
    const dH = p1 - p2;
    return { i, Q, metodo, dH, p1, p2, t, excluir: !!f.excluir };
  }).filter((r) => r && Number.isFinite(r.Q) && r.Q > 0 && Number.isFinite(r.dH));
  const usados = filas.filter((r) => !r.excluir && r.dH > 0);
  const reg = regresionPotencial(usados.map((r) => ({ x: r.dH, y: r.Q * UQ[uQ] })));
  return { filas, reg, uQ, uP: s.uP || 'mmHg', T, falta: conGravimetrico && filas.some((r) => r.metodo === 'grav.') && !(Number.isFinite(T) && Number.isFinite(num(s.rec))) };
}

function pintarCalibracion(cont, st, k, conGravimetrico, nombre) {
  const { filas, reg, uQ, uP, T, falta } = calcularCalibracion(st, k, conGravimetrico);
  const res = cont.querySelector(`#res-${k}`);
  const fq = UQ[uQ];
  let html = '';
  if (falta) html += aviso('Para el método gravimétrico faltan la <b>temperatura</b> y el <b>peso del recipiente</b>.');
  html += tablaResultados(
    ['Dato', 'Método', `ΔH = P₁ − P₂ (${etP(uP)})`, `Q experimental (${uQ})`, `Q = K·ΔHⁿ (${uQ})`, 'Error (%)'],
    filas.map((r) => {
      const qc = reg && r.dH > 0 ? reg.C * Math.pow(r.dH, reg.n) : NaN;
      return {
        clase: r.excluir ? 'excluido' : '',
        celdas: [r.i + 1, r.metodo + (r.excluir ? ' · excluido' : ''), fmt(r.dH, 2), fmt(r.Q * fq, 5), fmt(qc, 5), fmt(errorPorc(qc, r.Q * fq), 2)]
      };
    })
  );
  if (reg) {
    html += `<div class="ecuacion"><span>Ecuación de calibración del ${nombre} (mínimos cuadrados, ${reg.N} puntos)</span>
      <strong>Q = ${fmt(reg.C, 6)} · ΔH<sup>${fmt(reg.n, 4)}</sup></strong>
      <small>Q en ${uQ} · ΔH en ${etP(uP)} · K = ${fmt(reg.C, 6)} · n = ${fmt(reg.n, 4)} · b = log K = ${fmt(reg.b, 5)}</small></div>
      <details><summary>Ver sumatorias del ajuste (anexo, pág. 36)</summary>
      <p class="mono">x = log ΔH · y = log Q · N = ${reg.N}<br>Σx = ${fmt(reg.sumas.Sx, 6)} · Σy = ${fmt(reg.sumas.Sy, 6)} · Σx² = ${fmt(reg.sumas.Sxx, 6)} · Σxy = ${fmt(reg.sumas.Sxy, 6)}<br>
      b = (Σy·Σx² − Σx·Σxy) / (N·Σx² − (Σx)²) = ${fmt(reg.b, 6)}<br>n = (N·Σxy − Σx·Σy) / (N·Σx² − (Σx)²) = ${fmt(reg.n, 6)}<br>K = 10ᵇ = ${fmt(reg.C, 6)}</p></details>`;
  } else if (filas.length) html += aviso('Se necesitan al menos 2 puntos con ΔH mayor que cero para el ajuste.');
  if (conGravimetrico && Number.isFinite(T)) html += `<p class="nota">ρ del agua a ${fmt(T, 2)} °C = ${fmt(densidadAgua(T), 3)} kg/m³ · γ = ρ·g = ${fmt(densidadAgua(T) * G, 1)} N/m³ (g = ${G} m/s²). Fuente: ${esc(FUENTE_TABLA)}</p>`;
  res.innerHTML = html;

  const pts = filas.filter((r) => r.dH > 0).map((r) => ({ x: r.dH, y: r.Q * fq, excluido: r.excluir }));
  const xs = pts.map((p) => p.x);
  const linea = reg && xs.length ? curva((x) => reg.C * Math.pow(x, reg.n), Math.min(...xs), Math.max(...xs), 60) : [];
  grafica(cont.querySelector(`#g1-${k}`), {
    titulo: `Curva de calibración Q = f(ΔH) — ${nombre}`,
    ejeX: { titulo: `ΔH (${etP(uP)})` }, ejeY: { titulo: `Q (${uQ})` },
    series: [{ nombre: 'Datos experimentales', puntos: pts }, { nombre: 'Q = K·ΔHⁿ', puntos: linea, tipo: 'linea' }]
  });
  grafica(cont.querySelector(`#g2-${k}`), {
    titulo: 'Papel doblemente logarítmico',
    ejeX: { titulo: `ΔH (${etP(uP)}) — escala log`, log: true }, ejeY: { titulo: `Q (${uQ}) — escala log`, log: true },
    series: [{ nombre: 'Datos experimentales', puntos: pts }, { nombre: 'Recta de ajuste', puntos: xs.length ? curva((x) => reg ? reg.C * Math.pow(x, reg.n) : NaN, Math.min(...xs), Math.max(...xs), 20, true) : [], tipo: 'linea' }]
  });

  const Kg = num(st[k]?.Kg), ng = num(st[k]?.ng);
  cont.querySelector(`#cmp-${k}`).innerHTML = reg && Number.isFinite(Kg) && Number.isFinite(ng)
    ? tablaResultados(['', 'Mínimos cuadrados', 'Método gráfico', 'Diferencia (%)'], [
      { celdas: ['K', fmt(reg.C, 6), fmt(Kg, 6), fmt(errorPorc(Kg, reg.C), 2)] },
      { celdas: ['n', fmt(reg.n, 4), fmt(ng, 4), fmt(errorPorc(ng, reg.n), 2)] }])
    : '';
}

// Datos de ejemplo: caso ideal (no son mediciones reales).
// Venturi: Q = 0,08·ΔH^0,5 (L/s, ΔH en mmHg) · Orificio: Q = 0,06·ΔH^0,5 · agua a 18 °C.
function ejemplo() {
  const T = 18, rho = densidadAgua(T), rec = 1200; // g
  const r2 = (x) => Math.round(x * 100) / 100, r1 = (x) => Math.round(x * 10) / 10;
  const pres = (dH) => ({ p1: r1(300 + dH / 2), p2: r1(300 - dH / 2) });
  const gramos = (qLs, t) => r1(rec + qLs / 1000 * t * rho * 1000); // masa del conjunto en g
  const dHs = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
  const qV = (dH) => 0.08 * Math.sqrt(dH), qO = (dH) => 0.06 * Math.sqrt(dH);
  return {
    enc: { programa: 'Ingeniería Civil', grupo: 'Ejemplo', fecha: '', hora: '', integrantes: ['Datos de ejemplo'], monitor: '' },
    vol: { uV: 'L', T: String(T), filas: [20, 40, 60, 80, 100].map((dH) => ({ v: '10', t: String(r2(10 / qV(dH))), ...pres(dH) })) },
    grav: { uM: 'g', T: String(T), rec: String(rec), filas: [20, 40, 60, 80, 100].map((dH) => ({ w: String(gramos(qV(dH), 10)), t: '10' })) },
    ven: { uM: 'g', uV: 'L', uP: 'mmHg', uQ: 'L/s', T: String(T), rec: String(rec), Kg: '0.081', ng: '0.49',
      filas: dHs.map((dH) => ({ w: String(gramos(qV(dH), 10)), t: '10', ...pres(dH) })) },
    ori: { uV: 'L', uP: 'mmHg', uQ: 'L/s', T: String(T), Kg: '0.059', ng: '0.51',
      filas: dHs.map((dH) => ({ v: '10', t: String(r2(10 / qO(dH))), ...pres(dH) })) }
  };
}

export default {
  id: 'aforador',
  ejemplo,
  guia: 'Mecánica de Fluidos',
  numero: 3,
  titulo: 'Aforador de caudal',
  paginas: '30–36',
  listo: true,

  render(st) {
    const uVv = st.vol?.uV || 'L', uMg = st.grav?.uM || 'g';
    return `
    <section class="tarjeta intro">
      <p>Calibración del tubo Venturi y del orificio como aforadores de caudal. El caudal de referencia se mide por los métodos volumétrico y gravimétrico.</p>
      <div class="ecuaciones">
        <div><span>Volumétrico (pág. 32)</span><b>Q = ∀ / t</b></div>
        <div><span>Gravimétrico (pág. 31)</span><b>Q = W / (γ·t)</b></div>
        <div><span>Venturi y orificio (págs. 33 y 35)</span><b>Q = K·ΔHⁿ</b></div>
      </div>
    </section>

    <section class="tarjeta" id="sec-vol">
      <h2>Método volumétrico</h2>
      <div class="grid g4">${selector(st, 'vol.uV', 'Unidad de volumen', UV, 'L')}${campo(st, 'vol.T', 'Temperatura (°C)')}</div>
      ${tablaDatos(st, 'vol.filas', [{ k: 'v', t: `Volumen del agua (${uVv})` }, { k: 't', t: 'Tiempo (s)' }, { k: 'p1', t: 'Presión 1 (mmHg)' }, { k: 'p2', t: 'Presión 2 (mmHg)' }], 10)}
      <h3>Resultados</h3><div id="res-vol"></div>
    </section>

    <section class="tarjeta" id="sec-grav">
      <h2>Método gravimétrico</h2>
      <div class="grid g4">${selector(st, 'grav.uM', 'Unidad de peso', UM, 'g')}${campo(st, 'grav.T', 'Temperatura (°C)')}${campo(st, 'grav.rec', `Peso del recipiente (${uMg})`)}</div>
      ${tablaDatos(st, 'grav.filas', [{ k: 'w', t: `Peso del conjunto (${uMg})` }, { k: 't', t: 'Tiempo (s)' }], 10)}
      <p class="nota">El peso del conjunto es el peso del recipiente más el del fluido. El peso específico γ se toma de la tabla según la temperatura (interpolando si tiene decimales).</p>
      <h3>Resultados</h3><div id="res-grav"></div>
    </section>

    ${seccionCalibracion(st, 'ven', 'Tubo Venturi', true)}
    ${seccionCalibracion(st, 'ori', 'Orificio o diafragma', false)}

    <section class="tarjeta">
      <h2>Informe (guía, pág. 34)</h2>
      <ol class="informe">
        <li>Curva experimental Q = f(ΔH): <span class="ok">gráfica automática en cada aforador</span>.</li>
        <li>Constantes K y n por mínimos cuadrados, despreciando los puntos que no se ajusten: <span class="ok">calculadas; usa la casilla Excluir</span>.</li>
        <li>Curva de calibración: <span class="ok">gráfica automática</span>.</li>
        <li>Porcentaje de error entre el caudal de la ecuación y el experimental: <span class="ok">columna Error (%)</span>.</li>
        <li>Recta Q–ΔH en papel doblemente logarítmico y cálculo de K y n: <span class="ok">gráfica log–log</span>; el trazado manual lo haces tú.</li>
        <li>Comparación de K y n por mínimos cuadrados y por el método gráfico: <span class="ok">tabla de comparación</span>.</li>
      </ol>
      <p class="nota">El orificio repite el procedimiento y el informe del tubo Venturi (pág. 35).</p>
      ${areaTexto(st, 'conclusiones', 'Conclusiones')}
    </section>`;
  },

  actualizar(cont, st) {
    // Volumétrico
    const v = st.vol || {}, uV = v.uV || 'L';
    const fv = (v.filas || []).map((f, i) => f && { i, V: num(f.v), t: num(f.t) }).filter((r) => r && Number.isFinite(r.V) && r.t > 0);
    const qv = fv.map((r) => aSI(r.V, 'volumen', uV) / r.t);
    cont.querySelector('#res-vol').innerHTML = tablaResultados(['Dato', `Volumen (${uV})`, 'Tiempo (s)', 'Q (m³/s)', 'Q (L/s)'],
      fv.map((r, j) => ({ celdas: [r.i + 1, fmt(r.V), fmt(r.t), fmt(qv[j], 6), fmt(qv[j] * 1e3, 5)] })))
      + (qv.length ? `<p class="resumen">Caudal promedio: <b>${fmt(promedio(qv) * 1e3, 5)} L/s</b> (${fmt(promedio(qv), 6)} m³/s)</p>` : '');

    // Gravimétrico
    const g = st.grav || {}, uM = g.uM || 'g', T = num(g.T), rec = num(g.rec);
    const fg = (g.filas || []).map((f, i) => f && { i, w: num(f.w), t: num(f.t) }).filter((r) => r && Number.isFinite(r.w) && r.t > 0);
    let hg = '';
    if (fg.length && !(Number.isFinite(T) && Number.isFinite(rec))) hg += aviso('Faltan la <b>temperatura</b> y el <b>peso del recipiente</b> para calcular.');
    else if (fg.length && (T < 0 || T > 100)) hg += aviso('La temperatura debe estar entre 0 y 100 °C (rango de la tabla).');
    const rg = fg.map((r) => ({ ...r, ...qGravimetrico(r.w, rec, uM, r.t, T) }));
    hg += tablaResultados(['Dato', `Peso del conjunto (${uM})`, 'Masa del agua (kg)', 'W = m·g (N)', 'Tiempo (s)', 'Q (m³/s)', 'Q (L/s)'],
      rg.map((r) => ({ celdas: [r.i + 1, fmt(r.w), fmt(r.m, 4), fmt(r.W, 4), fmt(r.t), fmt(r.Q, 6), fmt(r.Q * 1e3, 5)] })));
    if (rg.length && Number.isFinite(T)) {
      hg += `<p class="resumen">ρ (${fmt(T, 2)} °C) = <b>${fmt(densidadAgua(T), 3)} kg/m³</b> · γ = ρ·g = <b>${fmt(densidadAgua(T) * G, 1)} N/m³</b> · Caudal promedio: <b>${fmt(promedio(rg.map((r) => r.Q)) * 1e3, 5)} L/s</b></p>
        <p class="nota">Fuente de la densidad: ${esc(FUENTE_TABLA)} g = ${G} m/s² (guía, pág. 5).</p>`;
    }
    cont.querySelector('#res-grav').innerHTML = hg;

    pintarCalibracion(cont, st, 'ven', true, 'tubo Venturi');
    pintarCalibracion(cont, st, 'ori', false, 'orificio');
  }
};
