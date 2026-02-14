import { useState } from 'react'
import SearchVisualizer from './components/SearchVisualizer'
import SortVisualizer from './components/SortVisualizer'
import PathfindingVisualizer from './components/PathfindingVisualizer'
import TwoPointerVisualizer from './components/TwoPointerVisualizer'
import MSTVisualizer from './components/MSTVisualizer'

const TABS = [
  { id: 'search', label: 'Search', icon: '🔍' },
  { id: 'sort', label: 'Sort', icon: '📊' },
  { id: 'path', label: 'Pathfinding', icon: '🛤️' },
  { id: 'twoptr', label: 'Two Pointer', icon: '👆' },
  { id: 'mst', label: 'MST', icon: '🌐' },
]

function App() {
  const [activeTab, setActiveTab] = useState('search')

  return (
    <div className="min-h-screen text-slate-200">
      <header className="border-b border-slate-700/50 bg-slate-900/80 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 py-4">
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Algorithm Visualizer
          </h1>
          <nav className="mt-3 flex flex-wrap gap-1">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-500/40'
                    : 'text-slate-400 hover:bg-slate-700/50 hover:text-slate-200'
                }`}
              >
                <span className="mr-1.5">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        {activeTab === 'search' && <SearchVisualizer />}
        {activeTab === 'sort' && <SortVisualizer />}
        {activeTab === 'path' && <PathfindingVisualizer />}
        {activeTab === 'twoptr' && <TwoPointerVisualizer />}
        {activeTab === 'mst' && <MSTVisualizer />}
      </main>
    </div>
  )
}

export default App
