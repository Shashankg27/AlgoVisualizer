/**
 * Grid: 2D array, 0 = empty, 1 = wall.
 * Yields { visited, path, current, ... } for visualization.
 */

const DX = [-1, 1, 0, 0]
const DY = [0, 0, -1, 1]

function inBounds(rows, cols, r, c) {
  return r >= 0 && r < rows && c >= 0 && c < cols
}

export function* bfs(grid, start, end) {
  const rows = grid.length
  const cols = grid[0].length
  const visited = new Set([`${start.r},${start.c}`])
  const queue = [{ ...start, path: [start] }]
  const visitOrder = [`${start.r},${start.c}`]

  while (queue.length > 0) {
    const { r, c, path } = queue.shift()
    yield { visited: new Set(visitOrder), path: [], current: { r, c } }

    if (r === end.r && c === end.c) {
      yield { visited: new Set(visitOrder), path, current: null, done: true }
      return
    }

    for (let i = 0; i < 4; i++) {
      const nr = r + DX[i]
      const nc = c + DY[i]
      const key = `${nr},${nc}`
      if (inBounds(rows, cols, nr, nc) && !grid[nr][nc] && !visited.has(key)) {
        visited.add(key)
        visitOrder.push(key)
        queue.push({ r: nr, c: nc, path: [...path, { r: nr, c: nc }] })
      }
    }
  }
  yield { visited: new Set(visitOrder), path: [], current: null, done: true, failed: true }
}

export function* dfs(grid, start, end) {
  const rows = grid.length
  const cols = grid[0].length
  const visited = new Set()
  const visitOrder = []

  function* explore(r, c, path) {
    const key = `${r},${c}`
    if (!inBounds(rows, cols, r, c) || grid[r][c] || visited.has(key)) return false
    visited.add(key)
    visitOrder.push(key)
    const newPath = [...path, { r, c }]
    yield { visited: new Set(visitOrder), path: newPath, current: { r, c } }

    if (r === end.r && c === end.c) {
      yield { visited: new Set(visitOrder), path: newPath, current: null, done: true }
      return true
    }

    for (let i = 0; i < 4; i++) {
      const gen = explore(r + DX[i], c + DY[i], newPath)
      let result = gen.next()
      while (!result.done) {
        yield result.value
        if (result.value.done) return true
        result = gen.next()
      }
      if (result.value) return true
    }
    return false
  }

  const found = yield* explore(start.r, start.c, [])
  if (!found)   yield { visited: new Set(visitOrder), path: [], current: null, done: true, failed: true }
}

function heuristic(r1, c1, r2, c2) {
  return Math.abs(r1 - r2) + Math.abs(c1 - c2)
}

export function* dijkstra(grid, start, end) {
  const rows = grid.length
  const cols = grid[0].length
  const dist = Array(rows).fill(null).map(() => Array(cols).fill(Infinity))
  const prev = {}
  dist[start.r][start.c] = 0
  const visitOrder = []
  const pq = [{ r: start.r, c: start.c, d: 0 }]

  while (pq.length > 0) {
    pq.sort((a, b) => a.d - b.d)
    const { r, c, d } = pq.shift()
    visitOrder.push({ r, c })
    yield { visited: new Set(visitOrder.map((v) => `${v.r},${v.c}`)), path: [], current: { r, c } }

    if (r === end.r && c === end.c) {
      const path = []
      let cur = end
      while (cur) {
        path.unshift(cur)
        cur = prev[`${cur.r},${cur.c}`]
      }
      yield { visited: new Set(visitOrder.map((v) => `${v.r},${v.c}`)), path, current: null, done: true }
      return
    }

    for (let i = 0; i < 4; i++) {
      const nr = r + DX[i]
      const nc = c + DY[i]
      if (!inBounds(rows, cols, nr, nc) || grid[nr][nc]) continue
      const nd = d + 1
      if (nd < dist[nr][nc]) {
        dist[nr][nc] = nd
        prev[`${nr},${nc}`] = { r, c }
        pq.push({ r: nr, c: nc, d: nd })
      }
    }
  }
  yield { visited: new Set(visitOrder.map((v) => `${v.r},${v.c}`)), path: [], current: null, done: true, failed: true }
}

export function* aStar(grid, start, end) {
  const rows = grid.length
  const cols = grid[0].length
  const gScore = Array(rows).fill(null).map(() => Array(cols).fill(Infinity))
  const fScore = Array(rows).fill(null).map(() => Array(cols).fill(Infinity))
  gScore[start.r][start.c] = 0
  fScore[start.r][start.c] = heuristic(start.r, start.c, end.r, end.c)
  const prev = {}
  const visitOrder = []
  const openSet = [{ r: start.r, c: start.c, f: fScore[start.r][start.c] }]

  while (openSet.length > 0) {
    openSet.sort((a, b) => a.f - b.f)
    const { r, c } = openSet.shift()
    visitOrder.push({ r, c })
    yield { visited: new Set(visitOrder.map((v) => `${v.r},${v.c}`)), path: [], current: { r, c } }

    if (r === end.r && c === end.c) {
      const path = []
      let cur = end
      while (cur) {
        path.unshift(cur)
        cur = prev[`${cur.r},${cur.c}`]
      }
      yield { visited: new Set(visitOrder.map((v) => `${v.r},${v.c}`)), path, current: null, done: true }
      return
    }

    for (let i = 0; i < 4; i++) {
      const nr = r + DX[i]
      const nc = c + DY[i]
      if (!inBounds(rows, cols, nr, nc) || grid[nr][nc]) continue
      const tentativeG = gScore[r][c] + 1
      if (tentativeG < gScore[nr][nc]) {
        prev[`${nr},${nc}`] = { r, c }
        gScore[nr][nc] = tentativeG
        fScore[nr][nc] = tentativeG + heuristic(nr, nc, end.r, end.c)
        if (!openSet.some((n) => n.r === nr && n.c === nc)) {
          openSet.push({ r: nr, c: nc, f: fScore[nr][nc] })
        }
      }
    }
  }
  yield { visited: new Set(visitOrder.map((v) => `${v.r},${v.c}`)), path: [], current: null, done: true, failed: true }
}
