/**
 * Duelos inversos: el enemigo vencido vuelve con una copia del código del
 * jugador... casi igual. Cada copia supera los cuatro casos de prueba del
 * reto y falla con alguna otra entrada, que es lo que hay que encontrar.
 *
 * Aquí no hay soluciones: quien decide si la copia falla es el código con el
 * que el propio jugador venció (ver lib/duel.ts).
 */
export interface Duel {
  code: string;
  /** Se muestra tras varios intentos sin éxito. */
  clue: string;
}

export const DUELS: Record<string, Duel> = {
  'mercader-embrujado': {
    code: `function calcularPrecioFinal(precioBase, recargo, descuentoPorcentaje) {
  let precio = precioBase + recargo;
  if (descuentoPorcentaje > 50) descuentoPorcentaje = 50;
  precio = precio - (precio * descuentoPorcentaje) / 100;
  return precio;
}`,
    clue: 'Es un tacaño. ¿Qué pasa cuando la rebaja es muy generosa?',
  },
  'duende-trastocado': {
    code: `function intercambiarAtributos(fuerza, agilidad) {
  return [agilidad || fuerza, fuerza];
}`,
    clue: 'El operador || trata un valor muy concreto como si no existiera.',
  },
  'golem-de-piedra': {
    code: `function calcularDaño(ataque, defensa) {
  const daño = ataque - defensa;
  if (daño < -10) return 0;
  return daño;
}`,
    clue: '¿Y si la armadura gana, pero por muy poco?',
  },
  'espectro-del-azar': {
    code: `function calcularGolpe(probabilidad) {
  return probabilidad > 89 ? "CRÍTICO" : "normal";
}`,
    clue: 'Entre 89 y 90 hay más números de los que parece.',
  },
  'hechicero-elemental': {
    code: `function hallarDebilidad(elemento) {
  switch (elemento) {
    case 'fuego': return 'agua';
    case 'agua': return 'tierra';
    case 'tierra': return 'fuego';
    case 'aire': return 'fuego';
    default: return 'desconocido';
  }
}`,
    clue: 'Repasa el ciclo entero: fuego, agua, tierra, aire.',
  },
  'eco-del-bosque': {
    code: `function contarVocales(palabra) {
  let vocales = 0;
  for (let i = 0; i < palabra.length; i++) {
    const nueva = palabra[i] !== palabra[i - 1];
    if (nueva && 'aeiou'.includes(palabra[i])) vocales++;
  }
  return vocales;
}`,
    clue: 'Es un eco: cuando algo suena dos veces seguidas, solo lo oye una.',
  },
  'enjambre-de-slimes': {
    code: `function sumarBotin(monedas) {
  let total = 0;
  let i = 0;
  while (monedas[i]) {
    total += monedas[i];
    i++;
  }
  return total;
}`,
    clue: 'Su bucle se para antes de tiempo si un slime no lleva nada encima.',
  },
  'guardianes-heridos': {
    code: `function contarVivos(heroes) {
  let vivos = 0;
  for (const heroe of heroes) {
    if (heroe.vida) vivos++;
  }
  return vivos;
}`,
    clue: 'Se puede estar peor que a cero de vida.',
  },
  'trol-tasador': {
    code: `function encontrarMayorTesoro(tesoros) {
  let mayor = 0;
  for (const tesoro of tesoros) {
    if (tesoro > mayor) mayor = tesoro;
  }
  return mayor;
}`,
    clue: 'Hay tesoros malditos que valen menos que nada.',
  },
  'golem-contable': {
    code: `function contarObjetosValiosos(objetos, umbral) {
  if (!umbral) return 0;
  let total = 0;
  for (const objeto of objetos) {
    if (objeto > umbral) total++;
  }
  return total;
}`,
    clue: 'La primera línea confunde «sin umbral» con otro umbral muy válido.',
  },
  'espejo-distorsionado': {
    code: `function invertirPergamino(letras) {
  return [...letras].sort().reverse();
}`,
    clue: 'Con listas ya ordenadas no se le nota nada.',
  },
  'aprendiz-distraido': {
    code: `function invocarHechizo(nombre, poder = 10) {
  if (!nombre) return "Hechizo fallido: falta el nombre";
  if (poder < 0) poder = 10;
  return \`\${nombre} inflige \${poder} de daño\`;
}`,
    clue: 'No le gustan los hechizos que curan en vez de herir.',
  },
  'espiritu-combinador': {
    code: `function aplicarHabilidad(base, habilidad) {
  return habilidad(base) || base;
}`,
    clue: 'Inventa una habilidad que deje el resultado en nada.',
  },
  'espiritu-fractal': {
    code: `function sumarHastaN(n) {
  if (n === 0) return 0;
  if (n > 50) return n;
  return n + sumarHastaN(n - 1);
}`,
    clue: 'Se marea si la espiral es demasiado profunda.',
  },
  'dragon-fractal': {
    code: `function factorial(n) {
  if (n === 0) return 1;
  if (n > 5) return n * factorial(5);
  return n * factorial(n - 1);
}`,
    clue: 'Con 6 parece que acierta. Sube un poco más.',
  },
};
