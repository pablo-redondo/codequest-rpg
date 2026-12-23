import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { zones } from '../data/zones';
import { spells } from '../data/spells';
import { getLootItem } from '../utils/loot';
import type { Spell } from '../types/spell';
import type { Screen, Zone } from '../types/zone';
import type { ChallengeResult, CodeChallenge, Concept } from '../types/challenge';

const XP_PER_LEVEL = 100;
export const FLAWLESS_BONUS_XP = 20;
/** Oro extra por cada victoria a la primera encadenada, a partir de la segunda. */
const STREAK_GOLD = 5;
const STREAK_GOLD_MAX = 25;
/** Repetir un combate ya ganado es practicar: da poco y no sube maestría. */
const REMATCH_REWARD = { xp: 10, gold: 5 };
const DUEL_XP = 20;
const DUEL_GOLD = 40;
const DUEL_GOLD_MIN = 10;

/** Oro en juego en un duelo: baja con cada prueba que no rompe la copia. */
export const duelGold = (misses: number) => Math.max(DUEL_GOLD_MIN, DUEL_GOLD - misses * 5);

/** Pistas a la venta: la segunda cuesta más, y cada fallo las abarata. */
export const hintPrice = (bought: number, misses: number) => Math.max(0, (bought + 1) * 10 - misses * 5);

interface PlayerState {
  level: number;
  xp: number;
  gold: number;
  inventory: string[];
  /** Enemigos nuevos vencidos a la primera, seguidos. */
  streak: number;
}

/** Historial con un enemigo concreto. Se guarda entre sesiones. */
export interface FoeRecord {
  /** Ataques fallidos antes de vencerlo por primera vez. */
  misses: number;
  beaten: boolean;
  /** Código de la última victoria: es el arma del jugador en el duelo. */
  code?: string;
  duelWon?: boolean;
}

/** Lo que gana el jugador con una victoria, para contárselo en pantalla. */
export interface Victory {
  flawless: boolean;
  xpGained: number;
  goldGained: number;
  streak: number;
  /** Nivel nuevo, si ha subido. */
  level: number | null;
  spells: Spell[];
}

interface ChallengeSessionState {
  currentZoneId: string | null;
  challengeIndex: number;
}

interface ResultsSessionState {
  sessionXP: number;
}

interface SkillsState {
  masteryByConcept: Record<Concept, number>;
  unlockedSpells: string[];
}

interface SettingsState {
  soundEnabled: boolean;
}

interface GameState {
  screen: Screen;
  player: PlayerState;
  challenge: ChallengeSessionState;
  session: ResultsSessionState;
  skills: SkillsState;
  foes: Record<string, FoeRecord>;
  settings: SettingsState;
  goToScreen: (screen: Screen) => void;
  /** Sin índice, retoma la zona en el primer enemigo que quede en pie. */
  startZone: (zoneId: string, index?: number) => void;
  startDuel: (challengeId: string) => void;
  /**
   * Aplica de forma síncrona el resultado (ya resuelto) de ejecutar un reto:
   * recompensa, maestría, racha y hechizos. Devuelve lo ganado, o null si no
   * fue un pass.
   */
  applyChallengeResult: (result: ChallengeResult, code?: string) => Victory | null;
  /** Cobra el duelo en curso. Devuelve lo ganado (nada si ya se ganó antes). */
  winDuel: (misses: number) => { xp: number; gold: number };
  /** Descuenta el precio de una pista; false si no llega el oro. */
  buyHint: (price: number) => boolean;
  nextChallenge: () => void;
  goToWorld: () => void;
  toggleSound: () => void;
}

const initialPlayer: PlayerState = { level: 1, xp: 0, gold: 0, inventory: [], streak: 0 };
const initialChallenge: ChallengeSessionState = { currentZoneId: null, challengeIndex: 0 };
const initialSession: ResultsSessionState = {
  sessionXP: 0,
};
const initialSkills: SkillsState = {
  masteryByConcept: {
    variables: 0,
    conditionals: 0,
    loops: 0,
    arrays: 0,
    functions: 0,
    recursion: 0,
  },
  unlockedSpells: [],
};
// El jugador activa el sonido si quiere; no arranca encendido.
const initialSettings: SettingsState = { soundEnabled: false };

const NEW_FOE: FoeRecord = { misses: 0, beaten: false };

