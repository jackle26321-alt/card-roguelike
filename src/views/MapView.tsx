import { useGameStore } from '../store/gameStore'
import { MapNode, NodeType } from '../types'
import { CARDS } from '../data/cards'
import RelicBar from '../components/RelicBar'

const NODE_ICON: Record<NodeType, string> = {
  combat: '⚔️', elite: '⭐', rest: '🏕',
  shop: '🛒', event: '❓', boss: '💀',
}
const NODE_COLOR: Record<NodeType, string> = {
  combat: 'var(--red)',     elite:  'var(--accent)',
  rest:   'var(--green)',   shop:   'var(--yellow)',
  event:  'var(--blue)',    boss:   'var(--orange)',
}
const NODE_LABEL: Record<NodeType, string> = {
  combat: '普通战斗', elite: '精英战斗', rest: '休息点',
  shop: '商店', event: '随机事件', boss: 'Boss 战',
}

const MAP_W = 420
const LAYER_H = 76
const R = 22   // node radius
const LAYERS = 7

export default function MapView() {
  const { run, selectNode } = useGameStore(s => ({ run: s.run, selectNode: s.selectNode }))
  if (!run) return null

  const { map } = run
  const svgH = LAYERS * LAYER_H + R * 2

  // Count nodes per layer for x positioning
  const layerCount: Record<number, number> = {}
  map.nodes.forEach(n => { layerCount[n.layer] = (layerCount[n.layer] ?? 0) + 1 })

  const pos = (node: MapNode) => ({
    x: ((node.col + 0.5) / layerCount[node.layer]) * MAP_W,
    y: node.layer * LAYER_H + R + 8,
  })

  const isAvail = (id: string) => map.availableNodeIds.includes(id)
  const isDone  = (id: string) => map.completedNodeIds.includes(id)

  // Current highest completed layer (for "you are here" line)
  const maxDoneLayer = map.completedNodeIds.length > 0
    ? Math.max(...map.completedNodeIds.map(id => map.nodes.find(n => n.id === id)!.layer))
    : -1

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', padding: '16px 20px', maxWidth: 600, margin: '0 auto' }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
        <h2 style={{ color: 'var(--accent)' }}>地图</h2>
        <div style={{ display: 'flex', gap: 16, fontSize: 14 }}>
          <span style={{ color: 'var(--red)' }}>❤️ {run.hp}/{run.maxHp}</span>
          <span style={{ color: 'var(--yellow)' }}>💰 {run.gold}</span>
          <span style={{ color: 'var(--text-dim)' }}>🃏 {run.deck.length}张</span>
        </div>
      </div>
      <RelicBar relics={run.relics} />

      {/* Map canvas */}
      <div style={{ flex: 1, display: 'flex', justifyContent: 'center', overflowY: 'auto', paddingBottom: 8 }}>
        <div style={{ position: 'relative', width: MAP_W, height: svgH, flexShrink: 0 }}>

          {/* Connection lines */}
          <svg width={MAP_W} height={svgH}
            style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}>
            {map.nodes.map(node =>
              node.nextIds.map(nid => {
                const next = map.nodes.find(n => n.id === nid)!
                const a = pos(node), b = pos(next)
                const active = isDone(node.id)
                return (
                  <line key={`${node.id}-${nid}`}
                    x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                    stroke={active ? '#3a4080' : '#1e1e30'}
                    strokeWidth={active ? 2 : 1.5}
                  />
                )
              })
            )}
          </svg>

          {/* Nodes */}
          {map.nodes.map(node => {
            const { x, y } = pos(node)
            const avail = isAvail(node.id)
            const done  = isDone(node.id)
            const color = NODE_COLOR[node.type]

            return (
              <button
                key={node.id}
                title={NODE_LABEL[node.type]}
                onClick={() => avail && selectNode(node.id)}
                style={{
                  position: 'absolute',
                  left: x - R, top: y - R,
                  width: R * 2, height: R * 2,
                  borderRadius: '50%',
                  background: done ? '#1a1a2e' : avail ? '#16213e' : '#0f0f1a',
                  border: `2px solid ${done ? '#444' : avail ? color : '#1e1e30'}`,
                  cursor: avail ? 'pointer' : 'default',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: done ? 12 : 15,
                  opacity: done ? 0.45 : avail ? 1 : 0.3,
                  boxShadow: avail ? `0 0 12px ${color}88` : 'none',
                  transition: 'transform 0.15s, box-shadow 0.15s',
                  zIndex: 1,
                }}
                onMouseEnter={e => { if (avail) e.currentTarget.style.transform = 'scale(1.2)' }}
                onMouseLeave={e => { e.currentTarget.style.transform = '' }}
              >
                {done ? '✓' : NODE_ICON[node.type]}
              </button>
            )
          })}

          {/* Layer labels on the right */}
          {Array.from({ length: LAYERS }, (_, layer) => {
            const y = layer * LAYER_H + R + 8
            const isCurrentLayer = layer === maxDoneLayer + 1
            return (
              <div key={layer} style={{
                position: 'absolute', right: -60, top: y - 10,
                fontSize: 11, color: isCurrentLayer ? 'var(--green)' : 'var(--text-dim)',
                whiteSpace: 'nowrap',
              }}>
                {layer === 6 ? 'Boss' : `第${layer + 1}层`}
              </div>
            )
          })}
        </div>
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 8, paddingTop: 8, borderTop: '1px solid var(--border)' }}>
        {(Object.keys(NODE_ICON) as NodeType[]).map(t => (
          <span key={t} style={{ fontSize: 12, color: NODE_COLOR[t] }}>
            {NODE_ICON[t]} {NODE_LABEL[t]}
          </span>
        ))}
      </div>

      {/* Deck preview */}
      <details style={{ marginTop: 8, cursor: 'pointer' }}>
        <summary style={{ color: 'var(--text-dim)', fontSize: 13 }}>查看卡组（{run.deck.length} 张）</summary>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 8 }}>
          {run.deck.map((id, i) => (
            <span key={i} style={{ fontSize: 11, padding: '2px 7px', borderRadius: 4, background: 'var(--bg3)', color: 'var(--text-dim)', border: '1px solid var(--border)' }}>
              {CARDS[id]?.name ?? id}
            </span>
          ))}
        </div>
      </details>

      <button className="btn-ghost" style={{ marginTop: 12, fontSize: 12 }} onClick={() => useGameStore.getState().goTo('gameover')}>
        放弃本局
      </button>
    </div>
  )
}
