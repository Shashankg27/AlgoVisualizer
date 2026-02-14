import { useState, useRef, useCallback } from 'react'
import { prim, kruskal } from '../algorithms/mstAlgos'

const DEFAULT_NODES = [
  { id: 'A', x: 80, y: 60 },
  { id: 'B', x: 220, y: 40 },
  { id: 'C', x: 360, y: 80 },
  { id: 'D', x: 120, y: 180 },
  { id: 'E', x: 280, y: 180 },
  { id: 'F', x: 400, y: 160 },
]
const DEFAULT_EDGES = [
  { from: 'A', to: 'B', weight: 4 },
  { from: 'A', to: 'D', weight: 2 },
  { from: 'B', to: 'C', weight: 3 },
  { from: 'B', to: 'D', weight: 1 },
  { from: 'B', to: 'E', weight: 5 },
  { from: 'C', to: 'E', weight: 2 },
  { from: 'C', to: 'F', weight: 1 },
  { from: 'D', to: 'E', weight: 3 },
  { from: 'E', to: 'F', weight: 4 },
]

function MSTVisualizer() {
  const [nodes] = useState(DEFAULT_NODES)
  const [edges] = useState(DEFAULT_EDGES)
  const [mstEdges, setMstEdges] = useState([])
  const [considering, setConsidering] = useState(null)
  const [running, setRunning] = useState(false)
  const [done, setDone] = useState(false)
  const genRef = useRef(null)
  const speedRef = useRef(600)

  const runAlgo = useCallback((algoId) => {
    const generator = algoId === 'prim' ? prim(nodes, edges) : kruskal(nodes, edges)
    genRef.current = generator
    setMstEdges([])
    setConsidering(null)
    setDone(false)
    setRunning(true)

    const step = () => {
      const { value, done: genDone } = genRef.current.next()
      if (genDone) {
        setRunning(false)
        return
      }
      setMstEdges(value.mstEdges || [])
      setConsidering(value.considering)
      setDone(!!value.done)
      if (!value.done) setTimeout(step, speedRef.current)
      else setRunning(false)
    }
    step()
  }, [nodes, edges])

  const reset = () => {
    setMstEdges([])
    setConsidering(null)
    setDone(false)
    setRunning(false)
  }

  const getNodePos = (id) => {
    const n = nodes.find((node) => node.id === id)
    return n ? { x: n.x, y: n.y } : { x: 0, y: 0 }
  }

  const totalWeight = mstEdges.reduce((s, e) => s + e.weight, 0)
  const width = 480
  const height = 240

  return (
    <div className="rounded-xl border border-slate-700/50 bg-slate-800/50 p-6">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button
          onClick={() => runAlgo('prim')}
          disabled={running}
          className="rounded-lg bg-slate-600 px-3 py-1.5 text-sm font-medium hover:bg-slate-500 disabled:opacity-50"
        >
          Prim&apos;s
        </button>
        <button
          onClick={() => runAlgo('kruskal')}
          disabled={running}
          className="rounded-lg bg-slate-600 px-3 py-1.5 text-sm font-medium hover:bg-slate-500 disabled:opacity-50"
        >
          Kruskal&apos;s
        </button>
        <button
          onClick={reset}
          disabled={running}
          className="rounded-lg bg-amber-600/80 px-3 py-1.5 text-sm font-medium hover:bg-amber-500/80 disabled:opacity-50"
        >
          Reset
        </button>
        <label className="ml-auto flex items-center gap-2 text-sm text-slate-400">
          Speed:
          <input
            type="range"
            min={200}
            max={1200}
            step={100}
            defaultValue={600}
            onChange={(e) => { speedRef.current = Number(e.target.value) }}
            className="w-24"
          />
        </label>
      </div>

      <p className="mb-2 text-xs text-slate-400">
        Minimum Spanning Tree: edges are selected in order. Green = in MST, cyan = currently considering.
      </p>

      <div className="rounded-lg border border-slate-600 bg-slate-900/60 p-4">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ maxHeight: 280 }}>
          {/* Edges */}
          {edges.map((e, i) => {
            const from = getNodePos(e.from)
            const to = getNodePos(e.to)
            const inMst = mstEdges.some((m) => (m.from === e.from && m.to === e.to) || (m.from === e.to && m.to === e.from))
            const isConsidering = considering && ((considering.from === e.from && considering.to === e.to) || (considering.from === e.to && considering.to === e.from))
            const midX = (from.x + to.x) / 2
            const midY = (from.y + to.y) / 2
            return (
              <g key={i}>
                <line
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={inMst ? '#34d399' : isConsidering ? '#22d3ee' : 'rgb(71 85 105)'}
                  strokeWidth={inMst || isConsidering ? 3 : 1.5}
                  strokeOpacity={inMst || isConsidering ? 1 : 0.6}
                />
                <text x={midX} y={midY} fill="rgb(148 163 184)" fontSize="11" textAnchor="middle" dy={4}>
                  {e.weight}
                </text>
              </g>
            )
          })}
          {/* Nodes */}
          {nodes.map((n) => (
            <g key={n.id}>
              <circle
                cx={n.x}
                cy={n.y}
                r="18"
                fill="rgb(30 41 59)"
                stroke="rgb(148 163 184)"
                strokeWidth="2"
              />
              <text x={n.x} y={n.y} fill="rgb(226 232 240)" fontSize="14" textAnchor="middle" dy={5}>
                {n.id}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {done && mstEdges.length > 0 && (
        <p className="mt-4 text-center text-sm text-green-400">
          MST total weight: {totalWeight}
        </p>
      )}
    </div>
  )
}

export default MSTVisualizer
