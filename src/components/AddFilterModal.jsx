import { useState } from 'react'
import { X, Plus } from 'lucide-react'
import IndicatorIcon from './IndicatorIcon'
import { AVAILABLE_INDICATORS } from '../constants/filters'

export default function AddFilterModal({ isOpen, onClose, onSelectIndicator }) {
  const [search, setSearch] = useState('')

  if (!isOpen) return null

  const filtered = AVAILABLE_INDICATORS.filter(ind =>
    ind.name.toLowerCase().includes(search.toLowerCase()) ||
    ind.desc.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">Select Filter Indicator</div>
          <button className="modal-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-search-box">
          <input
            type="text"
            className="modal-search-input"
            placeholder="Search indicators (e.g. RS Rating, EMA, 52 Week High, Turnover)..."
            value={search}
            autoFocus
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div className="modal-body">
          {filtered.map(ind => (
            <div
              key={ind.field + ind.name}
              className="indicator-option-card"
              onClick={() => {
                onSelectIndicator(ind)
                onClose()
              }}
            >
              <div className="indicator-option-left">
                <span className="filter-icon">
                  <IndicatorIcon type={ind.iconType} />
                </span>
                <div>
                  <div className="indicator-option-title">{ind.name}</div>
                  <div className="indicator-option-desc">{ind.desc}</div>
                </div>
              </div>
              <Plus size={16} color="#2563eb" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
