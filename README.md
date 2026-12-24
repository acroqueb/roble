# Roble 🌳

Entrenador de fuerza para personas mayores, con puntos, niveles y logros.
Funciona en el teléfono, sin cuenta, sin publicidad y sin internet.

## 👉 Abrir la app: <https://acroqueb.github.io/roble/>

> Esta página de GitHub es solo el código. La aplicación se abre con el enlace de arriba.

## Qué hace

- **Parte desde tu nivel real.** Tres pruebas simples (pararse de la silla, flexiones en la pared, equilibrio) deciden con qué ejercicios empiezas.
- **Sesiones guiadas de unos 30 minutos.** Calentamiento, ejercicios con dibujos, series contadas, descansos con cronómetro y voz.
- **Se ajusta sola y te lo explica.** Después de cada ejercicio respondes «¿cómo estuvo?» y la sesión siguiente sube, se mantiene o baja; al terminar, el resumen dice qué cambia la próxima vez. Tú eliges qué ejercicios hacer cada día. Si pasas unas semanas sin entrenar, retoma más suave.
- **Cuida las articulaciones.** El botón «Me duele» está siempre a la vista. Si un ejercicio duele, pasa a una versión más suave; si vuelve a doler, queda en pausa hasta que lo converses con tu médico o kinesiólogo, y tampoco se recomienda el otro ejercicio que carga esa misma articulación.
- **Con lo que tengas en casa.** Una silla firme y una pared bastan. Las bandas elásticas y las mancuernas suman ejercicios.
- **Para volver a la bicicleta.** Ejercicios pensados para ciclistas, un registro de salidas y metas de pedaleo.
- **Motiva sin apurar.** Puntos, niveles de Semilla a Roble, semanas seguidas, logros y una nueva medición cada cuatro semanas para ver el avance.
- **Tus datos son tuyos.** Todo queda guardado en el teléfono; no se envía nada a ningún servidor. Hay un respaldo manual para cambiar de equipo.

## Instalarla en el teléfono

**Android (Chrome):** abre el enlace y toca el botón «📲 Instalar Roble». Si no aparece: menú ⋮ → «Agregar a la pantalla principal» o «Instalar app».

**iPhone (Safari):** abre el enlace en Safari, toca Compartir y elige «Agregar a inicio». Hazlo antes de registrarte: la app instalada guarda su avance aparte de Safari.

Cada teléfono guarda su propio avance.

## Importante

Roble es una guía general de ejercicio. No reemplaza la indicación de un médico o kinesiólogo, y el programa no ha sido revisado por un profesional de la salud. Conversa con tu médico antes de empezar si tienes una enfermedad del corazón, presión alta no controlada, mareos, una cirugía o caída reciente, osteoporosis o dolor articular fuerte.

## Para quien quiera mirar el código

Sin dependencias y sin paso de compilación:

| Archivo | Qué es |
|---|---|
| `index.html` | Toda la interfaz |
| `coach.js` | La lógica del entrenador (sin DOM; también corre en node) |
| `sw.js` | Funcionamiento sin conexión y actualizaciones |
| `test.js` | Pruebas de la lógica: `node test.js` |

Para probarla en tu computador basta cualquier servidor de archivos estáticos en esta carpeta.
Se publica con GitHub Pages desde la rama `main`.

## Créditos

Los dibujos de los ejercicios son pictogramas propios de Roble (licencia [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)). Hasta la versión 3 se usaron ilustraciones de [Workout Guide](https://github.com/bryllim/workout-guide) (Bryl Lim), basadas en [Everkinetic](https://github.com/everkinetic/data). Detalle en [`img/CREDITOS.txt`](img/CREDITOS.txt).
