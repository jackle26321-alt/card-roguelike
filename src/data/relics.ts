export type RelicTrigger = 'onBattleStart' | 'onCombatEnd' | 'onPickup' | 'passive'
export type RelicEffect =
  | 'gainBlock' | 'gainStrength' | 'gainStrengthIfLowHp'
  | 'enemyVulnerable' | 'enemyReducedHp' | 'philosopherStone'
  | 'healHp' | 'gainGold' | 'gainMaxHp' | 'shopDiscount'

export interface RelicDef {
  id: string
  name: string
  icon: string
  description: string
  trigger: RelicTrigger
  effect: RelicEffect
  value: number   // primary numeric value
}

export const RELICS: Record<string, RelicDef> = {
  // ── Starter ────────────────────────────────────────────────
  burning_blood: {
    id: 'burning_blood', name: '燃烧之血', icon: '🩸',
    description: '每场战斗结束后回复 6 点生命值',
    trigger: 'onCombatEnd', effect: 'healHp', value: 6,
  },

  // ── Common ─────────────────────────────────────────────────
  anchor: {
    id: 'anchor', name: '铁锚', icon: '⚓',
    description: '每场战斗开始时获得 10 点格挡',
    trigger: 'onBattleStart', effect: 'gainBlock', value: 10,
  },
  bag_of_marbles: {
    id: 'bag_of_marbles', name: '弹珠袋', icon: '🔮',
    description: '每场战斗开始时给予敌人 1 层易伤',
    trigger: 'onBattleStart', effect: 'enemyVulnerable', value: 1,
  },
  vajra: {
    id: 'vajra', name: '金刚杵', icon: '⚡',
    description: '每场战斗开始时获得 1 点力量',
    trigger: 'onBattleStart', effect: 'gainStrength', value: 1,
  },
  golden_idol: {
    id: 'golden_idol', name: '黄金神像', icon: '🗿',
    description: '拾取时获得 25 金币',
    trigger: 'onPickup', effect: 'gainGold', value: 25,
  },
  odd_mushroom: {
    id: 'odd_mushroom', name: '奇异蘑菇', icon: '🍄',
    description: '拾取时永久增加 8 点最大生命值',
    trigger: 'onPickup', effect: 'gainMaxHp', value: 8,
  },

  // ── Uncommon ───────────────────────────────────────────────
  the_courier: {
    id: 'the_courier', name: '信使', icon: '📦',
    description: '商店内所有卡牌价格降低 20%',
    trigger: 'passive', effect: 'shopDiscount', value: 20,
  },
  red_skull: {
    id: 'red_skull', name: '红色骷髅', icon: '💀',
    description: '生命值低于 50% 时，战斗开始获得 3 点力量',
    trigger: 'onBattleStart', effect: 'gainStrengthIfLowHp', value: 3,
  },
  preserved_insect: {
    id: 'preserved_insect', name: '封存昆虫', icon: '🪲',
    description: '精英敌人初始生命值减少 25%',
    trigger: 'onBattleStart', effect: 'enemyReducedHp', value: 25,
  },
  data_disk: {
    id: 'data_disk', name: '数据磁盘', icon: '💾',
    description: '每场战斗开始时获得 1 点力量',
    trigger: 'onBattleStart', effect: 'gainStrength', value: 1,
  },

  // ── Rare ───────────────────────────────────────────────────
  philosopher_stone: {
    id: 'philosopher_stone', name: '哲人之石', icon: '🔶',
    description: '战斗开始时你获得 1 点力量，但所有敌人也获得 1 点力量',
    trigger: 'onBattleStart', effect: 'philosopherStone', value: 1,
  },
  lizard_tail: {
    id: 'lizard_tail', name: '蜥蜴尾巴', icon: '🦎',
    description: '首次本应致死的伤害改为将你的生命值降至 1',
    trigger: 'passive', effect: 'gainMaxHp', value: 0,  // handled specially in store
  },
}

// Pool for elite battle rewards (excluding starter + lizard_tail for balance)
export const ELITE_RELIC_POOL = [
  'anchor', 'bag_of_marbles', 'vajra', 'golden_idol', 'odd_mushroom',
  'the_courier', 'red_skull', 'preserved_insect', 'data_disk',
  'philosopher_stone',
]

export function pickRandomRelic(exclude: string[] = []): string {
  const pool = ELITE_RELIC_POOL.filter(id => !exclude.includes(id))
  return pool[Math.floor(Math.random() * pool.length)] ?? ELITE_RELIC_POOL[0]
}
