import { CombatantBase } from '../types'

interface Props {
  player: CombatantBase
  energy: number
  maxEnergy: number
  drawCount: number
  discardCount: number
}

export default function PlayerPanel({ player, energy, maxEnergy, drawCount, discardCount }: Props) {
  const { status } = player
  const hpPct = Math.max(0, player.hp / player.maxHp) * 100

  return (
    <div style={{
      background: 'var(--bg2)',
      border: '1px solid var(--border)',
      borderRadius: 8,
      padding: '12px 16px',
      display: 'flex',
      gap: 24,
      alignItems: 'center',
      flexWrap: 'wrap',
    }}>
      {/* HP bar */}
      <div style={{ flex: '1 1 160px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
          <span style={{ fontSize: 12, color: 'var(--text-dim)' }}>战士</span>
          <span style={{ fontSize: 13, fontWeight: 700 }}>
            <span style={{ color: 'var(--red)' }}>{player.hp}</span>
            <span style={{ color: 'var(--text-dim)' }}> / {player.maxHp}</span>
          </span>
        </div>
        <div style={{ background: '#333', borderRadius: 4, height: 8 }}>
          <div style={{ width: `${hpPct}%`, background: 'var(--red)', height: '100%', borderRadius: 4, transition: 'width 0.3s' }} />
        </div>
      </div>

      {/* Block */}
      <Stat icon="🛡" value={player.block} color="var(--blue)" label="格挡" />

      {/* Energy */}
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--yellow)' }}>
          {energy}<span style={{ fontSize: 13, color: 'var(--text-dim)' }}>/{maxEnergy}</span>
        </div>
        <div style={{ fontSize: 10, color: 'var(--text-dim)' }}>能量</div>
      </div>

      {/* Status effects */}
      {(status.strength > 0 || status.vulnerable > 0 || status.weak > 0 || status.metallicize > 0) && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {status.strength > 0 && <StatusBadge label={`力量 +${status.strength}`} color="var(--orange)" />}
          {status.vulnerable > 0 && <StatusBadge label={`易伤 ${status.vulnerable}`} color="var(--red)" />}
          {status.weak > 0 && <StatusBadge label={`虚弱 ${status.weak}`} color="#a78bfa" />}
          {status.metallicize > 0 && <StatusBadge label={`金属 ${status.metallicize}`} color="var(--blue)" />}
        </div>
      )}

      {/* Pile counts */}
      <div style={{ display: 'flex', gap: 10, fontSize: 12, color: 'var(--text-dim)', marginLeft: 'auto' }}>
        <span title="抽牌堆">📚 {drawCount}</span>
        <span title="弃牌堆">🗑 {discardCount}</span>
      </div>
    </div>
  )
}

function Stat({ icon, value, color, label }: { icon: string; value: number; color: string; label: string }) {
  return (
    <div style={{ textAlign: 'center', minWidth: 40 }}>
      <div style={{ fontSize: 18, fontWeight: 800, color }}>{icon} {value}</div>
      <div style={{ fontSize: 10, color: 'var(--text-dim)' }}>{label}</div>
    </div>
  )
}

function StatusBadge({ label, color }: { label: string; color: string }) {
  return (
    <span style={{
      background: color + '33',
      border: `1px solid ${color}`,
      color, borderRadius: 4,
      padding: '2px 6px', fontSize: 11,
    }}>
      {label}
    </span>
  )
}
