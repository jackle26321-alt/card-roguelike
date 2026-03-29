import { useGameStore } from '../store/gameStore'
import { CARDS } from '../data/cards'

const TYPE_COLOR: Record<string, string> = {
  attack: 'var(--red)', skill: 'var(--blue)', power: 'var(--accent)',
}

export default function ShopView() {
  const { run, shopInventory, buyCard, leaveShop } = useGameStore(s => ({
    run: s.run,
    shopInventory: s.shopInventory,
    buyCard: s.buyCard,
    leaveShop: s.leaveShop,
  }))

  if (!run || !shopInventory) return null

  return (
    <div className="view" style={{ gap: 24, alignItems: 'stretch', maxWidth: 640, margin: '0 auto', width: '100%' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ color: 'var(--yellow)' }}>🛒 商店</h2>
        <span style={{ color: 'var(--yellow)', fontWeight: 700, fontSize: 18 }}>
          💰 {run.gold} 金币
        </span>
      </div>

      <p style={{ color: 'var(--text-dim)', fontSize: 13, marginTop: -16 }}>
        选择要购买的卡牌
      </p>

      {/* Card grid */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {shopInventory.map(({ cardId, price }) => {
          const def = CARDS[cardId]
          if (!def) return null
          const canAfford = run.gold >= price
          const color = TYPE_COLOR[def.type]

          return (
            <div key={cardId} style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              padding: '12px 16px',
              background: 'var(--bg2)',
              border: `1px solid ${canAfford ? 'var(--border)' : '#222'}`,
              borderRadius: 8,
              opacity: canAfford ? 1 : 0.5,
            }}>
              {/* Type badge */}
              <div style={{
                width: 40, height: 40, borderRadius: 6, flexShrink: 0,
                background: color + '22', border: `1px solid ${color}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 18,
              }}>
                {def.type === 'attack' ? '⚔️' : def.type === 'skill' ? '🛡' : '✨'}
              </div>

              {/* Card info */}
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 2 }}>
                  <span style={{ fontWeight: 700 }}>{def.name}</span>
                  <span style={{ fontSize: 11, color: color, padding: '1px 5px', background: color + '22', borderRadius: 3 }}>
                    {def.rarity} · ⚡{def.cost}
                  </span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>{def.description}</div>
              </div>

              {/* Price + buy */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                <span style={{ color: 'var(--yellow)', fontWeight: 700 }}>{price} 金</span>
                <button
                  className="btn"
                  onClick={() => buyCard(cardId)}
                  disabled={!canAfford}
                  style={{ padding: '5px 14px', fontSize: 13 }}
                >
                  购买
                </button>
              </div>
            </div>
          )
        })}

        {shopInventory.length === 0 && (
          <p style={{ color: 'var(--text-dim)', textAlign: 'center', padding: '24px 0' }}>
            已售罄
          </p>
        )}
      </div>

      <button className="btn-ghost" onClick={leaveShop} style={{ alignSelf: 'center', marginTop: 8 }}>
        离开商店
      </button>
    </div>
  )
}
