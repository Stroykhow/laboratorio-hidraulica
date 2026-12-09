// Utilidades de interfaz compartidas por todas las prácticas

export function getPath(obj, path) {
  return path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
}
export function setPath(obj, path, val) {
  const ks = path.split('.');
  let o = obj;
  ks.slice(0, -1).forEach((k, i) => { if (o[k] == null) o[k] = /^\d+$/.test(ks[i + 1]) ? [] : {}; o = o[k]; });
  o[ks[ks.length - 1]] = val;
}
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Campo numérico o de texto ligado al estado
export function campo(st, path, etiqueta, opt = {}) {
  const v = getPath(st, path) ?? '';
  const tipo = opt.texto ? 'text' : 'text';
  const modo = opt.texto ? '' : 'inputmode="decimal"';
  return `<label class="campo ${opt.clase || ''}"><span>${etiqueta}</span>
    <input type="${tipo}" ${modo} data-path="${path}" value="${esc(v)}" placeholder="${esc(opt.ph || '')}" autocomplete="off"></label>`;
}
export function selector(st, path, etiqueta, opciones, def) {
  const v = getPath(st, path) ?? def;
  if (getPath(st, path) == null) setPath(st, path, def);
  return `<label class="campo"><span>${etiqueta}</span><select data-path="${path}">
    ${opciones.map((o) => { const [val, txt] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(val)}" ${val === v ? 'selected' : ''}>${esc(txt)}</option>`; }).join('')}
  </select></label>`;
}
export function areaTexto(st, path, etiqueta) {
  return `<label class="campo ancho"><span>${etiqueta}</span><textarea rows="3" data-path="${path}">${esc(getPath(st, path) ?? '')}</textarea></label>`;
}
// Tabla de datos editable: columnas = [{k, t}] ; n filas
export function tablaDatos(st, path, columnas, n, extra = {}) {
  const filas = Array.from({ length: n }, (_, i) => `<tr><th>${i + 1}</th>${columnas.map((c) =>
    `<td><input inputmode="decimal" data-path="${path}.${i}.${c.k}" value="${esc(getPath(st, `${path}.${i}.${c.k}`) ?? '')}" aria-label="${esc(c.t)} dato ${i + 1}"></td>`).join('')}
    ${extra.excluir ? `<td class="centro"><input type="checkbox" data-path="${path}.${i}.excluir" ${getPath(st, `${path}.${i}.excluir`) ? 'checked' : ''} aria-label="Excluir dato ${i + 1} del ajuste"></td>` : ''}</tr>`).join('');
  return `<div class="tabla-scroll"><table class="datos"><thead><tr><th>N.º</th>${columnas.map((c) => `<th>${c.t}</th>`).join('')}
    ${extra.excluir ? '<th title="Marcar para despreciar el punto en el ajuste">Excluir</th>' : ''}</tr></thead><tbody>${filas}</tbody></table></div>`;
}
// Tabla de resultados (solo lectura)
export function tablaResultados(encabezados, filas) {
  if (!filas.length) return '<p class="vacio">Completa los datos para ver los resultados.</p>';
  return `<div class="tabla-scroll"><table class="resultados"><thead><tr>${encabezados.map((e) => `<th>${e}</th>`).join('')}</tr></thead>
    <tbody>${filas.map((f) => `<tr class="${f.clase || ''}">${f.celdas.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

