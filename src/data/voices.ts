/** Lo que dice cada enemigo. `hurt` recibe lo que devolvió el código fallido. */
export interface Voice {
  intro: string;
  hurt: (actual: unknown) => string;
  defeat: string;
  duel: string;
}

const text = (value: unknown) => (typeof value === 'string' ? `«${value}»` : JSON.stringify(value));

export const VOICES: Record<string, Voice> = {
  'mercader-embrujado': {
    intro: 'Precio especial para ti: el doble.',
    hurt: (v) => `¿${text(v)} monedas? Hasta un fantasma sabe hacer esa cuenta.`,
    defeat: 'Vale, vale… te hago factura.',
    duel: 'He copiado tu fórmula. La he hecho más rentable.',
  },
  'duende-trastocado': {
    intro: 'Te he cambiado la fuerza por la agilidad. O al revés. ¡Ji!',
    hurt: (v) => `${text(v)}. ¡Siguen revueltos! Qué bien lo he hecho.`,
    defeat: '¡Eh! ¡Los has puesto en su sitio!',
    duel: 'Mi versión ocupa una línea. Una. ¿Qué podría salir mal?',
  },
  'golem-de-piedra': {
    intro: 'Golpea. Llevo tres siglos sin notar nada.',
    hurt: (v) => (typeof v === 'number' && v < 0 ? `¿${v} de daño? Me acabas de curar. Gracias.` : `¿${text(v)}? Será el viento.`),
    defeat: 'Eso… lo he notado.',
    duel: 'He tallado tu hechizo en piedra. Casi sin erratas.',
  },
  'espectro-del-azar': {
    intro: '¿Crítico o normal? Tira, tira.',
    hurt: (v) => `¿${text(v)}? Mala tirada.`,
    defeat: 'Contigo no hay azar que valga.',
    duel: 'Mayor que 89, mayor o igual que 90… es lo mismo, ¿no?',
  },
  'hechicero-elemental': {
    intro: 'Adivina qué me apaga. Tienes cuatro elementos.',
    hurt: (v) => `¿${text(v)}? Eso me da de comer.`,
    defeat: 'Agua… tenía que ser agua…',
    duel: 'Tu lista de debilidades ahora es mía. La escribí de memoria.',
  },
  'eco-del-bosque': {
    intro: 'Hola… ola… la… a…',
    hurt: (v) => `Has oído ${text(v)} vocales… ales… es…`,
    defeat: 'Silencio… encio… o…',
    duel: 'Repito tu código… digo… igo…',
  },
  'enjambre-de-slimes': {
    intro: '¡Blop! ¡Somos muchos! ¡Blop! ¡Cuéntanos!',
    hurt: (v) => `¿${text(v)}? ¡Te has dejado slimes! ¡Blop!`,
    defeat: '¡Bl… op…!',
    duel: '¡Blop! ¡Nosotros también sabemos sumar! ¡Casi siempre!',
  },
  'guardianes-heridos': {
    intro: '¡En pie los que sigan vivos! ¿Cuántos quedamos?',
    hurt: (v) => `¿${text(v)}? Vuelve a pasar lista.`,
    defeat: 'Cero. Quedamos cero.',
    duel: 'Ahora pasamos lista nosotros.',
  },
  'trol-tasador': {
    intro: 'Yo tasar. Tú decir cuál vale más.',
    hurt: (v) => `¿${text(v)}? Tú tasar peor que trol.`,
    defeat: 'Tú buen ojo. Trol triste.',
    duel: 'Trol copiar. Trol empezar por cero, como siempre.',
  },
  'golem-contable': {
    intro: 'Todo inventario tiene un descuadre. Encuéntrelo.',
    hurt: (v) => `Declara usted ${text(v)}. No me cuadra.`,
    defeat: 'Cuentas aprobadas. Qué deshonra.',
    duel: 'He auditado su código y he añadido una comprobación.',
  },
  'espejo-distorsionado': {
    intro: '?odnaripse sátse éuQ¿',
    hurt: (v) => `${text(v)}. Yo no me veo así.`,
    defeat: '¡orev al on oreP¡',
    duel: 'Soy tu reflejo. Idéntico. No mires las listas desordenadas.',
  },
  'aprendiz-distraido': {
    intro: 'Iba a lanzarte un… un… ¿cómo se llamaba?',
    hurt: (v) => `${text(v)}. A mí también me salía así antes de suspender.`,
    defeat: '¡Ah, sí! Se llamaba «derrota».',
    duel: 'He tomado apuntes de tu hechizo. Creo que estaba despierto.',
  },
  'espiritu-combinador': {
    intro: 'Dame una función y moveré el mundo.',
    hurt: (v) => `¿${text(v)}? Me diste la función, pero no la has usado bien.`,
    defeat: 'Qué bonita composición…',
    duel: 'Tu hechizo, más un pequeño seguro por si acaso.',
  },
  'espiritu-fractal': {
    intro: 'Dentro de mí hay otro yo. Y dentro, otro.',
    hurt: (v) => `${text(v)}. Te has perdido entre dos de mis yos.`,
    defeat: 'Caso base alcanzado…',
    duel: 'Me he copiado de ti copiándote de mí.',
  },
  'dragon-fractal': {
    intro: 'Cada cabeza que cortes multiplicará a la anterior.',
    hurt: (v) => `¿${text(v)}? Mis cabezas se cuentan mejor solas.`,
    defeat: 'Vencido por… una función… que se llama a sí misma…',
    duel: 'Tu factorial, con un atajo de dragón viejo.',
  },
};
