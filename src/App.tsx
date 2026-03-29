import { useGameStore } from './store/gameStore'
import MainMenuView from './views/MainMenuView'
import MapView from './views/MapView'
import BattleView from './views/BattleView'
import RewardView from './views/RewardView'
import ShopView from './views/ShopView'
import RestView from './views/RestView'
import EventView from './views/EventView'
import GameOverView from './views/GameOverView'
import VictoryView from './views/VictoryView'

export default function App() {
  const screen = useGameStore((s) => s.screen)

  switch (screen) {
    case 'menu':    return <MainMenuView />
    case 'map':     return <MapView />
    case 'battle':  return <BattleView />
    case 'reward':  return <RewardView />
    case 'shop':    return <ShopView />
    case 'rest':    return <RestView />
    case 'event':   return <EventView />
    case 'gameover': return <GameOverView />
    case 'victory': return <VictoryView />
    default:        return <MainMenuView />
  }
}
