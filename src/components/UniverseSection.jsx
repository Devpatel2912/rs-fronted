import { Layers, ArrowUpDown, ChevronDown, Target } from 'lucide-react'
import { DIRECTION_OPTIONS } from '../constants/filters'

export default function UniverseSection({
  stockUniverse,
  setStockUniverse,
  stockUniverseOptions = [],
  benchmark,
  setBenchmark,
  benchmarkOptions = [],
  sortBy,
  setSortBy,
  sortOptions = [],
  direction,
  setDirection,
  index,
  setIndex,
  indexOptions,
}) {
  const currentUniverse = stockUniverse ?? index ?? ''
  const handleUniverseChange = setStockUniverse ?? setIndex
  const universeList = (stockUniverseOptions && stockUniverseOptions.length > 0)
    ? stockUniverseOptions
    : (indexOptions || [])

  return (
    <div className="universe-card">
      <div className="universe-grid">
        <div className="universe-col">
          <div className="col-header">
            <span className="col-header-icon">
              <Layers size={18} strokeWidth={2.2} />
            </span>
            <span>Stock Universe</span>
          </div>
          <div className="universe-select-wrapper">
            <select
              className="universe-select"
              value={currentUniverse}
              onChange={e => handleUniverseChange && handleUniverseChange(e.target.value)}
              disabled={universeList.length === 0}
            >
              {universeList.length === 0 ? (
                <option value="">Loading stock universe...</option>
              ) : (
                universeList.map(opt => {
                  const name = typeof opt === 'string' ? opt : opt.name
                  return (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  )
                })
              )}
            </select>
            <div className="universe-chevron">
              <ChevronDown size={16} />
            </div>
          </div>
        </div>

        <div className="universe-col">
          <div className="col-header">
            <span className="col-header-icon">
              <Target size={18} strokeWidth={2.2} />
            </span>
            <span>Benchmark</span>
          </div>
          <div className="universe-select-wrapper">
            <select
              className="universe-select"
              value={benchmark}
              onChange={e => setBenchmark && setBenchmark(e.target.value)}
              disabled={benchmarkOptions.length === 0}
            >
              {benchmarkOptions.length === 0 ? (
                <option value="">Loading benchmarks...</option>
              ) : (
                benchmarkOptions.map(opt => {
                  const name = typeof opt === 'string' ? opt : opt.name
                  return (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  )
                })
              )}
            </select>
            <div className="universe-chevron">
              <ChevronDown size={16} />
            </div>
          </div>
        </div>

        <div className="universe-col">
          <div className="col-header">
            <span className="col-header-icon">
              <ArrowUpDown size={18} strokeWidth={2.2} />
            </span>
            <span>Sort By</span>
          </div>
          <div className="universe-select-wrapper">
            <select
              className="universe-select"
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              disabled={sortOptions.length === 0}
            >
              {sortOptions.length === 0 ? (
                <option value="">Loading sort options...</option>
              ) : (
                sortOptions.map(opt => {
                  const key = typeof opt === 'string' ? opt : opt.sort_key
                  const label = typeof opt === 'string' ? opt : opt.label
                  return (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  )
                })
              )}
            </select>
            <div className="universe-chevron">
              <ChevronDown size={16} />
            </div>
          </div>
        </div>

        <div className="universe-col">
          <div className="col-header">
            <span className="col-header-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 14 20 9 15 4" />
                <path d="M4 20v-7a4 4 0 0 1 4-4h12" />
              </svg>
            </span>
            <span>Direction By</span>
          </div>
          <div className="universe-select-wrapper">
            <select
              className="universe-select"
              value={direction}
              onChange={e => setDirection(e.target.value)}
            >
              {DIRECTION_OPTIONS.map(opt => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            <div className="universe-chevron">
              <ChevronDown size={16} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
