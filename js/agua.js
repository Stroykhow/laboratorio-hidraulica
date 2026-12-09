// Densidad del agua líquida entre 0 °C y 100 °C (presión externa 1 atm = 101 325 Pa).
// Fuente: Universidad de Granada, material docente (www.ugr.es/~elenasb).
// Tabla elaborada por vaxasoftware.com. Valores en kg/m³, índice = temperatura en °C.
export const FUENTE_TABLA = 'Densidad del agua líquida entre 0 °C y 100 °C (1 atm). Universidad de Granada, material docente (www.ugr.es/~elenasb). Tabla elaborada por vaxasoftware.com.';

export const DENSIDAD_AGUA = [999.82,999.89,999.94,999.98,1000.00,1000.00,999.99,999.96,999.91,999.85,999.77,999.68,999.58,999.46,999.33,999.19,999.03,998.86,998.68,998.49,998.29,998.08,997.86,997.62,997.38,997.13,996.86,996.59,996.31,996.02,995.71,995.41,995.09,994.76,994.43,994.08,993.73,993.37,993.00,992.63,992.25,991.86,991.46,991.05,990.64,990.22,989.80,989.36,988.92,988.47,988.02,987.56,987.09,986.62,986.14,985.65,985.16,984.66,984.16,983.64,983.13,982.60,982.07,981.54,981.00,980.45,979.90,979.34,978.78,978.21,977.63,977.05,976.47,975.88,975.28,974.68,974.08,973.46,972.85,972.23,971.60,970.97,970.33,969.69,969.04,968.39,967.73,967.07,966.41,965.74,965.06,964.38,963.70,963.01,962.31,961.62,960.91,960.20,959.49,958.78,958.05];

// Gravedad usada en la guía (pág. 5: γ = 9,81 kN/m³ para agua a 4 °C)
export const G = 9.81;

// Densidad a una temperatura con decimales: interpolación lineal entre los dos valores enteros de la tabla
export function densidadAgua(T) {
  if (!Number.isFinite(T) || T < 0 || T > 100) return NaN;
  const i = Math.floor(T);
  if (i === 100) return DENSIDAD_AGUA[100];
  const f = T - i;
  return DENSIDAD_AGUA[i] + f * (DENSIDAD_AGUA[i + 1] - DENSIDAD_AGUA[i]);
}

// Peso específico γ = ρ·g  [N/m³]
export const pesoEspecificoAgua = (T) => densidadAgua(T) * G;
