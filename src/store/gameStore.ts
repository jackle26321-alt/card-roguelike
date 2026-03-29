import { create } from 'zustand'
import { Screen, RunState, BattleState, RewardState, GameMap } from '../types'
import { createBattle, playCard as enginePlay, endPlayerTurn as engineEndTurn } from '../engine/battleEngine'
import { generateMap } from '../engine/mapGenerator'
import { NORMAL_ENEMIES, ELITE_ENEMIES, BOSS_ENEMY } from '../data/enemies'
import { CARDS, REWARD_CARD_POOL, CardRarity } from '../data/cards'
import { EVENTS } from '../data/events'
import { RELICS, pickRandomRelic } from '../data/relics'

export interface ShopItem { cardId: string; price: number }

interface GameStore {
  screen: Screen
  run: RunState | null
  battle: BattleState | null
  reward: RewardState | null
  shopInventory: ShopItem[] | null
  currentEventIdx: number | null   // index into EVENTS array

  goTo: (screen: Screen) => void
  startRun: () => void
  selectNode: (nodeId: string) => void
  completeCurrentNode: () => void
  playCard: (instanceId: string) => void
  endTurn: () => void
  takeRewardCard: (cardId: string) => void
  skipReward: () => void
  rest: () => void
  buyCard: (cardId: string) => void
  leaveShop: () => void
  applyEventOption: (optionIndex: number) => void
}

const INITIAL_DECK = [
  'strike','strike','strike','strike','strike',
  'defend','defend','defend','defend','bash',
]

const RARITY_PRICE: Record<CardRarity, number> = {
  starter: 999, common: 50, uncommon: 75, rare: 120,
}

function randomPrice(rarity: CardRarity) {
  return RARITY_PRICE[rarity] + Math.floor(Math.random() * 11) - 5
}

function applyRelicOnPickup(run: RunState, relicId: string): RunState {
  const relic = RELICS[relicId]
  if (!relic || relic.trigger !== 'onPickup') return run
  switch (relic.effect) {
    case 'gainGold':   return { ...run, gold: run.gold + relic.value }
    case 'gainMaxHp':  return { ...run, maxHp: run.maxHp + relic.value, hp: run.hp + relic.value }
    default:           return run
  }
}

function buildShopInventory(relics: string[] = []): ShopItem[] {
  const discount = relics.includes('the_courier') ? 0.8 : 1
  const pool = [...REWARD_CARD_POOL].sort(() => Math.random() - 0.5).slice(0, 5)
  return pool.map(cardId => ({
    cardId,
    price: Math.floor(randomPrice(CARDS[cardId].rarity) * discount),
  }))
}

function pickRewardCards(n = 3): string[] {
  const pool = [...REWARD_CARD_POOL]
  const result: string[] = []
  for (let i = 0; i < n && pool.length > 0; i++) {
    const idx = Math.floor(Math.random() * pool.length)
    result.push(pool.splice(idx, 1)[0])
  }
  return result
}

function handleBattleEnd(
  set: (fn: (s: GameStore) => Partial<GameStore>) => void,
  get: () => GameStore,
  newBattle: BattleState,
) {
  if (newBattle.phase === 'victory') {
    let run = get().run!
    const gold = 10 + Math.floor(Math.random() * 25)
    // Sync player HP back to run state
    run = { ...run, hp: newBattle.player.hp, gold: run.gold + gold }

    // Apply onCombatEnd relics (e.g. burning_blood heals)
    for (const rid of run.relics) {
      const relic = RELICS[rid]
      if (!relic || relic.trigger !== 'onCombatEnd') continue
      if (relic.effect === 'healHp')
        run = { ...run, hp: Math.min(run.hp + relic.value, run.maxHp) }
    }

    // Elite/boss battles award a relic
    const node = run.map.nodes.find(n => n.id === run.currentNodeId)
    let relicReward: string | undefined
    if (node && (node.type === 'elite' || node.type === 'boss')) {
      relicReward = pickRandomRelic(run.relics)
      run = { ...run, relics: [...run.relics, relicReward] }
      run = applyRelicOnPickup(run, relicReward)
    }

    set(() => ({
      battle: newBattle,
      reward: { cardChoices: pickRewardCards(3), gold, relicReward },
      run,
      screen: 'reward',
    }))
  } else if (newBattle.phase === 'defeat') {
    set(() => ({ battle: newBattle, run: null, screen: 'gameover' }))
  } else {
    set(() => ({ battle: newBattle }))
  }
}

