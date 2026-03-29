import { useGameStore } from '../store/gameStore'

export default function GameOverView() {
  const { goTo, startRun } = useGameStore()

  return (
    <div className="view" style={{ gap: 32 }}>
      <div style={{ textAlign: 'center' }}>
        <h1 style={{ fontSize: 48, color: 'var(--red)', fontWeight: 800 }}>你已倒下</h1>
        <p style={{ color: 'var(--text-dim)', marginTop: 8 }}>英雄的征途终止于此</p>
      </div>
      <div style={{ display: 'flex', gap: 12 }}>
        <button className="btn" onClick={startRun}>再来一局</button>
        <button className="btn-ghost" onClick={() => goTo('menu')}>返回主菜单</button>
      </div>
    </div>
  )
}
