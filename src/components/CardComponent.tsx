import { CSSProperties } from 'react'
import { CardInstance } from '../types'
import { CARDS } from '../data/cards'

interface Props {
  card: CardInstance
  energy: number
  onClick: () => void
  disabled?: boolean
}

const TYPE_COLOR: Record<string, string> = {
  attack: 'var(--red)',
  skill:  'var(--blue)',
  power:  'var(--accent)',
}

const TYPE_LABEL: Record<string, string> = {
  attack: '攻击',
  skill:  '技能',
  power:  '能力',
}

const RARITY_BORDER: Record<string, string> = {
  starter:  '#555',
  common:   '#777',
  uncommon: 'var(--blue)',
  rare:     'var(--yellow)',
}

export default function CardComponent({ card, energy, onClick, disabled }: Props) {
  const def = CARDS[card.defId]
  if (!def) return null

  const unplayable = def.cost === -1
  const cantAfford = !unplayable && energy < def.cost
  const inactive   = disabled || unplayable || cantAfford

  const style: CSSProperties = {
    width: 88,
    minHeight: 128,
    background: '#1a1a2e',
    border: `2px solid ${RARITY_BORDER[def.rarity] ?? '#777'}`,
    borderRadius: 8,
    padding: '8px 6px',
    cursor: inactive ? 'not-allowed' : 'pointer',
    opacity: inactive ? 0.45 : 1,
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    transition: 'transform 0.1s, box-shadow 0.1s',
    userSelect: 'none',
    flexShrink: 0,
  }

  return (
    <div
      style={style}
      onClick={inactive ? undefined : onClick}
      onMouseEnter={e => { if (!inactive) (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-10px) scale(1.05)' }}
      onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform = '' }}
    >
      {/* Cost */}
      <div style={{
        alignSelf: 'flex-end',
        background: unplayable ? '#555' : 'var(--accent2)',
        color: '#fff',
        borderRadius: '50%',
        width: 22, height: 22,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 13, fontWeight: 700,
      }}>
        {unplayable ? 'X' : def.cost}
      </div>

      {/* Type badge */}
      <div style={{ fontSize: 10, color: TYPE_COLOR[def.type], fontWeight: 600, letterSpacing: 0.5 }}>
        {TYPE_LABEL[def.type]}
      </div>

      {/* Name */}
      <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)', lineHeight: 1.2 }}>
        {def.name}
      </div>

      {/* Divider */}
      <div style={{ height: 1, background: '#333', margin: '2px 0' }} />

      {/* Description */}
      <div style={{ fontSize: 11, color: 'var(--text-dim)', lineHeight: 1.4, flex: 1 }}>
        {def.description}
      </div>
    </div>
  )
}
