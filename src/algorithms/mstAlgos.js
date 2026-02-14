/**
 * Graph: { nodes: [{ id, x, y }], edges: [{ from, to, weight }] }
 * Yields steps for MST visualization.
 */

function findParent(parent, i) {
  if (parent[i] !== i) parent[i] = findParent(parent, parent[i])
  return parent[i]
}

function union(parent, rank, x, y) {
  const px = findParent(parent, x)
  const py = findParent(parent, y)
  if (rank[px] < rank[py]) parent[px] = py
  else if (rank[px] > rank[py]) parent[py] = px
  else {
    parent[py] = px
    rank[px]++
  }
}

export function* kruskal(nodes, edges) {
  const sortedEdges = [...edges].sort((a, b) => a.weight - b.weight)
  const parent = nodes.map((_, i) => i)
  const rank = nodes.map(() => 0)
  const mstEdges = []
  const nodeIds = nodes.map((n) => n.id)

  for (const edge of sortedEdges) {
    const fromIdx = nodeIds.indexOf(edge.from)
    const toIdx = nodeIds.indexOf(edge.to)
    if (fromIdx === -1 || toIdx === -1) continue
    yield { mstEdges: [...mstEdges], considering: edge, phase: 'check' }
    const px = findParent(parent, fromIdx)
    const py = findParent(parent, toIdx)
    if (px !== py) {
      union(parent, rank, fromIdx, toIdx)
      mstEdges.push(edge)
      yield { mstEdges: [...mstEdges], considering: edge, phase: 'add' }
    }
  }
  yield { mstEdges: [...mstEdges], considering: null, done: true }
}

export function* prim(nodes, edges) {
  const n = nodes.length
  const nodeIds = nodes.map((n) => n.id)
  const inMst = new Set([0])
  const mstEdges = []
  const adj = Array(n)
    .fill(null)
    .map(() => [])
  for (const e of edges) {
    const fromIdx = nodeIds.indexOf(e.from)
    const toIdx = nodeIds.indexOf(e.to)
    if (fromIdx !== -1 && toIdx !== -1) {
      adj[fromIdx].push({ to: toIdx, weight: e.weight, edge: e })
      adj[toIdx].push({ to: fromIdx, weight: e.weight, edge: e })
    }
  }

  while (inMst.size < n) {
    let minEdge = null
    let minWeight = Infinity
    let fromIdx = -1
    let toIdx = -1
    for (const u of inMst) {
      for (const { to, weight, edge } of adj[u]) {
        if (!inMst.has(to) && weight < minWeight) {
          minWeight = weight
          minEdge = edge
          fromIdx = u
          toIdx = to
        }
      }
    }
    if (minEdge === null) break
    yield { mstEdges: [...mstEdges], considering: minEdge, phase: 'add' }
    inMst.add(toIdx)
    mstEdges.push(minEdge)
  }
  yield { mstEdges: [...mstEdges], considering: null, done: true }
}
