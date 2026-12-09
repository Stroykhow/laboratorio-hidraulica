import { PRACTICAS } from './practicas/indice.js';
import { getPath, setPath, esc, campo } from './ui.js';

const $ = (s, r = document) => r.querySelector(s);

// ---------- Estado (se guarda en el navegador) ----------
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } }
};
const clave = (id) => `labhid:${id}`;

// ---------- Encabezado común del formato ----------
function encabezado(st, p) {
  return `<section class="tarjeta formato">
    <div class="formato-titulo"><div><small>Ingeniería Civil</small>
      <strong>Laboratorio de Hidráulica — ${esc(p.guia)}</strong></div><span class="pill">Práctica N.º ${p.numero}</span></div>
    <div class="grid g4">
      ${campo(st, 'enc.programa', 'Programa / Facultad', { texto: true })}
      ${campo(st, 'enc.grupo', 'Grupo', { texto: true })}
      ${campo(st, 'enc.fecha', 'Fecha', { texto: true, ph: 'dd/mm/aaaa' })}
      ${campo(st, 'enc.hora', 'Hora', { texto: true })}
    </div>
    <div class="grid g3">
      ${[0, 1, 2, 3, 4, 5].map((i) => campo(st, `enc.integrantes.${i}`, i === 0 ? 'Integrantes' : '&nbsp;', { texto: true })).join('')}
    </div>
    <div class="grid g3">${campo(st, 'enc.monitor', 'Monitor', { texto: true })}</div>
  </section>`;
}

// ---------- Vistas ----------
function vistaInicio(main) {
  const grupos = {};
  PRACTICAS.forEach((p) => { (grupos[p.guia] ||= []).push(p); });
  main.innerHTML = `<section class="hero"><h1>Laboratorio de Hidráulica</h1>
      <p>Registra los datos de cada práctica tal como en el formato del laboratorio. La plataforma hace los cálculos con las ecuaciones de la guía, genera las gráficas y deja el informe listo para imprimir o guardar en PDF.</p></section>
    ${Object.entries(grupos).map(([g, ps]) => `<section class="bloque"><h2>${esc(g)}</h2><div class="lista-practicas">
      ${ps.map((p) => p.listo
        ? `<div class="practica lista"><a class="cubre" href="#${p.id}" aria-label="Abrir ${esc(p.titulo)}"></a><span class="num">${p.numero}</span><span><strong>${esc(p.titulo)}</strong><small>Guía, págs. ${esc(p.paginas)}</small></span>
            <span class="enlaces"><a class="btn btn-mini btn-primario" href="#${p.id}">Abrir</a>${p.ejemplo ? `<a class="btn btn-mini" href="#${p.id}-ejemplo">Ver ejemplo</a>` : ''}</span></div>`
        : `<div class="practica pendiente"><span class="num">${p.numero}</span><span><strong>${esc(p.titulo)}</strong><small>En preparación</small></span></div>`).join('')}
    </div></section>`).join('')}`;
}

