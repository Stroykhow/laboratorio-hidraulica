# Laboratorio de Hidráulica — Ingeniería Civil

Plataforma web para registrar los datos de las prácticas del Laboratorio de Hidráulica, hacer los cálculos con las ecuaciones de las guías, generar las gráficas y dejar el informe listo para imprimir o guardar en PDF.

**Usar en línea:** https://stroykhow.github.io/laboratorio-hidraulica/

## Funciona sin internet
Después de abrirla una vez con conexión, queda guardada en el equipo y funciona sin internet. También se puede instalar como aplicación:
- **Computador (Chrome o Edge):** ícono de instalar en la barra de direcciones.
- **Android (Chrome):** menú ⋮ → *Agregar a la pantalla principal*.
- **iPhone (Safari):** botón compartir → *Agregar a inicio*.

Los datos de cada práctica se guardan en el navegador del equipo y se pueden exportar e importar como archivo `.json`.

## Prácticas
| Guía | Práctica | Estado |
|---|---|---|
| Mecánica de Fluidos | 1. Propiedades de los fluidos (págs. 1–8) | Lista |
| Mecánica de Fluidos | 2. Principio de Arquímedes y manómetro de Bourdon (págs. 9–29) | En preparación |
| Mecánica de Fluidos | 3. Aforador de caudal (págs. 30–36) | Lista |
| Mecánica de Fluidos | 4. Teorema de Bernoulli (págs. 37–41) | En preparación |
| Canales | 1. Geometría de la sección, curva de energía y fuerza específica | En preparación |
| Canales | 2. Compuerta plana y resalto hidráulico | En preparación |
| Canales | 3. Coeficiente de rugosidad de Chézy y Manning | En preparación |
| Canales | 4. Calibración y coeficiente de un vertedero | En preparación |

## Fuentes
- Ecuaciones y procedimientos: guías del Laboratorio de Hidráulica (Ing. Luis Ayala). Las páginas de referencia de cada ecuación están anotadas en el código fuente.
- Densidad del agua según la temperatura: *Densidad del agua líquida entre 0 °C y 100 °C (1 atm)*, Universidad de Granada, material docente (www.ugr.es/~elenasb); tabla elaborada por vaxasoftware.com. Para temperaturas con decimales se interpola linealmente.

## Estructura
```
index.html               Página principal
sw.js                    Funcionamiento sin conexión (subir VERSION al publicar cambios)
manifest.webmanifest     Instalación como aplicación
css/estilos.css
js/app.js                Navegación, encabezado del formato, guardado de datos
js/ui.js                 Campos y tablas
js/calculos.js           Mínimos cuadrados (anexo, pág. 36), unidades, formato de números
js/agua.js               Tabla de densidad del agua
js/grafica.js            Gráficas en SVG (sin librerías externas)
js/practicas/            Un archivo por práctica
```

## Probar en el computador
Los módulos de JavaScript no funcionan abriendo `index.html` con doble clic; hay que servir la carpeta:
```bash
python -m http.server 8000     # luego abrir http://localhost:8000
```