export const useGameStore = create<GameStore>((set, get) => ({
  screen: 'menu',
  run: null,
  battle: null,
  reward: null,
  shopInventory: null,
  currentEventIdx: null,

  goTo: (screen) => set({ screen }),

  startRun: () => set({
    screen: 'map',
    run: {
      hp: 80, maxHp: 80,
      gold: 0,
      deck: [...INITIAL_DECK],
      relics: ['burning_blood'],
      map: generateMap(),
      currentNodeId: null,
    },
    battle: null,
    reward: null,
  }),

  // ── Map navigation ──────────────────────────────────────────

  selectNode: (nodeId) => {
    const { run } = get()
    if (!run || !run.map.availableNodeIds.includes(nodeId)) return

    const node = run.map.nodes.find(n => n.id === nodeId)
    if (!node) return

    const newRun: RunState = { ...run, currentNodeId: nodeId }
    set({ run: newRun })

    if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
      const enemyId =
        node.type === 'boss'  ? BOSS_ENEMY :
        node.type === 'elite' ? ELITE_ENEMIES[Math.floor(Math.random() * ELITE_ENEMIES.length)] :
                                NORMAL_ENEMIES[Math.floor(Math.random() * NORMAL_ENEMIES.length)]
      const isElite = node.type === 'elite'
      const battle = createBattle(newRun.deck, enemyId, newRun.hp, newRun.maxHp, newRun.relics, isElite)
      set({ battle, screen: 'battle' })
    } else if (node.type === 'shop') {
      set({ shopInventory: buildShopInventory(newRun.relics), screen: 'shop' })
    } else if (node.type === 'event') {
      const idx = Math.floor(Math.random() * EVENTS.length)
      set({ currentEventIdx: idx, screen: 'event' })
    } else {
      set({ screen: node.type as Screen })
    }
  },

  completeCurrentNode: () => {
    const { run } = get()
    if (!run || !run.currentNodeId) return

    const nodeId = run.currentNodeId
    const node = run.map.nodes.find(n => n.id === nodeId)
    if (!node) return

    const completedNodeIds = [...run.map.completedNodeIds, nodeId]
    const availableNodeIds = node.nextIds  // next layer's connected nodes

    const newMap: GameMap = {
      ...run.map,
      nodes: run.map.nodes.map(n => n.id === nodeId ? { ...n, visited: true } : n),
      completedNodeIds,
      availableNodeIds,
    }

    const newRun: RunState = { ...run, map: newMap, currentNodeId: null }

    if (node.type === 'boss') {
      set({ run: newRun, screen: 'victory' })
    } else {
      set({ run: newRun, screen: 'map' })
    }
  },

  // ── Battle ──────────────────────────────────────────────────

  playCard: (instanceId) => {
    const { battle } = get()
    if (!battle || battle.phase !== 'player_turn') return
    handleBattleEnd(set, get, enginePlay(battle, instanceId))
  },

  endTurn: () => {
    const { battle } = get()
    if (!battle || battle.phase !== 'player_turn') return
    handleBattleEnd(set, get, engineEndTurn(battle))
  },

  // ── Reward ──────────────────────────────────────────────────

  takeRewardCard: (cardId) => {
    const { run } = get()
    if (!run) return
    set({ run: { ...run, deck: [...run.deck, cardId] }, reward: null, battle: null })
    get().completeCurrentNode()
  },

  skipReward: () => {
    set({ reward: null, battle: null })
    get().completeCurrentNode()
  },

  // ── Rest ────────────────────────────────────────────────────

  rest: () => {
    const { run } = get()
    if (!run) return
    const heal = Math.floor(run.maxHp * 0.3)
    set({ run: { ...run, hp: Math.min(run.hp + heal, run.maxHp) } })
    get().completeCurrentNode()
  },

  // ── Shop ────────────────────────────────────────────────────

  buyCard: (cardId) => {
    const { run, shopInventory } = get()
    if (!run || !shopInventory) return
    const item = shopInventory.find(i => i.cardId === cardId)
    if (!item || run.gold < item.price) return
    set({
      run: { ...run, gold: run.gold - item.price, deck: [...run.deck, cardId] },
      shopInventory: shopInventory.filter(i => i.cardId !== cardId),
    })
  },

  leaveShop: () => {
    set({ shopInventory: null })
    get().completeCurrentNode()
  },

  // ── Event ───────────────────────────────────────────────────

  applyEventOption: (optionIndex) => {
    const { run, currentEventIdx } = get()
    if (!run || currentEventIdx === null) return
    const event = EVENTS[currentEventIdx]
    const opt = event.options[optionIndex]
    let r = { ...run }

    switch (opt.effectType) {
      case 'gainGold':       r.gold += opt.value!; break
      case 'gainHp':         r.hp = Math.min(r.hp + opt.value!, r.maxHp); break
      case 'loseHp':         r.hp = Math.max(1, r.hp + opt.value!); break
      case 'loseHpGainGold': r.hp = Math.max(1, r.hp + opt.value!); r.gold += opt.value2!; break
      case 'gainCard':       r.deck = [...r.deck, opt.cardId!]; break
      case 'gainRandomCommon': {
        const pool = REWARD_CARD_POOL.filter(id => CARDS[id].rarity === 'common')
        r.deck = [...r.deck, pool[Math.floor(Math.random() * pool.length)]]
        break
      }
      case 'buyRare':
        if (r.gold >= (opt.requireGold ?? 25)) {
          const rares = REWARD_CARD_POOL.filter(id => CARDS[id].rarity === 'rare')
          r.deck = [...r.deck, rares[Math.floor(Math.random() * rares.length)]]
          r.gold -= (opt.requireGold ?? 25)
        }
        break
      case 'nothing': break
    }

    set({ run: r, currentEventIdx: null })
    get().completeCurrentNode()
  },
}))
