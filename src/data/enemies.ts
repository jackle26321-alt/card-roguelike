export type ActionType = 'attack' | 'block' | 'buff'

export interface EnemyAction {
  type: ActionType
  value: number
  label: string
  effect?: 'gainStrength' | 'gainBlock'
  effectTarget?: 'self'
  effectStacks?: number
}

export interface EnemyDef {
  id: string
  name: string
  hp: number
  actions: EnemyAction[]
  isElite?: boolean
  isBoss?: boolean
}

export const ENEMIES: Record<string, EnemyDef> = {
  // ── Normal enemies ─────────────────────────────────────────
  cultist: {
    id: 'cultist', name: '邪教徒', hp: 48,
    actions: [
      { type: 'buff',   value: 0,  label: '仪式 +3力量', effect: 'gainStrength', effectTarget: 'self', effectStacks: 3 },
      { type: 'attack', value: 6,  label: '攻击 6' },
      { type: 'attack', value: 6,  label: '攻击 6' },
      { type: 'attack', value: 9,  label: '攻击 9' },
    ],
  },
  jaw_worm: {
    id: 'jaw_worm', name: '颚虫', hp: 40,
    actions: [
      { type: 'attack', value: 11, label: '撕咬 11' },
      { type: 'block',  value: 6,  label: '蜷缩 +6格挡' },
      { type: 'attack', value: 7,  label: '撕咬 7' },
      { type: 'block',  value: 9,  label: '蜷缩 +9格挡' },
    ],
  },
  louse_red: {
    id: 'louse_red', name: '红虱', hp: 35,
    actions: [
      { type: 'attack', value: 5, label: '啃咬 5' },
      { type: 'attack', value: 7, label: '啃咬 7' },
      { type: 'attack', value: 5, label: '啃咬 5' },
      { type: 'buff',   value: 0, label: '蜷缩 +3格挡', effect: 'gainBlock', effectTarget: 'self', effectStacks: 3 },
    ],
  },
  fungi_beast: {
    id: 'fungi_beast', name: '菌类野兽', hp: 22,
    actions: [
      { type: 'attack', value: 6, label: '猛击 6' },
      { type: 'attack', value: 6, label: '猛击 6' },
      { type: 'buff',   value: 0, label: '孢子云 +5力量', effect: 'gainStrength', effectTarget: 'self', effectStacks: 5 },
    ],
  },

  // ── Elite enemies ──────────────────────────────────────────
  gremlin_nob: {
    id: 'gremlin_nob', name: '小魔头', hp: 82, isElite: true,
    actions: [
      { type: 'buff',   value: 0,  label: '发飙 +2力量', effect: 'gainStrength', effectTarget: 'self', effectStacks: 2 },
      { type: 'attack', value: 14, label: '猛击 14' },
      { type: 'attack', value: 16, label: '猛击 16' },
      { type: 'attack', value: 14, label: '猛击 14' },
    ],
  },
  lagavulin: {
    id: 'lagavulin', name: '拉加武林', hp: 109, isElite: true,
    actions: [
      { type: 'block',  value: 8,  label: '沉睡 +8格挡' },
      { type: 'block',  value: 8,  label: '沉睡 +8格挡' },
      { type: 'attack', value: 18, label: '重击 18' },
      { type: 'attack', value: 18, label: '重击 18' },
    ],
  },

  // ── Boss ───────────────────────────────────────────────────
  the_guardian: {
    id: 'the_guardian', name: '守护者', hp: 240, isBoss: true,
    actions: [
      { type: 'attack', value: 18, label: '猛击 18' },
      { type: 'block',  value: 20, label: '防御模式 +20格挡' },
      { type: 'attack', value: 12, label: '挥砍 12' },
      { type: 'attack', value: 12, label: '挥砍 12' },
      { type: 'attack', value: 20, label: '突刺 20' },
    ],
  },
}

export const NORMAL_ENEMIES  = ['cultist', 'jaw_worm', 'louse_red', 'fungi_beast']
export const ELITE_ENEMIES   = ['gremlin_nob', 'lagavulin']
export const BOSS_ENEMY      = 'the_guardian'
