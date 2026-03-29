import { useGameStore } from '../store/gameStore'

export default function MainMenuView() {
  const startRun = useGameStore((s) => s.startRun)

  return (
    <div className="view" style={{ gap: 32 }}>
      <div style={{ textAlign: 'center' }}>
        <h1 style={{ fontSize: 48, fontWeight: 800, color: 'var(--accent)', letterSpacing: 2 }}>
          尖塔之路
        </h1>
        <p style={{ color: 'var(--text-dim)', marginTop: 8 }}>
          卡牌 Roguelike · Web MVP
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: 240 }}>
        <button className="btn" onClick={startRun} style={{ fontSize: 18, padding: '14px 0' }}>
          开始新局
        </button>
        <div className="panel" style={{ fontSize: 13, color: 'var(--text-dim)', lineHeight: 1.7 }}>
          <div>⚔️ 职业：战士</div>
          <div>🗺️ 地图：7层</div>
          <div>🃏 卡池：25张</div>
          <div>👹 敌人：8种 + Boss</div>
        </div>
      </div>
    </div>
  )
}
