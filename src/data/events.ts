export type EffectType =
  | 'nothing'
  | 'gainGold'
  | 'gainHp'
  | 'loseHp'
  | 'loseHpGainGold'
  | 'gainCard'
  | 'gainRandomCommon'
  | 'buyRare'

export interface EventOption {
  text: string
  effectType: EffectType
  value?: number   // gold or HP delta
  value2?: number  // secondary (e.g. gold when losing HP)
  cardId?: string
  requireGold?: number  // disabled if player has less gold
}

export interface EventDef {
  id: string
  title: string
  description: string
  options: EventOption[]
}

export const EVENTS: EventDef[] = [
  {
    id: 'mysterious_merchant',
    title: '神秘商人',
    description: '一位蒙面商人从阴影中走出，手持一张散发紫光的卡牌。\n"只需区区 25 金币，勇士。"',
    options: [
      { text: '购买（-25 金币，获得稀有牌）', effectType: 'buyRare', requireGold: 25 },
      { text: '继续前进', effectType: 'nothing' },
    ],
  },
  {
    id: 'ancient_altar',
    title: '古老神坛',
    description: '废墟中央矗立着一座布满血迹的神坛，台基上散发着诱人的金光。\n献祭者将获得丰厚回报。',
    options: [
      { text: '献血（-20 HP，+60 金币）', effectType: 'loseHpGainGold', value: -20, value2: 60 },
      { text: '绕道而行', effectType: 'nothing' },
    ],
  },
  {
    id: 'treasure_chest',
    title: '无主宝箱',
    description: '道路旁有一只落满灰尘的宝箱，散发着微弱的光芒。\n看来原主人已经不再需要它了。',
    options: [
      { text: '打开宝箱（+40 金币）', effectType: 'gainGold', value: 40 },
    ],
  },
  {
    id: 'cursed_tome',
    title: '诅咒典籍',
    description: '一本散发黑气的书摆在路中央。无论你想不想读，它的文字已烙入你的脑海。\n你无法逃脱这个选择。',
    options: [
      { text: '忍受痛苦（-10 HP）', effectType: 'loseHp', value: -10 },
      { text: '接受诅咒（加入【伤口】牌）', effectType: 'gainCard', cardId: 'wound' },
    ],
  },
  {
    id: 'veteran',
    title: '老兵的传授',
    description: '一位满身伤疤的老战士坐在路旁。他眼神锐利地打量你片刻，主动开口。\n"小子，我能给你两样东西，自己选。"',
    options: [
      { text: '学习技艺（获得随机普通牌）', effectType: 'gainRandomCommon' },
      { text: '索取报酬（+25 金币）', effectType: 'gainGold', value: 25 },
    ],
  },
  {
    id: 'healing_spring',
    title: '治愈泉水',
    description: '树林深处，一汪清泉散发着柔和的光芒。\n据说饮用后能恢复生机，也可以装满水壶换些钱财。',
    options: [
      { text: '饮用泉水（+25 HP）', effectType: 'gainHp', value: 25 },
      { text: '装满水壶（+15 金币）', effectType: 'gainGold', value: 15 },
    ],
  },
]