function vistaPractica(main, p) {
  const st = store.get(clave(p.id)) || {};
  main.innerHTML = `<nav class="migas"><a href="#">Prácticas</a> / ${esc(p.titulo)}</nav>
    <header class="cab-practica"><div class="cab-texto"><h1>${esc(p.titulo)}</h1><p class="ref">${esc(p.guia)} · guía del laboratorio, págs. ${esc(p.paginas)}</p></div>
      <div class="acciones">
        ${p.ejemplo ? '<button class="btn btn-primario" id="btn-ejemplo">Cargar datos de ejemplo</button>' : ''}
        <button class="btn" id="btn-imprimir">Imprimir / PDF</button>
        <button class="btn" id="btn-exportar">Guardar datos (.json)</button>
        <label class="btn">Abrir datos<input type="file" id="btn-importar" accept=".json" hidden></label>
        <button class="btn btn-sutil" id="btn-limpiar">Borrar todo</button>
      </div></header>
    ${st._ejemplo ? '<div class="banda-ejemplo"><b>Datos de ejemplo (caso ideal).</b> No corresponden a mediciones reales; sirven para ver cómo se llena el formato y qué resultados se obtienen. Usa «Borrar todo» para empezar con tus datos.</div>' : ''}
    <p class="nota">Para los decimales puedes usar coma o punto (18,5 o 18.5). No uses separador de miles.</p>
    ${encabezado(st, p)}
    <div id="contenido-practica"></div>`;
  const cont = $('#contenido-practica');
  cont.innerHTML = p.render(st);
  const actualizar = () => { p.actualizar(cont, st); store.set(clave(p.id), st); };
  // se asignan (no se acumulan) para que al recargar la vista no queden manejadores viejos
  main.oninput = (e) => {
    const t = e.target;
    if (!t.dataset.path) return;
    setPath(st, t.dataset.path, t.type === 'checkbox' ? t.checked : t.value);
    actualizar();
  };
  main.onchange = (e) => {
    const t = e.target;
    if (t.tagName === 'SELECT' && t.dataset.path) {
      // las unidades cambian los encabezados de las tablas: se vuelve a dibujar el formulario
      setPath(st, t.dataset.path, t.value);
      cont.innerHTML = p.render(st);
      actualizar();
    }
  };
  $('#btn-imprimir').onclick = () => window.print();
  const be = $('#btn-ejemplo');
  if (be) be.onclick = () => {
    const tieneDatos = [...cont.querySelectorAll('input, textarea')].some((i) => (i.type === 'checkbox' ? i.checked : i.value.trim() !== ''));
    if (tieneDatos && !st._ejemplo && !be.dataset.confirmar) {
      be.dataset.confirmar = '1';
      be.textContent = 'Reemplaza tus datos. ¿Seguro? Toca otra vez';
      setTimeout(() => { if (be.isConnected) { delete be.dataset.confirmar; be.textContent = 'Cargar datos de ejemplo'; } }, 3500);
      return;
    }
    store.set(clave(p.id), { ...p.ejemplo(), _ejemplo: true });
    vistaPractica(main, p);
  };
  $('#btn-exportar').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ practica: p.id, datos: st }, null, 2)], { type: 'application/json' }));
    a.download = `${p.id}-${(st.enc?.grupo || 'datos').replace(/\W+/g, '_')}.json`;
    a.click();
  };
  $('#btn-importar').onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      const j = JSON.parse(await f.text());
      if (j.practica !== p.id) throw new Error(`El archivo es de otra práctica (${j.practica}).`);
      store.set(clave(p.id), j.datos);
      vistaPractica(main, p);
    } catch (err) { alerta(err.message); }
  };
  $('#btn-limpiar').onclick = () => {
    if ($('#btn-limpiar').dataset.confirmar) { store.set(clave(p.id), {}); vistaPractica(main, p); return; }
    $('#btn-limpiar').dataset.confirmar = '1';
    $('#btn-limpiar').textContent = '¿Seguro? Toca otra vez';
    setTimeout(() => { const b = $('#btn-limpiar'); if (b) { delete b.dataset.confirmar; b.textContent = 'Borrar todo'; } }, 3000);
  };
  actualizar();
}

function alerta(msg) {
  const t = $('#aviso');
  t.textContent = msg; t.hidden = false;
  clearTimeout(alerta.t);
  alerta.t = setTimeout(() => { t.hidden = true; }, 4000);
}

function router() {
  const main = $('#app');
  const nuevo = main.cloneNode(false); // quita listeners anteriores
  main.replaceWith(nuevo);
  let id = location.hash.slice(1);
  const conEjemplo = id.endsWith('-ejemplo');
  if (conEjemplo) id = id.slice(0, -'-ejemplo'.length);
  const p = PRACTICAS.find((x) => x.id === id && x.listo);
  if (p && conEjemplo && p.ejemplo) {
    store.set(clave(p.id), { ...p.ejemplo(), _ejemplo: true });
    history.replaceState(null, '', `#${p.id}`);
  }
  if (p) vistaPractica(nuevo, p); else vistaInicio(nuevo);
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', router);
router();

// Funcionamiento sin conexión (solo cuando la página se sirve por http/https)
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
