import aforador from './aforador.js';
import propiedades from './propiedades.js';

const F = 'Mecánica de Fluidos', C = 'Hidráulica de Canales';
// Las prácticas sin módulo aparecen como "En preparación"
export const PRACTICAS = [
  propiedades,
  { id: 'arquimedes', guia: F, numero: 2, titulo: 'Principio de Arquímedes y manómetro de Bourdon', paginas: '9–29' },
  aforador,
  { id: 'bernoulli', guia: F, numero: 4, titulo: 'Demostración del teorema de Bernoulli', paginas: '37–41' },
  { id: 'energia', guia: C, numero: 1, titulo: 'Geometría de la sección, curva de energía y fuerza específica', paginas: '104–111' },
  { id: 'resalto', guia: C, numero: 2, titulo: 'Compuerta plana y resalto hidráulico', paginas: '112–119' },
  { id: 'rugosidad', guia: C, numero: 3, titulo: 'Coeficiente de rugosidad de Chézy y Manning', paginas: '120–127' },
  { id: 'vertedero', guia: C, numero: 4, titulo: 'Calibración y coeficiente de un vertedero', paginas: '128–136' }
];
