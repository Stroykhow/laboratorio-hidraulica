// Práctica 1 — Propiedades de los fluidos (guía de Mecánica de Fluidos, págs. 1–8 y formato)
// Densidad por los métodos volumétrico, recipiente de Eureka y picnómetro; gravedad específica con densímetro.
import { campo, selector, tablaDatos, tablaResultados, areaTexto, esc, getPath } from '../ui.js';
import { num, fmt, fmtExp, aSI, promedio, errorPorc } from '../calculos.js';
import { densidadAgua, G, FUENTE_TABLA } from '../agua.js';
import { grafica } from '../grafica.js';

const UM = ['g', 'kg'], UV = ['mL', 'cm³', 'L', 'm³'], UL = ['cm', 'mm', 'm'];
const RHO_REF = 1000; // agua a 4 °C, guía pág. 5

const aviso = (t) => `<p class="nota">${t}</p>`;
const casilla = (st, path, texto) => `<label class="check"><input type="checkbox" data-path="${path}" ${getPath(st, path) ? 'checked' : ''}> ${texto}</label>`;

// Propiedades derivadas de la densidad (págs. 2–5): γ = ρ·g · Vs = 1/ρ · S = ρ/ρ_ref
const derivadas = (rho) => ({ rho, gamma: rho * G, vs: 1 / rho, S: rho / RHO_REF });

// Referencia para comparar (informe E): tabla del agua si el fluido es agua, o el valor que se escriba
function referencia(s) {
  const T = num(s?.T);
  if (s?.esAgua && Number.isFinite(T) && T >= 0 && T <= 100) return { valor: densidadAgua(T), texto: `tabla del agua a ${fmt(T, 2)} °C` };
  const r = num(s?.ref);
  return Number.isFinite(r) ? { valor: r, texto: s?.refFuente ? `referencia: ${s.refFuente}` : 'valor de referencia' } : null;
}

function bloqueFluido(st, k) {
  return `<div class="grid g4">
    ${campo(st, `${k}.fluido`, 'Fluido', { texto: true })}
    ${campo(st, `${k}.T`, 'Temperatura (°C)')}
    ${campo(st, `${k}.ref`, 'Densidad de referencia (kg/m³)', { ph: 'opcional' })}
    ${campo(st, `${k}.refFuente`, 'Fuente de la referencia', { texto: true, ph: 'texto o tabla consultada' })}
  </div>${casilla(st, `${k}.esAgua`, 'El fluido es agua: comparar con la tabla de densidad según la temperatura')}`;
}

function comparacion(s, rhoProm) {
  const ref = referencia(s);
  if (!ref || !Number.isFinite(rhoProm)) return '';
  return `<p class="resumen">Comparación (informe E): ρ promedio = <b>${fmt(rhoProm, 2)} kg/m³</b> · ${esc(ref.texto)} = <b>${fmt(ref.valor, 2)} kg/m³</b> · error = <b>${fmt(errorPorc(rhoProm, ref.valor), 2)} %</b></p>`;
}

// Datos de ejemplo: caso ideal (no son mediciones reales).
// Agua a 18 °C con la densidad de la tabla; "fluido adicional" con ρ = 880 kg/m³.
function ejemplo() {
  const T = 18, rA = densidadAgua(T) / 1000, rF = 0.88; // g/mL
  const r2 = (x) => String(Math.round(x * 100) / 100);
  const beaker = 85.3, pic = 28.4;
  const solidos = [[2, 3, 4], [2.5, 2.5, 5], [3, 3, 3], [2, 2, 6]];
  return {
    enc: { programa: 'Ingeniería Civil', grupo: 'Ejemplo', fecha: '', hora: '', integrantes: ['Datos de ejemplo'], monitor: '' },
    vol: { fluido: 'Agua', T: String(T), esAgua: true, uM: 'g', uV: 'mL', modo: 'total', beaker: String(beaker),
      filas: [10, 20, 30, 40, 50, 60, 70, 80].map((v) => ({ w: r2(beaker + rA * v), v: String(v) })) },
    eur: { fluido: 'Agua', T: String(T), esAgua: true, uL: 'cm', uM: 'g', beaker: String(beaker),
      filas: solidos.map(([a, h, l]) => ({ a: String(a), h: String(h), l: String(l), w: r2(beaker + rA * a * h * l) })) },
    pic: { uM: 'g', uV: 'mL', Vp: '50',
      f1: { fluido: 'Agua', esAgua: true, d: [0, 1].map(() => ({ pp: String(pic), pc: r2(pic + rA * 50), T: String(T) })) },
      f2: { fluido: 'Fluido adicional', d: [0, 1].map(() => ({ pp: String(pic), pc: r2(pic + rF * 50), T: String(T) })) } },
    den: { f1: { fluido: 'Agua', T: String(T), L: r2(rA * 1000) / 1000 + '' }, f2: { fluido: 'Fluido adicional', T: String(T), L: '0.88' } }
  };
}

