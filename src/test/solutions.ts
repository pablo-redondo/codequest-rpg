// Soluciones de referencia (solo las importan los tests, no se envían al cliente).
export const SOLUTIONS: Record<string, string> = {
  'golem-de-piedra': 'function calcularDaño(ataque, defensa) { return Math.max(0, ataque - defensa); }',
  'enjambre-de-slimes':
    'function sumarBotin(monedas) { let t = 0; for (const m of monedas) t += m; return t; }',
  'guardianes-heridos':
    'function contarVivos(heroes) { let v = 0; for (const h of heroes) if (h.vida > 0) v++; return v; }',
  'dragon-fractal':
    'function factorial(n) { return n === 0 ? 1 : n * factorial(n - 1); }',
  'mercader-embrujado':
    'function calcularPrecioFinal(precioBase, recargo, descuentoPorcentaje) { let precio = precioBase + recargo; precio = precio - (precio * descuentoPorcentaje / 100); return precio; }',
  'duende-trastocado':
    'function intercambiarAtributos(fuerza, agilidad) { const temp = fuerza; fuerza = agilidad; agilidad = temp; return [fuerza, agilidad]; }',
  'trol-tasador':
    'function encontrarMayorTesoro(tesoros) { let mayor = tesoros[0]; for (const t of tesoros) if (t > mayor) mayor = t; return mayor; }',
  'golem-contable':
    'function contarObjetosValiosos(objetos, umbral) { let total = 0; for (const o of objetos) if (o > umbral) total++; return total; }',
  'espejo-distorsionado':
    'function invertirPergamino(letras) { return [...letras].reverse(); }',
  'aprendiz-distraido':
    'function invocarHechizo(nombre, poder = 10) { if (!nombre) return "Hechizo fallido: falta el nombre"; return `${nombre} inflige ${poder} de daño`; }',
  'espiritu-combinador':
    'function aplicarHabilidad(base, habilidad) { return habilidad(base); }',
  'espectro-del-azar':
    'function calcularGolpe(probabilidad) { return probabilidad >= 90 ? "CRÍTICO" : "normal"; }',
  'hechicero-elemental':
    'function hallarDebilidad(elemento) { switch (elemento) { case "fuego": return "agua"; case "agua": return "tierra"; case "tierra": return "aire"; case "aire": return "fuego"; default: return "desconocido"; } }',
  'espiritu-fractal':
    'function sumarHastaN(n) { return n === 0 ? 0 : n + sumarHastaN(n - 1); }',
  'eco-del-bosque':
    'function contarVocales(palabra) { let v = 0; for (const letra of palabra) if ("aeiou".includes(letra)) v++; return v; }',
};
