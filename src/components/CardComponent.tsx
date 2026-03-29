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
  attack: '攻击', skill: '技能', power: '能力',
}
const RARITY_BORDER: Record<string, string> = {
  starter:  '#444',
  common:   '#666',
  uncommon: 'var(--blue)',
  rare:     'var(--yellow)',
}

export default function CardComponent({ card, energy, onClick, disabled }: Props) {
  const def = CARDS[card.defId]
  if (!def) return null

  const unplayable = def.cost === -1
  const cantAfford = !unplayable && energy < def.cost
  const inactive   = disabled || unplayable || cantAfford
  const typeColor  = TYPE_COLOR[def.type] ?? '#888'

  const base: CSSProperties = {
    width: 88,
    minHeight: 128,
    background: 'linear-gradient(170deg, #1c1c30, #14142a)',
    border: `2px solid ${RARITY_BORDER[def.rarity] ?? '#666'}`,
    borderRadius: 10,
    padding: '8px 6px',
    cursor: inactive ? 'not-allowed' : 'pointer',
    opacity: inactive ? 0.4 : 1,
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    transition: 'transform 0.15s cubic-bezier(.2,0,.2,1.4), box-shadow 0.15s, opacity 0.2s',
    userSelect: 'none',
    flexShrink: 0,
    position: 'relative',
  }

  return (
    <div
      style={base}
      onClick={inactive ? undefined : onClick}
      onMouseEnter={e => {
        if (inactive) return
        const el = e.currentTarget as HTMLDivElement
        el.style.transform = 'translateY(-14px) scale(1.08)'
        el.style.boxShadow = `0 10px 28px ${typeColor}55, 0 0 0 1px ${typeColor}44`
        el.style.zIndex = '10'
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLDivElement
        el.style.transform = ''
        el.style.boxShadow = ''
        el.style.zIndex = ''
      }}
      onMouseDown={e => {
        if (inactive) return
        const el = e.currentTarget as HTMLDivElement
        el.style.transform = 'translateY(-6px) scale(0.95)'
        el.style.boxShadow = `0 4px 12px ${typeColor}33`
      }}
      onMouseUp={e => {
        if (inactive) return
        const el = e.currentTarget as HTMLDivElement
        el.style.transform = 'translateY(-14px) scale(1.08)'
        el.style.boxShadow = `0 10px 28px ${typeColor}55`
      }}
    >
      {/* Cost orb */}
      <div style={{
        alignSelf: 'flex-end',
        background: unplayable
          ? '#444'
          : `radial-gradient(circle at 35% 35%, #aa88ff, #5533bb)`,
        color: '#fff',
        borderRadius: '50%',
        width: 22, height: 22,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 13, fontWeight: 800,
        boxShadow: unplayable ? 'none' : '0 0 6px #8844ff88',
      }}>
        {unplayable ? 'X' : def.cost}
      </div>

      {/* Type badge */}
      <div style={{
        fontSize: 10, color: typeColor, fontWeight: 700,
        letterSpacing: 0.8, textTransform: 'uppercase',
      }}>
        {TYPE_LABEL[def.type]}
      </div>

      {/* Name */}
      <div style={{ fontSize: 13, fontWeight: 800, color: '#eee', lineHeight: 1.2 }}>
        {def.name}
      </div>

      {/* Divider */}
      <div style={{ height: 1, background: `${typeColor}33`, margin: '2px 0' }} />

      {/* Description */}
      <div style={{ fontSize: 11, color: '#999', lineHeight: 1.45, flex: 1 }}>
        {def.description}
      </div>

      {/* Type color accent bar at bottom */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        height: 3, borderRadius: '0 0 8px 8px',
        background: `linear-gradient(90deg, transparent, ${typeColor}88, transparent)`,
        opacity: inactive ? 0 : 1,
      }} />
    </div>
  )
}
