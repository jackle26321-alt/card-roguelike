import { RELICS } from '../data/relics'

interface Props {
  relics: string[]
}

export default function RelicBar({ relics }: Props) {
  if (relics.length === 0) return null

  return (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      {relics.map(rid => {
        const def = RELICS[rid]
        if (!def) return null
        return (
          <div
            key={rid}
            title={`${def.name}: ${def.description}`}
            style={{
              width: 32, height: 32,
              borderRadius: 6,
              background: 'var(--bg2)',
              border: '1px solid var(--border)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 16,
              cursor: 'default',
              transition: 'border-color 0.15s',
            }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--accent)')}
            onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
          >
            {def.icon}
          </div>
        )
      })}
    </div>
  )
}