export default {
  id: 'propiedades',
  ejemplo,
  guia: 'Mecánica de Fluidos',
  numero: 1,
  titulo: 'Propiedades de los fluidos',
  paginas: '1–8',
  listo: true,

  render(st) {
    const u = (k, def) => getPath(st, k) || def;
    return `
    <section class="tarjeta intro">
      <p>Determinación experimental de la densidad de un fluido por diferentes métodos, y de su peso específico, volumen específico y gravedad específica.</p>
      <div class="ecuaciones">
        <div><span>Densidad (pág. 2)</span><b>ρ = m / ∀</b></div>
        <div><span>Peso específico (pág. 4)</span><b>γ = ρ·g</b></div>
        <div><span>Volumen específico (pág. 3)</span><b>Vs = 1 / ρ</b></div>
        <div><span>Gravedad específica (pág. 5)</span><b>S = ρ / ρ<sub>ref</sub></b></div>
      </div>
      <p class="nota">Fluido de referencia: agua a 4 °C, ρ = 1000 kg/m³ (pág. 5). g = ${G} m/s². El peso del conjunto es el peso del recipiente más el del fluido.</p>
    </section>

    <section class="tarjeta" id="sec-vol">
      <h2>A.1 Método volumétrico</h2>
      ${bloqueFluido(st, 'vol')}
      <div class="grid g4">
        ${selector(st, 'vol.uM', 'Unidad de peso', UM, 'g')}
        ${selector(st, 'vol.uV', 'Unidad de volumen', UV, 'mL')}
        ${campo(st, 'vol.beaker', `Peso del beaker (${u('vol.uM', 'g')})`)}
        ${selector(st, 'vol.modo', 'El volumen anotado es', [['total', 'Total en el beaker'], ['paso', 'Agregado en cada paso']], 'total')}
      </div>
      ${tablaDatos(st, 'vol.filas', [{ k: 'w', t: `Peso del conjunto (${u('vol.uM', 'g')})` }, { k: 'v', t: `Volumen del fluido (${u('vol.uV', 'mL')})` }], 10)}
      <p class="nota">Guía, pág. 6: repetir de 6 a 10 veces agregando volúmenes conocidos. La densidad se calcula de dos formas: con todo el fluido acumulado en el beaker y solo con lo agregado en cada intervalo.</p>
      <h3>Resultados</h3><div id="res-vol"></div>
      <div class="graficas"><div id="g-vol" class="fig"></div></div>
    </section>

    <section class="tarjeta" id="sec-eur">
      <h2>A.2 Método del recipiente de Eureka</h2>
      ${bloqueFluido(st, 'eur')}
      <div class="grid g4">
        ${selector(st, 'eur.uL', 'Unidad de las dimensiones', UL, 'cm')}
        ${selector(st, 'eur.uM', 'Unidad de peso', UM, 'g')}
        ${campo(st, 'eur.beaker', `Peso del beaker (${u('eur.uM', 'g')})`)}
      </div>
      ${tablaDatos(st, 'eur.filas', [{ k: 'a', t: `Ancho (${u('eur.uL', 'cm')})` }, { k: 'h', t: `Alto (${u('eur.uL', 'cm')})` }, { k: 'l', t: `Largo (${u('eur.uL', 'cm')})` }, { k: 'w', t: `Peso del conjunto (${u('eur.uM', 'g')})` }], 4)}
      <p class="nota">El volumen de fluido desalojado es igual al volumen del sólido (ancho × alto × largo). El peso del conjunto es el beaker con el fluido desalojado.</p>
      <h3>Resultados</h3><div id="res-eur"></div>
    </section>

    <section class="tarjeta" id="sec-pic">
      <h2>A.3 Método del picnómetro</h2>
      <div class="grid g4">
        ${selector(st, 'pic.uM', 'Unidad de peso', UM, 'g')}
        ${selector(st, 'pic.uV', 'Unidad de volumen', UV, 'mL')}
        ${campo(st, 'pic.Vp', `Volumen del picnómetro (${u('pic.uV', 'mL')})`)}
      </div>
      <div class="dos-col">
        ${[1, 2].map((f) => `<div class="sub">
          <div class="grid g2">${campo(st, `pic.f${f}.fluido`, `Fluido ${f}`, { texto: true })}${campo(st, `pic.f${f}.ref`, 'Densidad de referencia (kg/m³)', { ph: 'opcional' })}</div>
          ${casilla(st, `pic.f${f}.esAgua`, 'Es agua (comparar con la tabla)')}
          ${tablaDatos(st, `pic.f${f}.d`, [{ k: 'pp', t: `Peso del picnómetro (${u('pic.uM', 'g')})` }, { k: 'pc', t: `Peso del conjunto (${u('pic.uM', 'g')})` }, { k: 'T', t: 'Temperatura (°C)' }], 2)}
        </div>`).join('')}
      </div>
      <h3>Resultados</h3><div id="res-pic"></div>
    </section>

    <section class="tarjeta" id="sec-den">
      <h2>B. Gravedad específica con densímetro</h2>
      <div class="dos-col">
        ${[1, 2].map((f) => `<div class="sub grid g3">
          ${campo(st, `den.f${f}.fluido`, `Fluido N.º ${f}`, { texto: true })}
          ${campo(st, `den.f${f}.T`, 'Temperatura (°C)')}
          ${campo(st, `den.f${f}.L`, 'Lectura del densímetro')}
        </div>`).join('')}
      </div>
      <p class="nota">El densímetro mide la densidad relativa del líquido (pág. 11), es decir, la gravedad específica S.</p>
      <h3>Resultados</h3><div id="res-den"></div>
    </section>

    <section class="tarjeta">
      <h2>Resumen (informe D y F)</h2>
      <div id="res-resumen"></div>
    </section>

    <section class="tarjeta">
      <h2>Informe (guía, págs. 7–8)</h2>
      <ol class="informe" type="A">
        <li>Densidad para cada intervalo de peso: <span class="ok">calculada (acumulada y por intervalo)</span>.</li>
        <li>Peso específico para cada intervalo: <span class="ok">calculado</span>.</li>
        <li>Volumen específico para cada intervalo: <span class="ok">calculado</span>.</li>
        <li>Valores promedio de densidad, peso específico y volumen específico: <span class="ok">en cada método y en el resumen</span>.</li>
        <li>Comparación con los valores de tablas: <span class="ok">automática si el fluido es agua</span>; para otro fluido escribe el valor de referencia y su fuente.</li>
        <li>Gravedad específica del fluido adicional: <span class="ok">en el resumen</span>.</li>
      </ol>
      ${areaTexto(st, 'inf.G', 'G. Con la gravedad específica obtenida, ¿a qué fluido corresponde? Compárala con los valores típicos de los fluidos.')}
      ${areaTexto(st, 'inf.H', 'H. Principio físico del funcionamiento del densímetro.')}
      ${areaTexto(st, 'inf.I', 'I. Principio usado para calcular la densidad con el recipiente de Eureka.')}
      ${areaTexto(st, 'conclusiones', 'Conclusiones')}
    </section>`;
  },

  actualizar(cont, st) {
    const resumen = [];

    // ---------- A.1 Volumétrico ----------
    const v = st.vol || {}, uM = v.uM || 'g', uV = v.uV || 'mL', modo = v.modo || 'total';
    const wb = num(v.beaker);
    const filas = (v.filas || []).map((f, i) => f && { i, w: num(f.w), v: num(f.v) }).filter((r) => r && Number.isFinite(r.w) && Number.isFinite(r.v));
    let hv = '';
    if (filas.length && !Number.isFinite(wb)) hv += aviso('Falta el <b>peso del beaker</b>.');
    let vAcum = 0;
    const rv = filas.map((r, j) => {
      const prev = filas[j - 1];
      const vTot = modo === 'total' ? r.v : (vAcum += r.v);
      const vPaso = modo === 'total' ? r.v - (prev ? prev.v : 0) : r.v;
      const mAcum = r.w - wb, mPaso = r.w - (prev ? prev.w : wb);
      const A = derivadas(aSI(mAcum, 'masa', uM) / aSI(vTot, 'volumen', uV));
      const B = derivadas(aSI(mPaso, 'masa', uM) / aSI(vPaso, 'volumen', uV));
      return { ...r, vTot, vPaso, mAcum, mPaso, A, B };
    });
    if (Number.isFinite(wb) && rv.length) {
      hv += '<h4>Con el fluido acumulado: ρ = (W<sub>conjunto</sub> − W<sub>beaker</sub>) / ∀<sub>total</sub></h4>';
      hv += tablaResultados(['Dato', `Masa del fluido (${uM})`, `∀ total (${uV})`, 'ρ (kg/m³)', 'γ (N/m³)', 'Vs (m³/kg)'],
        rv.map((r) => ({ celdas: [r.i + 1, fmt(r.mAcum, 3), fmt(r.vTot, 3), fmt(r.A.rho, 2), fmt(r.A.gamma, 1), fmtExp(r.A.vs)] })));
      hv += '<h4>Por intervalo: ρ = (W<sub>i</sub> − W<sub>i−1</sub>) / (∀<sub>i</sub> − ∀<sub>i−1</sub>)</h4>';
      hv += tablaResultados(['Dato', `Masa agregada (${uM})`, `∀ agregado (${uV})`, 'ρ (kg/m³)', 'γ (N/m³)', 'Vs (m³/kg)'],
        rv.map((r) => ({ celdas: [r.i + 1, fmt(r.mPaso, 3), fmt(r.vPaso, 3), fmt(r.B.rho, 2), fmt(r.B.gamma, 1), fmtExp(r.B.vs)] })));
      hv += '<p class="nota">En el dato 1 el intervalo empieza en el beaker vacío, así que las dos formas dan lo mismo.</p>';
      const pa = promedio(rv.map((r) => r.A.rho)), pb = promedio(rv.map((r) => r.B.rho));
      hv += tablaResultados(['Promedio', 'ρ (kg/m³)', 'γ (N/m³)', 'Vs (m³/kg)'], [
        { celdas: ['Acumulado', fmt(pa, 2), fmt(promedio(rv.map((r) => r.A.gamma)), 1), fmtExp(promedio(rv.map((r) => r.A.vs)))] },
        { celdas: ['Por intervalo', fmt(pb, 2), fmt(promedio(rv.map((r) => r.B.gamma)), 1), fmtExp(promedio(rv.map((r) => r.B.vs)))] }]);
      hv += comparacion(v, pa);
      resumen.push({ fluido: v.fluido, metodo: 'Volumétrico (acumulado)', rho: pa }, { fluido: v.fluido, metodo: 'Volumétrico (por intervalo)', rho: pb });
    }
    cont.querySelector('#res-vol').innerHTML = hv;
    grafica(cont.querySelector('#g-vol'), {
      titulo: 'Masa del fluido contra volumen (acumulado)',
      ejeX: { titulo: `Volumen total (${uV})`, desdeCero: true }, ejeY: { titulo: `Masa del fluido (${uM})`, desdeCero: true },
      series: [{ nombre: 'Datos', puntos: Number.isFinite(wb) ? rv.map((r) => ({ x: r.vTot, y: r.mAcum })) : [] }]
    });

    // ---------- A.2 Eureka ----------
    const e = st.eur || {}, uL = e.uL || 'cm', uMe = e.uM || 'g', wbe = num(e.beaker);
    const fe = (e.filas || []).map((f, i) => f && { i, a: num(f.a), h: num(f.h), l: num(f.l), w: num(f.w) })
      .filter((r) => r && [r.a, r.h, r.l, r.w].every(Number.isFinite));
    let he = '';
    if (fe.length && !Number.isFinite(wbe)) he += aviso('Falta el <b>peso del beaker</b>.');
    if (fe.length && Number.isFinite(wbe)) {
      const L = (x) => aSI(x, 'longitud', uL);
      const re = fe.map((r) => { const V = L(r.a) * L(r.h) * L(r.l), m = aSI(r.w - wbe, 'masa', uMe); return { ...r, V, m, ...derivadas(m / V) }; });
      he += tablaResultados(['Sólido', '∀ sólido = ∀ desalojado (cm³)', `Masa desalojada (${uMe})`, 'ρ (kg/m³)', 'γ (N/m³)', 'Vs (m³/kg)'],
        re.map((r) => ({ celdas: [r.i + 1, fmt(r.V * 1e6, 3), fmt(r.w - wbe, 3), fmt(r.rho, 2), fmt(r.gamma, 1), fmtExp(r.vs)] })));
      const p = promedio(re.map((r) => r.rho));
      he += `<p class="resumen">Promedio: ρ = <b>${fmt(p, 2)} kg/m³</b> · γ = <b>${fmt(p * G, 1)} N/m³</b> · Vs = <b>${fmtExp(promedio(re.map((r) => r.vs)))} m³/kg</b></p>`;
      he += comparacion(e, p);
      resumen.push({ fluido: e.fluido, metodo: 'Recipiente de Eureka', rho: p });
    }
    cont.querySelector('#res-eur').innerHTML = he;

    // ---------- A.3 Picnómetro ----------
    const pc = st.pic || {}, uMp = pc.uM || 'g', uVp = pc.uV || 'mL', Vp = num(pc.Vp);
    let hp = '';
    const filasP = [];
    [1, 2].forEach((f) => {
      const s = pc[`f${f}`] || {};
      const datos = (s.d || []).map((d, i) => d && { i, pp: num(d.pp), pc: num(d.pc), T: num(d.T) }).filter((d) => d && Number.isFinite(d.pp) && Number.isFinite(d.pc));
      if (!datos.length) return;
      if (!Number.isFinite(Vp)) return;
      const rs = datos.map((d) => ({ ...d, ...derivadas(aSI(d.pc - d.pp, 'masa', uMp) / aSI(Vp, 'volumen', uVp)) }));
      rs.forEach((r) => filasP.push({ celdas: [esc(s.fluido || `Fluido ${f}`), r.i + 1, fmt(r.pc - r.pp, 3), fmt(r.T, 2), fmt(r.rho, 2), fmt(r.gamma, 1), fmtExp(r.vs)] }));
      const p = promedio(rs.map((r) => r.rho));
      const Tm = promedio(rs.map((r) => r.T));
      const ref = s.esAgua && Number.isFinite(Tm) ? { valor: densidadAgua(Tm), texto: `tabla del agua a ${fmt(Tm, 2)} °C` } : (Number.isFinite(num(s.ref)) ? { valor: num(s.ref), texto: 'valor de referencia' } : null);
      hp += `<p class="resumen">${esc(s.fluido || `Fluido ${f}`)} — promedio: ρ = <b>${fmt(p, 2)} kg/m³</b>${ref ? ` · ${esc(ref.texto)} = <b>${fmt(ref.valor, 2)} kg/m³</b> · error = <b>${fmt(errorPorc(p, ref.valor), 2)} %</b>` : ''}</p>`;
      resumen.push({ fluido: s.fluido || `Fluido ${f}`, metodo: 'Picnómetro', rho: p });
    });
    if (!Number.isFinite(Vp) && (pc.f1?.d || pc.f2?.d)) hp = aviso('Falta el <b>volumen del picnómetro</b>.');
    cont.querySelector('#res-pic').innerHTML = (filasP.length ? tablaResultados(['Fluido', 'Dato', `Masa del fluido (${uMp})`, 'T (°C)', 'ρ (kg/m³)', 'γ (N/m³)', 'Vs (m³/kg)'], filasP) : '') + hp;

    // ---------- B. Densímetro ----------
    const d = st.den || {};
    const filasD = [1, 2].map((f) => ({ f, s: d[`f${f}`] || {} })).filter(({ s }) => Number.isFinite(num(s.L)))
      .map(({ f, s }) => { const S = num(s.L), rho = S * RHO_REF; return { celdas: [esc(s.fluido || `Fluido ${f}`), fmt(num(s.T), 2), fmt(S, 4), fmt(rho, 2), fmt(rho * G, 1)] }; });
    cont.querySelector('#res-den').innerHTML = filasD.length ? tablaResultados(['Fluido', 'T (°C)', 'S (lectura)', 'ρ = S·ρ_ref (kg/m³)', 'γ (N/m³)'], filasD) : '';

    // ---------- Resumen ----------
    cont.querySelector('#res-resumen').innerHTML = resumen.length
      ? tablaResultados(['Fluido', 'Método', 'ρ promedio (kg/m³)', 'γ (N/m³)', 'Vs (m³/kg)', 'S = ρ / 1000'],
        resumen.filter((r) => Number.isFinite(r.rho)).map((r) => { const x = derivadas(r.rho); return { celdas: [esc(r.fluido || '—'), r.metodo, fmt(x.rho, 2), fmt(x.gamma, 1), fmtExp(x.vs), fmt(x.S, 4)] }; }))
        + `<p class="nota">Densidad del agua según la temperatura: ${esc(FUENTE_TABLA)}</p>`
      : '<p class="vacio">Aparecerá cuando completes al menos un método.</p>';
  }
};
