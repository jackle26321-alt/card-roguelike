import { EnemyCombatState } from '../types'
import { ENEMIES, EnemyAction } from '../data/enemies'

interface Props {
  enemy: EnemyCombatState
  intent: EnemyAction
}

const INTENT_ICON: Record<string, string> = {
  attack: '⚔️',
  block:  '🛡',
  buff:   '✨',
}

export default function EnemyPanel({ enemy, intent }: Props) {
  const def = ENEMIES[enemy.defId]
  const hpPct = Math.max(0, enemy.hp / enemy.maxHp) * 100
  const { status } = enemy

  return (
    <div style={{
      background: 'var(--bg2)',
      border: '1px solid var(--border)',
      borderRadius: 8,
      padding: '16px 20px',
      width: '100%',
      maxWidth: 480,
    }}>
      {/* Name row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <span style={{ fontWeight: 700, fontSize: 18, color: def.isBoss ? 'var(--yellow)' : def.isElite ? 'var(--accent)' : 'var(--text)' }}>
          {def.isBoss ? '👑 ' : def.isElite ? '⭐ ' : '👹 '}{def.name}
        </span>
        <span style={{ fontSize: 13 }}>
          <span style={{ color: 'var(--red)', fontWeight: 700 }}>{enemy.hp}</span>
          <span style={{ color: 'var(--text-dim)' }}> / {enemy.maxHp}</span>
        </span>
      </div>

      {/* HP bar */}
      <div style={{ background: '#333', borderRadius: 4, height: 8, marginBottom: 12 }}>
        <div style={{ width: `${hpPct}%`, background: 'var(--red)', height: '100%', borderRadius: 4, transition: 'width 0.3s' }} />
      </div>

      {/* Block + status */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
        {enemy.block > 0 && (
          <Badge label={`🛡 ${enemy.block}`} color="var(--blue)" />
        )}
        {status.strength > 0 && <Badge label={`力量 +${status.strength}`} color="var(--orange)" />}
        {status.vulnerable > 0 && <Badge label={`易伤 ${status.vulnerable}`} color="var(--red)" />}
        {status.weak > 0 && <Badge label={`虚弱 ${status.weak}`} color="#a78bfa" />}
      </div>

      {/* Intent */}
      <div style={{
        background: '#0f0f1a',
        border: '1px dashed var(--border)',
        borderRadius: 6,
        padding: '8px 12px',
        display: 'flex',
        alignItems: 'center',
        gap: 8,
      }}>
        <span style={{ fontSize: 16 }}>{INTENT_ICON[intent.type]}</span>
        <span style={{ fontSize: 13, color: 'var(--text-dim)' }}>意图：</span>
        <span style={{ fontSize: 14, fontWeight: 600, color: intent.type === 'attack' ? 'var(--red)' : intent.type === 'block' ? 'var(--blue)' : 'var(--yellow)' }}>
          {intent.label}
        </span>
      </div>
    </div>
  )
}

function Badge({ label, color }: { label: string; color: string }) {
  return (
    <span style={{
      background: color + '22',
      border: `1px solid ${color}`,
      color, borderRadius: 4,
      padding: '2px 8px', fontSize: 12,
    }}>
      {label}
    </span>
  )
}
