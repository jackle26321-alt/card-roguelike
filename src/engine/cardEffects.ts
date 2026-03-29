import { BattleState, CardInstance } from '../types'
import { CardDef } from '../data/cards'

type EffectFn = (state: BattleState, card: CardDef, instance: CardInstance) => BattleState

// ── Helpers ──────────────────────────────────────────────────

function calcAttackDamage(state: BattleState, base: number): number {
  let dmg = base + state.player.status.strength
  if (state.player.status.weak > 0) dmg = Math.floor(dmg * 0.75)
  if (state.enemy.status.vulnerable > 0) dmg = Math.floor(dmg * 1.5)
  return Math.max(0, dmg)
}

function applyDamageToEnemy(state: BattleState, dmg: number): BattleState {
  const absorbed = Math.min(state.enemy.block, dmg)
  return {
    ...state,
    enemy: {
      ...state.enemy,
      block: state.enemy.block - absorbed,
      hp: state.enemy.hp - (dmg - absorbed),
    },
  }
}

function drawOne(state: BattleState): BattleState {
  if (state.drawPile.length === 0) {
    if (state.discardPile.length === 0) return state
    const reshuffled = [...state.discardPile].sort(() => Math.random() - 0.5)
    return drawOne({ ...state, drawPile: reshuffled, discardPile: [] })
  }
  const [top, ...rest] = state.drawPile
  return { ...state, hand: [...state.hand, top], drawPile: rest }
}

export function drawN(state: BattleState, n: number): BattleState {
  let s = state
  for (let i = 0; i < n; i++) s = drawOne(s)
  return s
}

// ── Effect map ────────────────────────────────────────────────

export const CARD_EFFECTS: Record<string, EffectFn> = {
  dealDamage: (s, card) =>
    applyDamageToEnemy(s, calcAttackDamage(s, card.effectParams.damage)),

  gainBlock: (s, card) => ({
    ...s, player: { ...s.player, block: s.player.block + card.effectParams.block },
  }),

  dealDamageMultiHit: (s, card) => {
    let state = s
    for (let i = 0; i < card.effectParams.hits; i++)
      state = applyDamageToEnemy(state, calcAttackDamage(state, card.effectParams.damage))
    return state
  },

  dealDamageAndDraw: (s, card) => {
    const s2 = applyDamageToEnemy(s, calcAttackDamage(s, card.effectParams.damage))
    return drawN(s2, card.effectParams.draw)
  },

  dealDamageEqualToBlock: (s) =>
    applyDamageToEnemy(s, calcAttackDamage(s, s.player.block)),

  dealDamageAddCopy: (s, card, instance) => {
    const s2 = applyDamageToEnemy(s, calcAttackDamage(s, card.effectParams.damage))
    const copy: CardInstance = { ...instance, instanceId: `${instance.defId}_${Date.now()}` }
    return { ...s2, discardPile: [...s2.discardPile, copy] }
  },

  dealDamageApplyVulnerable: (s, card) => {
    const s2 = applyDamageToEnemy(s, calcAttackDamage(s, card.effectParams.damage))
    return { ...s2, enemy: { ...s2.enemy, status: { ...s2.enemy.status, vulnerable: s2.enemy.status.vulnerable + card.effectParams.stacks } } }
  },

  dealDamageApplyWeak: (s, card) => {
    const s2 = applyDamageToEnemy(s, calcAttackDamage(s, card.effectParams.damage))
    return { ...s2, enemy: { ...s2.enemy, status: { ...s2.enemy.status, weak: s2.enemy.status.weak + card.effectParams.stacks } } }
  },

  gainBlockAndDraw: (s, card) => {
    const s2 = { ...s, player: { ...s.player, block: s.player.block + card.effectParams.block } }
    return drawN(s2, card.effectParams.draw)
  },

  drawCards: (s, card) => drawN(s, card.effectParams.count),

  gainEnergy: (s, card) => ({ ...s, energy: s.energy + card.effectParams.amount }),

  gainStrength: (s, card) => ({
    ...s, player: { ...s.player, status: { ...s.player.status, strength: s.player.status.strength + card.effectParams.amount } },
  }),

  gainMetallicize: (s, card) => ({
    ...s, player: { ...s.player, status: { ...s.player.status, metallicize: s.player.status.metallicize + card.effectParams.amount } },
  }),

  gainBarricade: (s) => ({
    ...s, player: { ...s.player, status: { ...s.player.status, metallicize: s.player.status.metallicize } },
    // barricade: stored as a flag on run state in a later phase; for now treat as no-op
  }),

  none: (s) => s,
}
