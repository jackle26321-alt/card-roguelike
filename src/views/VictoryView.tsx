import { useGameStore } from '../store/gameStore'
import { CARDS } from '../data/cards'
import { RELICS } from '../data/relics'

export default function VictoryView() {
  const { run, goTo, startRun } = useGameStore(s => ({ run: s.run, goTo: s.goTo, startRun: s.startRun }))

  return (
    <div className="view" style={{ gap: 28, maxWidth: 520, margin: '0 auto', width: '100%' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 4 }}>🏆</div>
        <h1 style={{ fontSize: 36, color: 'var(--yellow)', fontWeight: 800 }}>登顶成功！</h1>
        <p style={{ color: 'var(--text-dim)', marginTop: 6 }}>你征服了尖塔，传说将永世流传</p>
      </div>

      {run && (
        <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Stats */}
          <div style={{ display: 'flex', gap: 24, justifyContent: 'center', fontSize: 15 }}>
            <span>❤️ <strong>{run.hp}</strong>/{run.maxHp}</span>
            <span>💰 <strong>{run.gold}</strong> 金币</span>
            <span>🃏 <strong>{run.deck.length}</strong> 张牌</span>
          </div>

          {/* Relics */}
          {run.relics.length > 0 && (
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-dim)', marginBottom: 6 }}>遗物</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {run.relics.map(rid => {
                  const r = RELICS[rid]
                  return r ? (
                    <span key={rid} title={r.description}
                      style={{ fontSize: 13, padding: '3px 8px', borderRadius: 5, background: 'var(--bg3)', border: '1px solid var(--border)' }}>
                      {r.icon} {r.name}
                    </span>
                  ) : null
                })}
              </div>
            </div>
          )}

          {/* Deck */}
          <details>
            <summary style={{ color: 'var(--text-dim)', fontSize: 13, cursor: 'pointer' }}>
              查看最终卡组（{run.deck.length} 张）
            </summary>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 8 }}>
              {run.deck.map((id, i) => (
                <span key={i} style={{ fontSize: 11, padding: '2px 7px', borderRadius: 4, background: 'var(--bg3)', color: 'var(--text-dim)', border: '1px solid var(--border)' }}>
                  {CARDS[id]?.name ?? id}
                </span>
              ))}
            </div>
          </details>
        </div>
      )}

      <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
        <button className="btn" onClick={startRun}>再来一局</button>
        <button className="btn-ghost" onClick={() => goTo('menu')}>返回主菜单</button>
      </div>
    </div>
  )
}
