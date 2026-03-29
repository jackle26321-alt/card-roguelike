import { useEffect, useRef, useState } from 'react'
import { useGameStore } from '../store/gameStore'
import CardComponent from '../components/CardComponent'
import RelicBar from '../components/RelicBar'
import BattleStage from '../components/BattleStage'
import '../styles/battle.css'

export default function BattleView() {
  const { battle, run, playCard, endTurn } = useGameStore(s => ({
    battle: s.battle, run: s.run, playCard: s.playCard, endTurn: s.endTurn,
  }))

  // Turn banner
  const [banner, setBanner] = useState<'player' | 'enemy' | null>(null)
  const prevTurn  = useRef(1)
  const prevPhase = useRef<string>('player_turn')

  useEffect(() => {
    if (!battle) return
    const turnChanged  = battle.turn > prevTurn.current
    const phaseChanged = battle.phase !== prevPhase.current

    if (turnChanged || phaseChanged) {
      if (battle.phase === 'player_turn' && battle.turn > 1) {
        setBanner('player')
        setTimeout(() => setBanner(null), 1300)
      }
    }
    prevTurn.current  = battle.turn
    prevPhase.current = battle.phase
  }, [battle?.turn, battle?.phase])

  if (!battle) return null
  const isPlayerTurn = battle.phase === 'player_turn'

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      maxWidth: 860,
      margin: '0 auto',
      padding: '10px 16px 8px',
      gap: 8,
      boxSizing: 'border-box',
    }}>

      {/* ── Turn banner overlay ──────────────── */}
      {banner && (
        <div className={`turn-banner ${banner === 'player' ? 'turn-banner-player' : 'turn-banner-enemy'}`}>
          {banner === 'player' ? '⚡ 你的回合' : '💀 敌方行动'}
        </div>
      )}

      {/* ── Top resource bar ────────────────── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr auto 1fr',
        alignItems: 'center',
        flexShrink: 0,
        gap: 8,
      }}>
        {/* Left: relics */}
        <div>{run && <RelicBar relics={run.relics} />}</div>

        {/* Center: turn + phase pill */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 12, color: '#666' }}>回合 {battle.turn}</span>
          <div style={{
            fontSize: 11, padding: '3px 12px', borderRadius: 20, fontWeight: 700,
            background: isPlayerTurn ? '#44cc6622' : '#ff333322',
            color:      isPlayerTurn ? '#44cc66'   : '#ff5555',
            border: `1px solid ${isPlayerTurn ? '#44cc6688' : '#ff555588'}`,
            transition: 'all 0.4s',
          }}>
            {isPlayerTurn ? '你的回合' : '敌方回合'}
          </div>
        </div>

        {/* Right: energy + deck counts */}
        <div style={{ display: 'flex', gap: 14, alignItems: 'center', justifyContent: 'flex-end' }}>
          {/* Energy orbs */}
          <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
            {Array.from({ length: battle.maxEnergy }).map((_, i) => (
              <div key={i} style={{
                width: 14, height: 14, borderRadius: '50%',
                background: i < battle.energy
                  ? 'radial-gradient(circle at 35% 35%, #aa88ff, #6644cc)'
                  : '#1a1a2e',
                border: `1px solid ${i < battle.energy ? '#8866ee' : '#333'}`,
                boxShadow: i < battle.energy ? '0 0 6px #8844ff88' : 'none',
                transition: 'all 0.3s',
              }} />
            ))}
            <span style={{ fontSize: 12, color: '#8866ee', fontWeight: 700, marginLeft: 3 }}>
              {battle.energy}/{battle.maxEnergy}
            </span>
          </div>
          {/* Deck/discard */}
          <span style={{ fontSize: 12, color: '#555' }}>
            🃏{battle.drawPile.length} · 🗑{battle.discardPile.length}
          </span>
        </div>
      </div>

      {/* ── Battle stage ──────────────────────── */}
      <div style={{ flex: 1, minHeight: 0 }}>
        <BattleStage battle={battle} />
      </div>

      {/* ── Hand ─────────────────────────────── */}
      <div style={{
        display: 'flex',
        gap: 7,
        justifyContent: 'center',
        flexWrap: 'wrap',
        alignItems: 'flex-end',
        minHeight: 136,
        padding: '2px 0',
        flexShrink: 0,
      }}>
        {battle.hand.map(card => (
          <CardComponent
            key={card.instanceId}
            card={card}
            energy={battle.energy}
            onClick={() => playCard(card.instanceId)}
            disabled={!isPlayerTurn}
          />
        ))}
        {battle.hand.length === 0 && isPlayerTurn && (
          <p style={{ color: '#444', fontSize: 13, alignSelf: 'center' }}>手牌为空</p>
        )}
      </div>

      {/* ── End turn ─────────────────────────── */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', flexShrink: 0, paddingBottom: 4 }}>
        <button
          className="btn"
          onClick={endTurn}
          disabled={!isPlayerTurn}
          style={{
            minWidth: 130,
            background: isPlayerTurn
              ? 'linear-gradient(135deg, #cc2222, #991111)'
              : '#222',
            border: isPlayerTurn ? '1px solid #ee3333' : '1px solid #333',
            boxShadow: isPlayerTurn ? '0 0 16px #cc222244' : 'none',
            transition: 'all 0.3s',
            fontWeight: 700,
            letterSpacing: 1,
          }}
        >
          结束回合
        </button>
      </div>
    </div>
  )
}
