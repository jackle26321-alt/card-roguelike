import { useGameStore } from '../store/gameStore'
import { getEnemyIntent } from '../engine/battleEngine'
import EnemyPanel from '../components/EnemyPanel'
import PlayerPanel from '../components/PlayerPanel'
import CardComponent from '../components/CardComponent'
import RelicBar from '../components/RelicBar'

export default function BattleView() {
  const { battle, run, playCard, endTurn } = useGameStore(s => ({
    battle: s.battle, run: s.run, playCard: s.playCard, endTurn: s.endTurn,
  }))

  if (!battle) return null

  const intent = getEnemyIntent(battle)
  const isPlayerTurn = battle.phase === 'player_turn'

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      padding: '16px 20px',
      gap: 12,
      maxWidth: 900,
      margin: '0 auto',
    }}>
      {/* Relic bar */}
      {run && <RelicBar relics={run.relics} />}

      {/* Turn indicator */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 13, color: 'var(--text-dim)' }}>第 {battle.turn} 回合</span>
        <span style={{
          fontSize: 12, padding: '3px 10px', borderRadius: 12,
          background: isPlayerTurn ? 'var(--green)22' : 'var(--red)22',
          color: isPlayerTurn ? 'var(--green)' : 'var(--red)',
          border: `1px solid ${isPlayerTurn ? 'var(--green)' : 'var(--red)'}`,
        }}>
          {isPlayerTurn ? '你的回合' : '敌方回合'}
        </span>
      </div>

      {/* Enemy area */}
      <div style={{ display: 'flex', justifyContent: 'center', flex: 1, alignItems: 'center' }}>
        <EnemyPanel enemy={battle.enemy} intent={intent} />
      </div>

      {/* Player panel */}
      <PlayerPanel
        player={battle.player}
        energy={battle.energy}
        maxEnergy={battle.maxEnergy}
        drawCount={battle.drawPile.length}
        discardCount={battle.discardPile.length}
      />

      {/* Hand */}
      <div style={{
        display: 'flex',
        gap: 8,
        justifyContent: 'center',
        flexWrap: 'wrap',
        minHeight: 140,
        alignItems: 'flex-end',
        padding: '4px 0',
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
          <p style={{ color: 'var(--text-dim)', fontSize: 13, alignSelf: 'center' }}>手牌为空</p>
        )}
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', paddingBottom: 8 }}>
        <button
          className="btn"
          onClick={endTurn}
          disabled={!isPlayerTurn}
          style={{ background: 'var(--red)', minWidth: 120 }}
        >
          结束回合
        </button>
      </div>
    </div>
  )
}
