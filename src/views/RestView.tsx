import { useGameStore } from '../store/gameStore'

export default function RestView() {
  const { run, rest } = useGameStore(s => ({ run: s.run, rest: s.rest }))
  if (!run) return null

  const healAmount = Math.floor(run.maxHp * 0.3)
  const alreadyFull = run.hp === run.maxHp

  return (
    <div className="view" style={{ gap: 28 }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 8 }}>🏕</div>
        <h2 style={{ color: 'var(--green)', fontSize: 26 }}>休息点</h2>
        <p style={{ color: 'var(--text-dim)', marginTop: 6 }}>此处远离战火，可稍作休整</p>
      </div>

      <div className="panel" style={{ textAlign: 'center', minWidth: 260 }}>
        <div style={{ fontSize: 14, color: 'var(--text-dim)', marginBottom: 4 }}>当前生命值</div>
        <div style={{ fontSize: 28, fontWeight: 800 }}>
          <span style={{ color: 'var(--red)' }}>{run.hp}</span>
          <span style={{ color: 'var(--text-dim)' }}> / {run.maxHp}</span>
        </div>
        {!alreadyFull && (
          <div style={{ fontSize: 13, color: 'var(--green)', marginTop: 4 }}>
            休息后恢复 +{healAmount} HP
          </div>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: 260 }}>
        <button
          className="btn"
          onClick={rest}
          disabled={alreadyFull}
          style={{ background: 'var(--green)', fontSize: 15 }}
        >
          {alreadyFull ? '生命值已满' : `治疗 (+${healAmount} HP)`}
        </button>
        <button
          className="btn-ghost"
          onClick={rest}
          style={{ fontSize: 13 }}
        >
          跳过，继续前进
        </button>
      </div>
    </div>
  )
}
