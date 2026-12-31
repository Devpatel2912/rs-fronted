import { Plus, X, Check, ChevronDown } from 'lucide-react'
import {
  ROC_LIMITS,
  ALL_FILTER_DEFINITIONS,
  OPERATOR_OPTIONS,
  OBV_COMPARE_OPTIONS,
  PVT_COMPARE_OPTIONS,
} from '../constants/filters'
 
function getUnitOptions(key) {
  if (key === 'roc') return Object.keys(ROC_LIMITS)
  if (key === 'mansfield_rs') return ['W', 'M']
  if (key === 'rs') return ['D', 'W', 'M']
  if (key === 'rsi') return ['D', 'W']
  return []
}

function getPeriodBounds(key, unit) {
  if (key === 'roc') return { min: 1, max: ROC_LIMITS[unit] }
  if (key === 'rsi') return { min: 2, max: 100 }
  if (key === 'rs') {
    if (unit === 'D') return { min: 1, max: 505 }
    if (unit === 'W') return { min: 1, max: 101 }
    return { min: 1, max: 24 }
  }
  if (key === 'mansfield_rs') {
    return unit === 'W' ? { min: 1, max: 52 } : { min: 1, max: 12 }
  }
  return { min: 1, max: 505 }
}

export default function FiltersSection({
  filters = [],
  onAddFilter,
  onUpdateFilter,
  onRemoveFilter,
  onApplyFilters,
  hasAppliedNotification = false,
  showValidation = false,
}) {
  const handleNameChange = (id, newName) => {
    const def = ALL_FILTER_DEFINITIONS.find(d => d.name === newName)
    if (def) {
      onUpdateFilter(id, {
        name: def.name,
        key: def.key,
        operator: def.operator,
        value: '',
        months: '',
        unit: def.defaultUnit ?? '',
        compareTarget: def.defaultCompareTarget ?? '',
        comparePeriod: '',
        highLow: def.defaultHighLow ?? '',
      })
    } else {
      onUpdateFilter(id, { name: newName })
    }
  }

  const validFiltersCount = filters.filter(f => f.name && f.key).length

  const renderOperatorSelect = (filter) => (
    <div className="filter-col filter-col-operator">
      <div className="filter-select-wrapper">
        <select
          className={`filter-select-input filter-operator-select${!filter.operator ? ' placeholder-selected' : ''}`}
          value={filter.operator || ''}
          onChange={(e) => onUpdateFilter(filter.id, { operator: e.target.value })}
        >
          <option value="" disabled>Operator</option>
          {OPERATOR_OPTIONS.map(op => (
            <option key={op.value} value={op.value}>
              {op.symbol}
            </option>
          ))}
        </select>
        <ChevronDown size={14} className="filter-select-chevron" />
      </div>
    </div>
  )

  const renderNumericPeriodInput = (filter, fieldKey, placeholder, minVal, maxVal) => {
    const rawVal = String(filter[fieldKey] ?? '').trim()
    const numVal = parseInt(rawVal, 10)
    const isInvalid = showValidation && (!rawVal || Number.isNaN(numVal) || numVal < minVal || numVal > maxVal)

    return (
      <div className="filter-col filter-col-months">
        <input
          type="text"
          inputMode="numeric"
          required
          aria-invalid={isInvalid}
          className={`filter-text-input filter-period-input${isInvalid ? ' input-error' : ''}`}
          value={filter[fieldKey] ?? ''}
          placeholder={placeholder}
          title={`Period (${minVal}-${maxVal})`}
          onChange={(e) => {
            const raw = e.target.value.replace(/[^0-9]/g, '')
            if (raw === '') {
              onUpdateFilter(filter.id, { [fieldKey]: '' })
              return
            }
            const num = parseInt(raw, 10)
            if (num <= maxVal) {
              onUpdateFilter(filter.id, { [fieldKey]: String(num) })
            }
          }}
        />
        {isInvalid && (
          <div className="filter-month-error">
            {!rawVal ? 'Required' : `Enter ${minVal}-${maxVal}`}
          </div>
        )}
      </div>
    )
  }

  const renderValueInput = (filter, placeholder = 'Value') => {
    const rawVal = String(filter.value ?? '').trim()
    const numVal = Number(rawVal)
    const isInvalid = showValidation && (!rawVal || !Number.isFinite(numVal))

    return (
      <div className="filter-col filter-col-value">
        <input
          type="text"
          inputMode="decimal"
          required
          aria-invalid={isInvalid}
          className={`filter-text-input${isInvalid ? ' input-error' : ''}`}
          value={filter.value ?? ''}
          placeholder={placeholder}
          onChange={(e) => onUpdateFilter(filter.id, { value: e.target.value })}
        />
        {isInvalid && (
          <div className="filter-month-error">
            {!rawVal ? 'Required' : 'Enter a valid number'}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="filters-card">
      <div className="filters-header">
        <div className="filters-title-group">
          <span className="filters-title-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <line x1="3" y1="6" x2="21" y2="6"/>
              <line x1="6" y1="12" x2="18" y2="12"/>
              <line x1="10" y1="18" x2="14" y2="18"/>
            </svg>
          </span>
          <span className="filters-title">Filters</span>
          {validFiltersCount > 0 && (
            <span className="filters-count-tag">{validFiltersCount} active</span>
          )}
        </div>

        <div className="filters-header-actions">
          <button
            type="button"
            className="btn-add-filter"
            onClick={onAddFilter}
            title="Add a new filter condition"
          >
            <Plus size={15} />
            <span>Add Filter</span>
          </button>

          {validFiltersCount > 0 && (
            <button
              type="button"
              className={`btn-apply-filters ${hasAppliedNotification ? 'applied' : ''}`}
              onClick={onApplyFilters}
              title="Apply filter changes"
            >
              <Check size={14} />
              <span>{hasAppliedNotification ? 'Applied!' : `Apply (${validFiltersCount})`}</span>
            </button>
          )}
        </div>
      </div>

      <div className="filters-body-builder">
        {filters.length === 0 ? (
          <div className="empty-filters-text">
            No filters added. Click + Add Filter.
          </div>
        ) : (
          <div className="filter-rows-list">
            {filters.map((filter) => {
              const def = ALL_FILTER_DEFINITIONS.find(d => d.key === filter.key)
              const unitOptions = getUnitOptions(filter.key)
              const hasUnitAndPeriod = unitOptions.length > 0
              const hasPeriodOnly = ['avg_volume', 'avg_turnover', 'rvol', 'delivery_rvol'].includes(filter.key)
              const isPriceEma = filter.key === 'price_vs_ema'
              const isObvOrPvt = filter.key === 'obv' || filter.key === 'pvt'
              const isAllTime = filter.key === 'all_time_high_low'
              const isSimpleOpValue = ['close', 'deliv_qty', 'rs_line'].includes(filter.key)

              const currentUnit = unitOptions.includes(filter.unit) ? filter.unit : unitOptions[0]
              const bounds = getPeriodBounds(filter.key, currentUnit)
              const valuePlaceholder = def?.valuePlaceholder || 'Value'
              const periodPlaceholder = def?.periodPlaceholder || `Period (${bounds.min}-${bounds.max})`

              return (
                <div key={filter.id} className="filter-builder-row">
                  {/* 1. Filter Name Dropdown */}
                  <div className="filter-col filter-col-name">
                    <div className="filter-select-wrapper">
                      <select
                        className={`filter-select-input${!filter.name ? ' placeholder-selected' : ''}`}
                        value={filter.name || ''}
                        onChange={(e) => handleNameChange(filter.id, e.target.value)}
                      >
                        <option value="" disabled>Select Filter</option>
                        {ALL_FILTER_DEFINITIONS.map(def => (
                          <option key={def.key} value={def.name}>
                            {def.name}
                          </option>
                        ))}
                      </select>
                      <ChevronDown size={14} className="filter-select-chevron" />
                    </div>
                  </div>

                  {/* Pattern A: [Unit] [Period] [Operator] [Value] -> ROC, Mansfield RS, RS, RSI */}
                  {hasUnitAndPeriod && (
                    <>
                      <div className="filter-col filter-col-unit">
                        <div className="filter-select-wrapper">
                          <select
                            className="filter-select-input filter-unit-select"
                            value={currentUnit}
                            onChange={(e) => {
                              const nextUnit = e.target.value
                              const nextBounds = getPeriodBounds(filter.key, nextUnit)
                              const curNum = parseInt(String(filter.months || ''), 10)
                              const nextMonths = !isNaN(curNum) && curNum > nextBounds.max
                                ? String(nextBounds.max)
                                : (filter.months ?? '')
                              onUpdateFilter(filter.id, { unit: nextUnit, months: nextMonths })
                            }}
                          >
                            {unitOptions.map(u => (
                              <option key={u} value={u}>{u}</option>
                            ))}
                          </select>
                          <ChevronDown size={14} className="filter-select-chevron" />
                        </div>
                      </div>
                      {renderNumericPeriodInput(filter, 'months', periodPlaceholder, bounds.min, bounds.max)}
                      {renderOperatorSelect(filter)}
                      {renderValueInput(filter, valuePlaceholder)}
                    </>
                  )}

                  {/* Pattern B: [Operator] [Value] -> Price(Close), RS Line */}
                  {isSimpleOpValue && (
                    <>
                      {renderOperatorSelect(filter)}
                      {renderValueInput(filter, valuePlaceholder)}
                    </>
                  )}

                  {/* Pattern B2: [High / Low] [Operator] [Value] -> All time High/ Low */}
                  {isAllTime && (
                    <>
                      <div className="filter-col filter-col-unit">
                        <div className="filter-select-wrapper">
                          <select
                            className="filter-select-input filter-unit-select"
                            value={filter.highLow || 'High'}
                            onChange={(e) => onUpdateFilter(filter.id, { highLow: e.target.value })}
                          >
                            <option value="High">High</option>
                            <option value="Low">Low</option>
                          </select>
                          <ChevronDown size={14} className="filter-select-chevron" />
                        </div>
                      </div>
                      {renderOperatorSelect(filter)}
                      {renderValueInput(filter, filter.highLow === 'Low' ? 'Above Low (%)' : 'From High (%)')}
                    </>
                  )}

                  {/* Pattern C: [Operator] [EMA] [EMA Period] -> Price(EMA) */}
                  {isPriceEma && (
                    <>
                      {renderOperatorSelect(filter)}
                      <div className="filter-col filter-col-ema-fixed">
                        <input
                          type="text"
                          className="filter-text-input filter-ema-fixed-input"
                          value="EMA"
                          readOnly
                          tabIndex={-1}
                        />
                      </div>
                      {renderNumericPeriodInput(filter, 'value', valuePlaceholder, 1, 500)}
                    </>
                  )}

                  {/* Pattern D: [Period] [Operator] [Value] -> Average Daily Volume, Average Turnover, Relative Volume */}
                  {hasPeriodOnly && (
                    <>
                      {renderNumericPeriodInput(filter, 'months', periodPlaceholder, 1, 505)}
                      {renderOperatorSelect(filter)}
                      {renderValueInput(filter, valuePlaceholder)}
                    </>
                  )}

                  {/* Pattern E: [Period] [Operator] [Compare Target Dropdown] [Period] -> OBV, PVT */}
                  {isObvOrPvt && (() => {
                    const compareOpts = filter.key === 'obv' ? OBV_COMPARE_OPTIONS : PVT_COMPARE_OPTIONS
                    return (
                      <>
                        {renderNumericPeriodInput(filter, 'months', periodPlaceholder, 1, 505)}
                        {renderOperatorSelect(filter)}
                        <div className="filter-col filter-col-value">
                          <div className="filter-select-wrapper">
                            <select
                              className="filter-select-input"
                              value={filter.compareTarget || compareOpts[1].value}
                              onChange={(e) => onUpdateFilter(filter.id, { compareTarget: e.target.value })}
                            >
                              {compareOpts.map(opt => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                            <ChevronDown size={14} className="filter-select-chevron" />
                          </div>
                        </div>
                        {renderNumericPeriodInput(filter, 'comparePeriod', def?.comparePeriodPlaceholder || 'Period (Days)', 1, 505)}
                      </>
                    )
                  })()}

                  {/* Delete / Remove Button */}
                  <div className="filter-col filter-col-action">
                    <button
                      type="button"
                      className="btn-remove-filter"
                      onClick={() => onRemoveFilter(filter.id)}
                      title="Remove filter"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
