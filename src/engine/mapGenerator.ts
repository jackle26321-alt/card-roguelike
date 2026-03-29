import { MapNode, GameMap, NodeType } from '../types'

function uid() { return Math.random().toString(36).slice(2, 8) }
function shuffle<T>(a: T[]): T[] { return [...a].sort(() => Math.random() - 0.5) }

// Each layer: how many nodes, and which types are in the pool
const LAYERS: Array<{ count: number; pool: NodeType[] }> = [
  { count: 3, pool: ['combat', 'combat', 'event']   },  // 0
  { count: 3, pool: ['combat', 'combat', 'event']   },  // 1
  { count: 3, pool: ['combat', 'shop',   'event']   },  // 2
  { count: 2, pool: ['rest',   'combat']             },  // 3  ← guaranteed rest
  { count: 3, pool: ['elite',  'combat', 'shop']    },  // 4  ← guaranteed elite + shop
  { count: 2, pool: ['elite',  'rest']               },  // 5  ← rest before boss
  { count: 1, pool: ['boss']                         },  // 6
]

export function generateMap(): GameMap {
  // Build nodes per layer
  const layerNodes: MapNode[][] = LAYERS.map(({ count, pool }, layer) => {
    const types = shuffle([...pool])
    return Array.from({ length: count }, (_, col) => ({
      id: uid(),
      type: types[col % types.length] as NodeType,
      layer, col,
      nextIds: [],
      visited: false,
    }))
  })

  // Connect each layer to the next
  for (let layer = 0; layer < layerNodes.length - 1; layer++) {
    const curr = layerNodes[layer]
    const next = layerNodes[layer + 1]
    const reached = new Set<string>()

    curr.forEach((node, i) => {
      // Primary connection: map column index proportionally
      const pri = next[Math.round((i / (curr.length - 1 || 1)) * (next.length - 1))]
      node.nextIds.push(pri.id)
      reached.add(pri.id)

      // Optional extra branch (50% chance)
      if (Math.random() > 0.5 && next.length > 1) {
        const sec = next[(next.indexOf(pri) + 1) % next.length]
        if (!node.nextIds.includes(sec.id)) { node.nextIds.push(sec.id); reached.add(sec.id) }
      }
    })

    // Guarantee every next node is reachable
    next.forEach(n => {
      if (!reached.has(n.id)) {
        const src = curr[Math.floor(Math.random() * curr.length)]
        if (!src.nextIds.includes(n.id)) src.nextIds.push(n.id)
      }
    })
  }

  const nodes = layerNodes.flat()
  return {
    nodes,
    availableNodeIds: layerNodes[0].map(n => n.id),  // all layer-0 nodes available at start
    completedNodeIds: [],
  }
}
