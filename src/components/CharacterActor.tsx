/**
 * CharacterActor — renders a character as a battlefield entity, NOT a card.
 *
 * Visual layout (top → bottom):
 *   [intent badge]   ← enemy only, floats above
 *   [HP bar]         ← health indicator
 *   [sprite + glow]  ← the character, no rectangular frame
 *   [ground shadow]  ← contact with battlefield floor
 *   [name]
 *   [status badges]
 */
import { RefObject } from 'react'
import { StatusEffects } from '../types'

export interface FloatEntry {
  id: number
  text: string
  color: string
}

export interface IntentInfo {
  icon: string
  label: string
  color: string
  pulseClass: string
}

interface Props {
  sprite: React.ReactNode     // SVG or emoji — the character visual
  name: string
  hp: number
  maxHp: number
  block: number
  status: StatusEffects
  isPlayer: boolean
  floats: FloatEntry[]
  actorRef: RefObject<HTMLDivElement>
  auraColor: string           // rgba — circular glow color
  intent?: IntentInfo         // enemy only
}

// ── HP bar ────────────────────────────────────────────────────

function HpBar({ hp, maxHp }: { hp: number; maxHp: number }) {
  const pct = Math.max(0, (hp / maxHp) * 100)
  const col = pct > 50 ? '#44cc66' : pct > 25 ? '#e8a020' : '#ee3333'
  return (
    <div style={{ width: '100%' }}>
      <div style={{
        display: 'flex', justifyContent: 'space-between',
        fontSize: 11, marginBottom: 3, color: '#777',
      }}>
        <span>HP</span>
        <span style={{ color: col, fontWeight: 700 }}>{hp}/{maxHp}</span>
      </div>
      <div style={{
        height: 5, background: '#0a0a18', borderRadius: 3,
        overflow: 'hidden', border: '1px solid #1a1a30',
      }}>
        <div style={{
          height: '100%', width: `${pct}%`,
          background: `linear-gradient(90deg, ${col}bb, ${col})`,
          borderRadius: 3,
          boxShadow: `0 0 6px ${col}88`,
          transition: 'width 0.55s cubic-bezier(.4,0,.2,1), background 0.5s',
        }} />
      </div>
    </div>
  )
}

// ── Status badges ─────────────────────────────────────────────

function StatusBadges({ status }: { status: StatusEffects }) {
  const list = [
    status.strength    > 0 && { icon: '💪', val: status.strength,    col: '#ff6666' },
    status.vulnerable  > 0 && { icon: '🔻', val: status.vulnerable,  col: '#e07020' },
    status.weak        > 0 && { icon: '⬇️', val: status.weak,        col: '#ccaa00' },
    status.metallicize > 0 && { icon: '🔩', val: status.metallicize, col: '#4488ff' },
  ].filter(Boolean) as { icon: string; val: number; col: string }[]

  if (!list.length) return <div style={{ height: 18 }} />
  return (
    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', justifyContent: 'center' }}>
      {list.map((b, i) => (
        <span key={i} style={{
          fontSize: 10, padding: '2px 5px', borderRadius: 4,
          background: b.col + '20', border: `1px solid ${b.col}77`, color: b.col,
        }}>
          {b.icon}{b.val}
        </span>
      ))}
    </div>
  )
}

// ── Main ──────────────────────────────────────────────────────

export default function CharacterActor({
  sprite, name, hp, maxHp, block, status,
  isPlayer, floats, actorRef, auraColor, intent,
}: Props) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', gap: 6,
      minWidth: 140,
    }}>

      {/* ── Intent badge (enemy only) ─── */}
      {intent && (
        <div
          className={intent.pulseClass}
          style={{
            background: intent.color + '18',
            border: `1.5px solid ${intent.color}`,
            borderRadius: 20,
            padding: '5px 14px',
            fontSize: 12, fontWeight: 700,
            color: intent.color,
            display: 'flex', gap: 6, alignItems: 'center',
            letterSpacing: 0.3,
            whiteSpace: 'nowrap',
          }}
        >
          {intent.icon} {intent.label}
        </div>
      )}
      {/* Spacer so player aligns with enemy when intent is absent */}
      {!intent && <div style={{ height: 30 }} />}

      {/* ── HP bar ───────────────────── */}
      <div style={{ width: 130 }}>
        <HpBar hp={hp} maxHp={maxHp} />
      </div>

      {/* ── Sprite area ──────────────── */}
      {/*
        KEY: no rectangle, no border, no solid background.
        The character stands freely. Info floats around them.
      */}
      <div
        ref={actorRef}
        style={{ position: 'relative', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}
      >
        {/* Floating damage/block numbers */}
        {floats.map(f => (
          <div key={f.id} className="float-num" style={{ color: f.color }}>{f.text}</div>
        ))}

        {/* Circular ambient glow — NOT a card frame */}
        <div style={{
          position: 'absolute',
          width: 100, height: 100,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${auraColor} 0%, transparent 70%)`,
          top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          pointerEvents: 'none',
        }} />

        {/* Character sprite with breathing */}
        <div className={isPlayer ? 'char-breathe' : 'char-breathe-slow'}>
          {sprite}
        </div>

        {/* Block badge — floating to the right, NOT inside a card */}
        {block > 0 && (
          <div style={{
            position: 'absolute', right: -40, top: 8,
            background: 'linear-gradient(135deg, #1a44bb, #3366ee)',
            border: '1px solid #4488ff',
            borderRadius: 8,
            padding: '4px 8px',
            fontSize: 12, fontWeight: 800, color: '#cce4ff',
            boxShadow: '0 0 12px #4488ff66',
            display: 'flex', gap: 4, alignItems: 'center',
            whiteSpace: 'nowrap',
          }}>
            🛡 {block}
          </div>
        )}
      </div>

      {/* ── Ground shadow ─────────────── */}
      <div style={{
        width: 64, height: 10, borderRadius: '50%',
        background: 'radial-gradient(ellipse, rgba(0,0,0,0.6) 0%, transparent 70%)',
        marginTop: -8, flexShrink: 0,
      }} />

      {/* ── Name ─────────────────────── */}
      <div style={{
        fontSize: 12, fontWeight: 700,
        color: isPlayer ? '#8aacdd' : '#cc8888',
        letterSpacing: 0.5,
      }}>
        {name}
      </div>

      {/* ── Status badges ─────────────── */}
      <StatusBadges status={status} />
    </div>
  )
}
