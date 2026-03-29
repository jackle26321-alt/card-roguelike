export interface StatusEffects {
  strength: number     // adds to damage dealt
  vulnerable: number   // turns remaining: take 50% more damage
  weak: number         // turns remaining: deal 25% less damage
  metallicize: number  // block gained each turn end (player only)
}

export const emptyStatus = (): StatusEffects => ({
  strength: 0, vulnerable: 0, weak: 0, metallicize: 0,
})

export interface CardInstance {
  instanceId: string
  defId: string
  upgraded: boolean
}

export interface CombatantBase {
  hp: number
  maxHp: number
  block: number
  status: StatusEffects
}

export interface EnemyCombatState extends CombatantBase {
  defId: string
  actionIndex: number
}

export interface BattleState {
  phase: 'player_turn' | 'victory' | 'defeat'
  player: CombatantBase
  enemy: EnemyCombatState
  hand: CardInstance[]
  drawPile: CardInstance[]
  discardPile: CardInstance[]
  energy: number
  maxEnergy: number
  turn: number
  relics: string[]         // relic ids carried into this battle
  lizardTailUsed: boolean  // one-shot death prevention
}

export interface RewardState {
  cardChoices: string[]  // CardDef ids
  gold: number
  relicReward?: string   // relic id awarded (elite/boss battles)
}

export type Screen =
  | 'menu' | 'map' | 'battle'
  | 'reward' | 'shop' | 'rest'
  | 'event' | 'gameover' | 'victory'

export type NodeType = 'combat' | 'elite' | 'rest' | 'shop' | 'event' | 'boss'

export interface MapNode {
  id: string
  type: NodeType
  layer: number   // 0 = first, 6 = boss
  col: number     // horizontal position within layer
  nextIds: string[]
  visited: boolean
}

export interface GameMap {
  nodes: MapNode[]
  availableNodeIds: string[]   // player can click these
  completedNodeIds: string[]   // already cleared
}

export interface RunState {
  hp: number
  maxHp: number
  gold: number
  deck: string[]       // CardDef ids
  relics: string[]
  map: GameMap
  currentNodeId: string | null
}
