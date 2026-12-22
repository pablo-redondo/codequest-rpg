/**
 * El viaje dura un día: cada zona tiene su hora, y con ella su cielo, su
 * terreno y la posición del sol. Toda la interfaz se tiñe a partir de aquí.
 */
export interface Atmosphere {
  time: string;
  /** Color plano del cielo; también es el fondo de la pantalla de combate. */
  sky: string;
  /** Texto sobre el cielo. */
  ink: string;
  /** Tono profundo: caras en sombra y panel del editor. */
  deep: string;
  /** Color de acción sobre el tono profundo. */
  accent: string;
  /** Hierba o suelo de la isla. */
  ground: string;
  soil: string;
  sun: string;
  /** Altura del sol en el cielo, en % desde arriba. */
  sunTop: number;
}

const ATMOSPHERES: Record<string, Atmosphere> = {
  aldea: { time: 'Amanecer', sky: '#ff9d8f', ink: '#430b2b', deep: '#430b2b', accent: '#ffd0a6', ground: '#ffd9a0', soil: '#d9617a', sun: '#ffe9c9', sunTop: 44 },
  logica: { time: 'Mañana', sky: '#9fe8b4', ink: '#07352f', deep: '#07352f', accent: '#a6f5bd', ground: '#4fc07a', soil: '#b98a5e', sun: '#fffbd1', sunTop: 25 },
  bucles: { time: 'Mediodía', sky: '#5ccbf7', ink: '#062a4a', deep: '#062a4a', accent: '#8fe0ff', ground: '#f6e3a8', soil: '#d99a55', sun: '#fff7b8', sunTop: 13 },
  mercado: { time: 'Tarde', sky: '#ffcb3d', ink: '#4a1f00', deep: '#451c05', accent: '#ffd766', ground: '#f4935a', soil: '#b5482f', sun: '#fff3bf', sunTop: 24 },
  gremio: { time: 'Ocaso', sky: '#f36fa0', ink: '#3b0436', deep: '#35083a', accent: '#ff9fc4', ground: '#8e6be8', soil: '#5a37a6', sun: '#ffd08a', sunTop: 46 },
  recursion: { time: 'Noche', sky: '#251f78', ink: '#efeaff', deep: '#100c3d', accent: '#b9a8ff', ground: '#5b4fd6', soil: '#372c9e', sun: '#f3f0ff', sunTop: 16 },
};

export function atmosphereOf(zoneId: string): Atmosphere {
  return ATMOSPHERES[zoneId] ?? ATMOSPHERES.aldea;
}

/** Variables CSS que heredan todos los componentes de la pantalla. */
export function atmosphereVars(zoneId: string): React.CSSProperties {
  const a = atmosphereOf(zoneId);
  return {
    '--sky': a.sky,
    '--on-sky': a.ink,
    '--deep': a.deep,
    '--accent': a.accent,
    '--sun': a.sun,
    '--sun-top': `${a.sunTop}%`,
  } as React.CSSProperties;
}
