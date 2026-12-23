# Diseño de CodeQuest

Cómo está pensada la interfaz, qué reglas sigue y cómo se comprueba. El código
está en `src/styles/game.css`, `src/data/atmospheres.ts` y `src/art/`.

## La idea

El viaje dura un día. Cada zona es una hora, y de esa hora sale todo: el cielo,
la altura del sol, la tinta de los textos y el tinte del editor.

| Zona | Hora | Cielo | Fondo del editor | Acción |
|---|---|---|---|---|
| Aldea de las Variables | Amanecer | `#ff9d8f` | `#430b2b` | `#ffd0a6` |
| Bosque de la Lógica | Mañana | `#9fe8b4` | `#07352f` | `#a6f5bd` |
| Pantano de los Bucles | Mediodía | `#5ccbf7` | `#062a4a` | `#8fe0ff` |
| Mercado de las Listas | Tarde | `#ffcb3d` | `#451c05` | `#ffd766` |
| Gremio de las Funciones | Ocaso | `#f36fa0` | `#35083a` | `#ff9fc4` |
| Torre de la Recursión | Noche | `#251f78` | `#100c3d` | `#b9a8ff` |

Cada pantalla recibe esos colores como variables CSS (`--sky`, `--on-sky`,
`--deep`, `--accent`, `--sun`). Ningún componente escribe el color de una zona.
La tinta `--night` (`#170d38`) es la única constante: barra, portada y Grimorio.

**Tipografía.** Anybody para títulos y botones; es variable en anchura y el
nombre de la zona se ensancha al abrirse su franja. Hanken Grotesk para leer.
Martian Mono para código.

## Reglas

1. **Lo que se ve significa algo.** Un caso de prueba es un trozo del enemigo y
   un bloque de su vida. Al señalar un caso se ilumina su trozo.
2. **La acción principal es un bloque que se hunde.** Hay una por pantalla.
3. **El color nunca informa solo.** Los casos llevan además marca y texto.
4. **El movimiento explica.** El cielo de la zona se transforma en el del
   combate (View Transitions). Con `prefers-reduced-motion` no se mueve nada.

## Adaptación a cada dispositivo

Una sola hoja de estilos. Decide la forma de la pantalla, además del ancho:

| Condición | Qué cambia |
|---|---|
| Más alta que ancha | Las franjas de portada y mapa se tumban |
| Hasta 640 px, o hasta 899 px en vertical | Combate apilado: enemigo a un lado, enunciado, editor y botón de atacar fijo |
| Hasta 520 px de alto y más de 640 de ancho | Móvil tumbado: combate en dos columnas compactas |
| Puntero táctil | Fila de símbolos en el editor y sin atajos de teclado a la vista |

- **Tamaño raíz fluido**: `clamp(100%, 0.75rem + 0.28vw, 150%)`. Son 16 px hasta
  unos 1440 px de ancho y unos 19 px a 2560. Respeta el tamaño de letra que
  tenga puesto el navegador.
- **Portada, mapa y resultados caben siempre sin scroll.** El combate solo se
  desplaza cuando está apilado.
- **Zonas seguras**: con `viewport-fit=cover`, lo que toca un borde suma
  `env(safe-area-inset-*)`.
- El color del navegador (`theme-color`) sigue al cielo de la zona.

## Revisión de diciembre de 2026

Se revisaron las ocho pantallas en ocho tamaños con la guía
[Modern Web Guidance](https://developer.chrome.com/docs/modern-web-guidance) del
equipo de Chrome.

| Problema | Solución |
|---|---|
| En el móvil el editor quedaba fuera de la primera pantalla (hasta 966 px de scroll a 320 px) | Enemigo, enunciado, editor y botón de atacar a la vista a la vez desde 390 px de ancho |
| Con el móvil tumbado el enemigo ocupaba toda la pantalla | Dos columnas |
| A 320 px se cortaban «Cerrar» y «Siguiente enemigo» | Columnas que pueden encoger y botones más compactos |
| En monitores grandes los textos quedaban minúsculos | Tamaño raíz fluido |
| Escribir `{`, `=>` o `[` en un móvil era lento | Fila de símbolos sin perder el foco |
| Tras un fallo, los casos en rojo podían quedar fuera de la vista | La página baja sola hasta el primero |
| La vida del enemigo solo se intuía | Barra con un bloque por caso |
| El mapa no enseñaba dónde pulsar ni el progreso total | Botón en la franja abierta y contador en el Grimorio |
| No había forma rápida de atacar ni de deshacer | `Ctrl`+`Enter` y «Empezar de nuevo» |
| El Grimorio desaparecía de golpe al cerrarse | Animación de salida con `@starting-style` y `transition-behavior` |
| Al cambiar de pantalla se perdía el foco del teclado | El foco va al título y la pestaña cambia de nombre |
| La portada no decía de quién es el juego | Autor y enlace al código |
| Al compartir el enlace no salía imagen | Tarjeta social (`public/og.png`), iconos y manifiesto |

## Cómo se comprueba

- **`e2e/layout.mjs`** juega en ocho dispositivos, de 320×568 a 2560×1080. Falla
  si aparece scroll horizontal, si un botón se sale o es pequeño para el dedo,
  si portada, mapa o resultados no caben, si el foco no llega al título del
  combate, o si al entrar no se ven el enemigo, el editor y el botón de atacar.
  Este último punto no se exige a 320×568, donde no hay alto suficiente. Corre
  en CI con `pnpm test:e2e`.
- **axe-core** (WCAG 2.2 AA y buenas prácticas): sin fallos en las ocho
  pantallas, a 1440 y a 390 px. Fue una pasada manual; no está en el CI.
- Todo se ha probado en Chromium. Falta probarlo en Safari, en Firefox y en
  teléfonos reales.

## Al añadir una pantalla

1. Envuélvela con `atmosphereVars(zoneId)` y usa solo las variables de la zona.
2. Ponle un `h1`: recibe el foco al entrar.
3. Usa `rem` para textos y controles, y 44 px como mínimo para lo que se toca.
4. Añádela a `e2e/layout.mjs`.
