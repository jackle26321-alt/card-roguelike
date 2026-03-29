export type CardType = 'attack' | 'skill' | 'power'
export type CardRarity = 'starter' | 'common' | 'uncommon' | 'rare'

export interface CardDef {
  id: string
  name: string
  type: CardType
  rarity: CardRarity
  cost: number          // -1 = unplayable
  description: string
  effect: string
  effectParams: Record<string, number>
}

export const CARDS: Record<string, CardDef> = {
  // ── Starter cards ──────────────────────────────────────────
  strike: {
    id: 'strike', name: '打击', type: 'attack', rarity: 'starter',
    cost: 1, description: '造成 6 点伤害',
    effect: 'dealDamage', effectParams: { damage: 6 },
  },
  defend: {
    id: 'defend', name: '防御', type: 'skill', rarity: 'starter',
    cost: 1, description: '获得 5 点格挡',
    effect: 'gainBlock', effectParams: { block: 5 },
  },
  bash: {
    id: 'bash', name: '重击', type: 'attack', rarity: 'starter',
    cost: 2, description: '造成 8 点伤害，给予敌人 2 层易伤',
    effect: 'dealDamageApplyVulnerable', effectParams: { damage: 8, stacks: 2 },
  },
  wound: {
    id: 'wound', name: '伤口', type: 'skill', rarity: 'starter',
    cost: -1, description: '无法使用。（诅咒）',
    effect: 'none', effectParams: {},
  },

  // ── Common attacks ──────────────────────────────────────────
  heavy_strike: {
    id: 'heavy_strike', name: '强力打击', type: 'attack', rarity: 'common',
    cost: 2, description: '造成 14 点伤害',
    effect: 'dealDamage', effectParams: { damage: 14 },
  },
  twin_strike: {
    id: 'twin_strike', name: '双击', type: 'attack', rarity: 'common',
    cost: 1, description: '造成 2 次各 5 点伤害',
    effect: 'dealDamageMultiHit', effectParams: { damage: 5, hits: 2 },
  },
  pommel_strike: {
    id: 'pommel_strike', name: '剑柄打击', type: 'attack', rarity: 'common',
    cost: 1, description: '造成 9 点伤害，抽 1 张牌',
    effect: 'dealDamageAndDraw', effectParams: { damage: 9, draw: 1 },
  },
  body_slam: {
    id: 'body_slam', name: '猛力撞击', type: 'attack', rarity: 'common',
    cost: 1, description: '造成等同于当前格挡值的伤害',
    effect: 'dealDamageEqualToBlock', effectParams: {},
  },
  anger: {
    id: 'anger', name: '愤怒', type: 'attack', rarity: 'common',
    cost: 0, description: '造成 6 点伤害，将副本洗入弃牌堆',
    effect: 'dealDamageAddCopy', effectParams: { damage: 6 },
  },
  sword_boomerang: {
    id: 'sword_boomerang', name: '回旋剑', type: 'attack', rarity: 'common',
    cost: 1, description: '造成 3 次各 3 点伤害',
    effect: 'dealDamageMultiHit', effectParams: { damage: 3, hits: 3 },
  },
  clothesline: {
    id: 'clothesline', name: '锁喉', type: 'attack', rarity: 'common',
    cost: 2, description: '造成 12 点伤害，给予敌人 2 层虚弱',
    effect: 'dealDamageApplyWeak', effectParams: { damage: 12, stacks: 2 },
  },
  wild_strike: {
    id: 'wild_strike', name: '狂野打击', type: 'attack', rarity: 'common',
    cost: 1, description: '造成 12 点伤害',
    effect: 'dealDamage', effectParams: { damage: 12 },
  },

  // ── Common skills ──────────────────────────────────────────
  shrug_it_off: {
    id: 'shrug_it_off', name: '一笑而过', type: 'skill', rarity: 'common',
    cost: 1, description: '获得 8 点格挡，抽 1 张牌',
    effect: 'gainBlockAndDraw', effectParams: { block: 8, draw: 1 },
  },
  seeing_red: {
    id: 'seeing_red', name: '红眼', type: 'skill', rarity: 'common',
    cost: 1, description: '获得 2 点能量',
    effect: 'gainEnergy', effectParams: { amount: 2 },
  },
  war_cry: {
    id: 'war_cry', name: '战吼', type: 'skill', rarity: 'common',
    cost: 0, description: '抽 2 张牌',
    effect: 'drawCards', effectParams: { count: 2 },
  },
  flex: {
    id: 'flex', name: '炫耀', type: 'skill', rarity: 'common',
    cost: 0, description: '获得 2 点力量',
    effect: 'gainStrength', effectParams: { amount: 2 },
  },

  // ── Uncommon ──────────────────────────────────────────
  battle_trance: {
    id: 'battle_trance', name: '战斗恍惚', type: 'skill', rarity: 'uncommon',
    cost: 0, description: '抽 3 张牌',
    effect: 'drawCards', effectParams: { count: 3 },
  },
  ghostly_armor: {
    id: 'ghostly_armor', name: '幽灵铠甲', type: 'skill', rarity: 'uncommon',
    cost: 1, description: '获得 10 点格挡',
    effect: 'gainBlock', effectParams: { block: 10 },
  },
  inflame: {
    id: 'inflame', name: '燃烧', type: 'power', rarity: 'uncommon',
    cost: 1, description: '永久获得 2 点力量',
    effect: 'gainStrength', effectParams: { amount: 2 },
  },
  metallicize: {
    id: 'metallicize', name: '金属化', type: 'power', rarity: 'uncommon',
    cost: 1, description: '每回合结束时获得 3 点格挡',
    effect: 'gainMetallicize', effectParams: { amount: 3 },
  },

  // ── Rare ──────────────────────────────────────────────
  barricade: {
    id: 'barricade', name: '壁垒', type: 'power', rarity: 'rare',
    cost: 3, description: '格挡不再在回合开始时清除',
    effect: 'gainBarricade', effectParams: {},
  },
}

// Cards that can appear as battle rewards (excludes starters/curse)
export const REWARD_CARD_POOL: string[] = [
  'heavy_strike', 'twin_strike', 'pommel_strike', 'body_slam',
  'anger', 'sword_boomerang', 'clothesline', 'wild_strike',
  'shrug_it_off', 'seeing_red', 'war_cry', 'flex',
  'battle_trance', 'ghostly_armor', 'inflame', 'metallicize',
  'barricade',
]
