import { BattleState, CardInstance, emptyStatus } from '../types'
import { CARDS } from '../data/cards'
import { ENEMIES, EnemyAction } from '../data/enemies'
import { CARD_EFFECTS, drawN } from './cardEffects'
import { RELICS } from '../data/relics'

// ── Helpers ───────────────────────────────────────────────────

function uid(): string {
  return Math.random().toString(36).slice(2, 9)
}

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5)
}

function toInstances(defIds: string[]): CardInstance[] {
  return defIds.map(defId => ({ instanceId: uid(), defId, upgraded: false }))
}

// ── Relic helpers ─────────────────────────────────────────────

function applyRelicBattleStart(
  state: BattleState,
  relics: string[],
  isElite: boolean,
): BattleState {
  let s = state
  for (const rid of relics) {
    const relic = RELICS[rid]
    if (!relic || relic.trigger !== 'onBattleStart') continue
    switch (relic.effect) {
      case 'gainBlock':
        s = { ...s, player: { ...s.player, block: s.player.block + relic.value } }
        break
      case 'gainStrength':
        s = { ...s, player: { ...s.player, status: { ...s.player.status, strength: s.player.status.strength + relic.value } } }
        break
      case 'gainStrengthIfLowHp':
        if (s.player.hp / s.player.maxHp < 0.5)
          s = { ...s, player: { ...s.player, status: { ...s.player.status, strength: s.player.status.strength + relic.value } } }
        break
      case 'enemyVulnerable':
        s = { ...s, enemy: { ...s.enemy, status: { ...s.enemy.status, vulnerable: s.enemy.status.vulnerable + relic.value } } }
        break
      case 'enemyReducedHp':
        if (isElite) {
          const reduced = Math.floor(s.enemy.hp * (1 - relic.value / 100))
          s = { ...s, enemy: { ...s.enemy, hp: reduced, maxHp: reduced } }
        }
        break
      case 'philosopherStone':
        s = {
          ...s,
          player: { ...s.player, status: { ...s.player.status, strength: s.player.status.strength + relic.value } },
          enemy:  { ...s.enemy,  status: { ...s.enemy.status,  strength: s.enemy.status.strength  + relic.value } },
        }
        break
    }
  }
  return s
}

// ── Public API ────────────────────────────────────────────────

export function createBattle(
  deck: string[],
  enemyId: string,
  playerHp: number,
  playerMaxHp: number,
  relics: string[] = [],
  isElite = false,
): BattleState {
  const enemy = ENEMIES[enemyId]
  let state: BattleState = {
    phase: 'player_turn',
    player: { hp: playerHp, maxHp: playerMaxHp, block: 0, status: emptyStatus() },
    enemy: {
      defId: enemyId,
      hp: enemy.hp, maxHp: enemy.hp,
      block: 0, status: emptyStatus(),
      actionIndex: 0,
    },
    hand: [],
    drawPile: shuffle(toInstances(deck)),
    discardPile: [],
    energy: 3,
    maxEnergy: 3,
    turn: 1,
    relics,
    lizardTailUsed: false,
  }
  state = applyRelicBattleStart(state, relics, isElite)
  return drawN(state, 5)
}

export function playCard(state: BattleState, instanceId: string): BattleState {
  const instance = state.hand.find(c => c.instanceId === instanceId)
  if (!instance) return state

  const def = CARDS[instance.defId]
  if (!def || def.cost === -1) return state          // unplayable
  if (state.energy < def.cost) return state          // not enough energy

  // Remove from hand, deduct energy
  let s: BattleState = {
    ...state,
    hand: state.hand.filter(c => c.instanceId !== instanceId),
    energy: state.energy - def.cost,
  }

  // Apply effect
  const fx = CARD_EFFECTS[def.effect]
  if (fx) s = fx(s, def, instance)

  // Move to discard (anger adds its own copy separately)
  if (def.effect !== 'dealDamageAddCopy') {
    s = { ...s, discardPile: [...s.discardPile, instance] }
  } else {
    // anger: the played card also goes to discard
    s = { ...s, discardPile: [...s.discardPile, instance] }
  }

  // Victory check
  if (s.enemy.hp <= 0) s = { ...s, phase: 'victory' }

  return s
}

export function endPlayerTurn(state: BattleState): BattleState {
  const enemyDef = ENEMIES[state.enemy.defId]
  let s = state

  // Metallicize: gain block at end of player turn
  if (s.player.status.metallicize > 0) {
    s = { ...s, player: { ...s.player, block: s.player.block + s.player.status.metallicize } }
  }

  // Discard hand
  s = { ...s, discardPile: [...s.discardPile, ...s.hand], hand: [] }

  // Enemy: clear previous block, then act
  s = { ...s, enemy: { ...s.enemy, block: 0 } }
  const action: EnemyAction = enemyDef.actions[s.enemy.actionIndex % enemyDef.actions.length]

  if (action.type === 'attack') {
    let dmg = action.value + s.enemy.status.strength
    if (s.enemy.status.weak > 0) dmg = Math.floor(dmg * 0.75)
    if (s.player.status.vulnerable > 0) dmg = Math.floor(dmg * 1.5)
    dmg = Math.max(0, dmg)
    const absorbed = Math.min(s.player.block, dmg)
    s = {
      ...s,
      player: {
        ...s.player,
        block: s.player.block - absorbed,
        hp: s.player.hp - (dmg - absorbed),
      },
    }
  } else if (action.type === 'block') {
    s = { ...s, enemy: { ...s.enemy, block: s.enemy.block + action.value } }
  } else if (action.type === 'buff' && action.effect) {
    if (action.effect === 'gainStrength')
      s = { ...s, enemy: { ...s.enemy, status: { ...s.enemy.status, strength: s.enemy.status.strength + (action.effectStacks ?? 0) } } }
    else if (action.effect === 'gainBlock')
      s = { ...s, enemy: { ...s.enemy, block: s.enemy.block + (action.effectStacks ?? 0) } }
  }

  // Advance action index
  s = { ...s, enemy: { ...s.enemy, actionIndex: s.enemy.actionIndex + 1 } }

  // Defeat check — lizard_tail saves from first lethal hit
  if (s.player.hp <= 0) {
    if (s.relics.includes('lizard_tail') && !s.lizardTailUsed) {
      s = { ...s, player: { ...s.player, hp: 1 }, lizardTailUsed: true }
    } else {
      return { ...s, phase: 'defeat' }
    }
  }

  // Tick down status effects
  s = {
    ...s,
    player: { ...s.player, status: { ...s.player.status,
      vulnerable: Math.max(0, s.player.status.vulnerable - 1),
      weak:       Math.max(0, s.player.status.weak - 1),
    }},
    enemy: { ...s.enemy, status: { ...s.enemy.status,
      vulnerable: Math.max(0, s.enemy.status.vulnerable - 1),
      weak:       Math.max(0, s.enemy.status.weak - 1),
    }},
  }

  // New player turn: clear player block, reset energy, draw 5
  s = {
    ...s,
    phase: 'player_turn',
    energy: s.maxEnergy,
    turn: s.turn + 1,
    player: { ...s.player, block: 0 },
  }
  return drawN(s, 5)
}

/** Returns the action the enemy will perform this turn (for intent display) */
export function getEnemyIntent(state: BattleState): EnemyAction {
  const def = ENEMIES[state.enemy.defId]
  return def.actions[state.enemy.actionIndex % def.actions.length]
}