function gainXp(player: PlayerState, amount: number): PlayerState {
  let { level } = player;
  let xp = player.xp + amount;
  while (xp >= level * XP_PER_LEVEL) {
    xp -= level * XP_PER_LEVEL;
    level += 1;
  }
  return { ...player, level, xp };
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      screen: 'title',
      player: initialPlayer,
      challenge: initialChallenge,
      session: initialSession,
      skills: initialSkills,
      foes: {},
      settings: initialSettings,

      goToScreen: (screen) => set({ screen }),

      startZone: (zoneId, index) => {
        const { foes } = get();
        const pending = zones.find((z) => z.id === zoneId)?.challenges.findIndex((c) => !foes[c.id]?.beaten) ?? 0;
        set({
          screen: 'challenge',
          challenge: { currentZoneId: zoneId, challengeIndex: index ?? Math.max(0, pending) },
          session: initialSession,
        });
      },

      startDuel: (challengeId) => {
        const zone = zones.find((z) => z.challenges.some((c) => c.id === challengeId));
        if (!zone || !get().foes[challengeId]?.code) return;
        const challengeIndex = zone.challenges.findIndex((c) => c.id === challengeId);
        set({ screen: 'duel', challenge: { currentZoneId: zone.id, challengeIndex } });
      },

      applyChallengeResult: (result, code) => {
        const { challenge, player, session, skills, foes } = get();
        const zone = zones.find((z) => z.id === challenge.currentZoneId);
        const currentChallenge = zone?.challenges[challenge.challengeIndex];
        if (!zone || !currentChallenge) return null;

        const foe = foes[currentChallenge.id] ?? NEW_FOE;

        if (result.outcome !== 'pass') {
          // Un código que ni arranca (errata de sintaxis) no llega a ser un
          // ataque, y un enemigo ya vencido no puede romper la racha.
          const neverRan = result.outcome === 'error' && result.cases.length === 0;
          if (neverRan || foe.beaten) return null;
          set({
            player: { ...player, streak: 0 },
            foes: { ...foes, [currentChallenge.id]: { ...foe, misses: foe.misses + 1 } },
          });
          return null;
        }

        const isNew = !foe.beaten;
        const flawless = isNew && foe.misses === 0;
        const streak = flawless ? player.streak + 1 : player.streak;
        const streakGold = flawless ? Math.min(STREAK_GOLD_MAX, (streak - 1) * STREAK_GOLD) : 0;
        const xpGained = isNew ? currentChallenge.rewardXp + (flawless ? FLAWLESS_BONUS_XP : 0) : REMATCH_REWARD.xp;
        const goldGained = isNew ? currentChallenge.rewardGold + streakGold : REMATCH_REWARD.gold;

        const concept = currentChallenge.concept;
        const newMastery = {
          ...skills.masteryByConcept,
          [concept]: skills.masteryByConcept[concept] + (isNew ? 1 : 0),
        };
        const newSpells = spells.filter(
          (spell) => !skills.unlockedSpells.includes(spell.id) && newMastery[spell.concept] >= spell.threshold,
        );
        const newPlayer = { ...gainXp(player, xpGained), gold: player.gold + goldGained, streak };

        set({
          player: newPlayer,
          session: {
            sessionXP: session.sessionXP + xpGained,
          },
          skills: {
            masteryByConcept: newMastery,
            unlockedSpells: [...skills.unlockedSpells, ...newSpells.map((spell) => spell.id)],
          },
          foes: { ...foes, [currentChallenge.id]: { ...foe, beaten: true, code: code ?? foe.code } },
        });

        return {
          flawless,
          xpGained,
          goldGained,
          streak,
          level: newPlayer.level > player.level ? newPlayer.level : null,
          spells: newSpells,
        };
      },

      winDuel: (misses) => {
        const { challenge, player, foes } = get();
        const id = zones.find((z) => z.id === challenge.currentZoneId)?.challenges[challenge.challengeIndex]?.id;
        if (!id || !foes[id] || foes[id].duelWon) return { xp: 0, gold: 0 };
        const gold = duelGold(misses);
        set({
          player: { ...gainXp(player, DUEL_XP), gold: player.gold + gold },
          foes: { ...foes, [id]: { ...foes[id], duelWon: true } },
        });
        return { xp: DUEL_XP, gold };
      },

      buyHint: (price) => {
        const { player } = get();
        if (player.gold < price) return false;
        set({ player: { ...player, gold: player.gold - price } });
        return true;
      },

      nextChallenge: () => {
        const { challenge, player } = get();
        const zone = zones.find((z) => z.id === challenge.currentZoneId);
        if (!zone) return;

        const nextIndex = challenge.challengeIndex + 1;
        if (nextIndex < zone.challenges.length) {
          set({
            challenge: { ...challenge, challengeIndex: nextIndex },
          });
          return;
        }

        const lootItem = getLootItem(zone);
        set({
          screen: 'results',
          player: {
            ...player,
            inventory: player.inventory.includes(lootItem)
              ? player.inventory
              : [...player.inventory, lootItem],
          },
        });
      },

      goToWorld: () => set({ screen: 'world' }),

      toggleSound: () =>
        set((state) => ({ settings: { ...state.settings, soundEnabled: !state.settings.soundEnabled } })),
    }),
    {
      name: 'codequest-player-progress',
      partialize: (state) => ({ player: state.player, skills: state.skills, settings: state.settings, foes: state.foes }),
      // Las partidas guardadas antes de añadir un campo lo toman del inicial.
      merge: (saved, current) => {
        const old = (saved ?? {}) as Partial<GameState>;
        return { ...current, ...old, player: { ...current.player, ...old.player } };
      },
    }
  )
);

/** Siguiente duelo pendiente de una zona, si queda alguno. */
export function nextDuel(zone: Zone, foes: Record<string, FoeRecord>): CodeChallenge | undefined {
  return zone.challenges.find((c) => foes[c.id]?.code && !foes[c.id].duelWon);
}

export function useCurrentZone(): Zone | null {
  return useGameStore((state) => zones.find((z) => z.id === state.challenge.currentZoneId) ?? null);
}

export function useCurrentChallenge(): CodeChallenge | null {
  return useGameStore((state) => {
    const zone = zones.find((z) => z.id === state.challenge.currentZoneId);
    return zone ? zone.challenges[state.challenge.challengeIndex] ?? null : null;
  });
}
