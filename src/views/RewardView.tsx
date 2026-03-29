import { useGameStore } from '../store/gameStore'
import { CARDS } from '../data/cards'
import { RELICS } from '../data/relics'

const TYPE_COLOR: Record<string, string> = {
  attack: 'var(--red)',
  skill:  'var(--blue)',
  power:  'var(--accent)',
}

export default function RewardView() {
  const { reward, takeRewardCard, skipReward } = useGameStore()

  if (!reward) return null

  return (
    <div className="view" style={{ gap: 32 }}>
      <div style={{ textAlign: 'center' }}>
        <h2 style={{ color: 'var(--yellow)', fontSize: 28 }}>战斗胜利！</h2>
        <p style={{ color: 'var(--text-dim)', marginTop: 4 }}>
          获得 <span style={{ color: 'var(--yellow)', fontWeight: 700 }}>{reward.gold} 金币</span>
        </p>
      </div>

      {/* Relic reward (elite/boss battles) */}
      {reward.relicReward && (() => {
        const relic = RELICS[reward.relicReward]
        return relic ? (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 12,
            padding: '12px 16px', borderRadius: 8,
            background: 'var(--bg2)', border: '1px solid var(--accent)',
          }}>
            <span style={{ fontSize: 28 }}>{relic.icon}</span>
            <div>
              <div style={{ fontWeight: 700, color: 'var(--accent)' }}>{relic.name}</div>
              <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>{relic.description}</div>
            </div>
            <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--accent)', padding: '2px 8px', background: 'var(--accent)22', borderRadius: 4 }}>
              已获得遗物
            </span>
          </div>
        ) : null
      })()}

      <div>
        <p style={{ textAlign: 'center', color: 'var(--text-dim)', marginBottom: 16, fontSize: 14 }}>
          选择一张卡牌加入卡组
        </p>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
          {reward.cardChoices.map(cardId => {
            const def = CARDS[cardId]
            if (!def) return null
            return (
              <button
                key={cardId}
                onClick={() => takeRewardCard(cardId)}
                style={{
                  background: 'var(--bg2)',
                  border: `2px solid ${TYPE_COLOR[def.type]}`,
                  borderRadius: 10,
                  padding: '16px 20px',
                  width: 160,
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'transform 0.1s, border-color 0.1s',
                  color: 'var(--text)',
                }}
                onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-4px)')}
                onMouseLeave={e => (e.currentTarget.style.transform = '')}
              >
                <div style={{ fontSize: 10, color: TYPE_COLOR[def.type], marginBottom: 4 }}>
                  {def.rarity.toUpperCase()} · ⚡{def.cost}
                </div>
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 8 }}>{def.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-dim)', lineHeight: 1.5 }}>{def.description}</div>
              </button>
            )
          })}
        </div>
      </div>

      <button className="btn-ghost" onClick={skipReward}>
        跳过（不取卡牌）
      </button>
    </div>
  )
}
