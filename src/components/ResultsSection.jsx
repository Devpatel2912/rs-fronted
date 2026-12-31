
import { useState } from 'react'
import {
  Play,
  AlertCircle,
  ArrowUpDown,
  ChevronDown,
  Download,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react'

const PAGE_SIZE = 20

function formatAsOfDate(dateStr) {
  if (!dateStr) return null
  try {
    const d = new Date(dateStr)
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    }
  } catch {
  }
  return dateStr
}

function formatColumnHeader(col) {
  if (col === 'deliv_qty') return 'Delivery Volume'
  if (col.startsWith('delivery_rvol_')) return col.replace('delivery_rvol_', 'Delivery Volume ')
  return col
    .replace(/_/g, ' ')
    .replace(/\b\w/g, ch => ch.toUpperCase())
}

function formatMetricCell(col, val) {
  if (val == null || Number.isNaN(Number(val))) return '—'
  const num = Number(val)

  if (col === 'deliv_qty' || col.startsWith('avg_volume_')) {
    return Math.round(num).toLocaleString('en-IN')
  }
  if (col.startsWith('avg_turnover_')) {
    return `${num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Cr`
  }
  if (col.startsWith('rvol_') || col.startsWith('delivery_rvol_')) {
    return `${num.toFixed(2)}x`
  }
  if (col.startsWith('rsi_')) {
    return num.toFixed(2)
  }
  if (col.startsWith('rs_') && !col.startsWith('rs_line_')) {
    return (
      <span className={num >= 0 ? 'price-change-positive' : 'price-change-negative'} style={{ fontWeight: 600 }}>
        {num.toFixed(4)}
      </span>
    )
  }
  if (col.startsWith('obv_') || col.startsWith('pvt_')) {
    return `${num > 0 ? '+' : ''}${num.toFixed(2)}`
  }
  // Percentage-based metrics: roc_*, rs_*, mansfield_rs_*, close_vs_ema*, rs_line_*, from_high_*, from_low_*
  return (
    <span className={num >= 0 ? 'price-change-positive' : 'price-change-negative'} style={{ fontWeight: 600 }}>
      {num >= 0 ? '+' : ''}{num.toFixed(2)}%
    </span>
  )
}

export default function ResultsSection({
  stocks,
  dynamicColumns = [],
  unavailableMonthMessage = null,
  loading,
  error,
  hasRun,
  onRun,
  onRetry,
  onExport,
  asOfDate,
  sortBy = 'symbol',
  setSortBy,
  sortOptions = [],
}) {
  const [currentPage, setCurrentPage] = useState(1)
  const [prevStocks, setPrevStocks] = useState(stocks)

  if (stocks !== prevStocks) {
    setPrevStocks(stocks)
    setCurrentPage(1)
  }

  const colSpanCount = 3 + dynamicColumns.length
  const totalStocks = stocks.length
  const totalPages = Math.max(1, Math.ceil(totalStocks / PAGE_SIZE))
  const validPage = Math.min(Math.max(1, currentPage), totalPages)
  const startIndex = (validPage - 1) * PAGE_SIZE
  const endIndex = Math.min(startIndex + PAGE_SIZE, totalStocks)
  const paginatedStocks = stocks.slice(startIndex, endIndex)

  const getPageNumbers = () => {
    const pages = []
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i)
    } else {
      pages.push(1)
      if (validPage > 3) pages.push('...')
      const start = Math.max(2, validPage - 1)
      const end = Math.min(totalPages - 1, validPage + 1)
      for (let i = start; i <= end; i++) pages.push(i)
      if (validPage < totalPages - 2) pages.push('...')
      pages.push(totalPages)
    }
    return pages
  }

  const formattedDate = formatAsOfDate(asOfDate)
  const existingSortKeys = new Set(sortOptions.map(opt => (typeof opt === 'string' ? opt : opt.sort_key)))
  const combinedSortOptions = [
    ...sortOptions,
    ...dynamicColumns
      .filter(col => !existingSortKeys.has(col))
      .map(col => ({ sort_key: col, label: formatColumnHeader(col) })),
  ]
  const activeSortValue = combinedSortOptions.some(
    opt => (typeof opt === 'string' ? opt : opt.sort_key) === sortBy
  )
    ? sortBy
    : 'symbol'

  return (
    <div className="results-card">
      <div className="results-header">
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
          <span className="results-count-title">Matching Stocks</span>
          {hasRun && (
            <span style={{ fontSize: 13.5, color: '#64748b', fontWeight: 500 }}>
              {totalStocks.toLocaleString('en-IN')} stocks matches{formattedDate ? ` as of ${formattedDate}.` : '.'}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          {hasRun && totalStocks > 0 && setSortBy && combinedSortOptions.length > 0 && (
            <div className="results-sort-wrapper" title="Sort results by">
              <ArrowUpDown size={14} className="results-sort-icon" />
              <select
                className="results-sort-select"
                value={activeSortValue}
                onChange={e => setSortBy(e.target.value)}
                aria-label="Sort By"
              >
                {combinedSortOptions.map(opt => {
                  const key = typeof opt === 'string' ? opt : opt.sort_key
                  const label = typeof opt === 'string' ? opt : opt.label
                  return (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  )
                })}
              </select>
              <ChevronDown size={14} className="results-sort-chevron" />
            </div>
          )}

          {hasRun && totalStocks > 0 && onExport && (
            <button
              className="btn-reset-filters"
              onClick={onExport}
              title="Export results to CSV"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <Download size={14} />
              <span>Export CSV</span>
            </button>
          )}

          <button
            className={`btn-run-screener${loading ? ' loading' : ''}`}
            onClick={onRun}
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="spinner" />
                <span>Running Screener...</span>
              </>
            ) : (
              <>
                <Play size={16} fill="currentColor" />
                <span>Run Screener</span>
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="error-banner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertCircle size={18} />
            <div>
              <div style={{ fontWeight: 600 }}>Error querying screener data</div>
              <div style={{ fontSize: 13, marginTop: 2 }}>{error}</div>
            </div>
          </div>
          {onRetry && (
            <button
              className="btn-reset-filters"
              onClick={onRetry}
              style={{ background: '#fff', borderColor: '#fca5a5', color: '#b91c1c' }}
            >
              Retry
            </button>
          )}
        </div>
      )}

      {!hasRun ? (
        <div style={{
          padding: '64px 24px',
          textAlign: 'center',
          background: '#ffffff',
          borderRadius: 12,
          border: '1px dashed #cbd5e1',
          margin: '16px 0',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <div style={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            background: '#eff6ff',
            color: '#2563eb',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 14,
          }}>
            <Play size={22} fill="currentColor" style={{ marginLeft: 2 }} />
          </div>
          <div style={{ fontSize: 16, fontWeight: 600, color: '#1e293b', marginBottom: 6 }}>
            Please click &quot;Run Screener&quot; to view matching stocks
          </div>
          <div style={{ fontSize: 13.5, color: '#64748b', maxWidth: 440 }}>
            Select your desired filters, click <strong>Apply</strong>, and click <strong>Run Screener</strong> above to scan stocks.
          </div>
        </div>
      ) : (
        <div className="results-table-container">
          <table className="stocks-table">
            <thead>
              <tr>
                <th style={{ width: 44, textAlign: 'center' }}>#</th>
                <th style={{ minWidth: 170, textAlign: 'left' }}>Symbol</th>
                <th style={{ minWidth: 120, textAlign: 'right' }}>Close (₹)</th>
                {dynamicColumns.map(col => (
                  <th key={col} style={{ minWidth: 120, textAlign: 'right' }}>
                    {formatColumnHeader(col)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={colSpanCount} style={{ textAlign: 'center', padding: '48px 20px', color: '#64748b' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                      <div className="spinner" style={{ borderColor: 'rgba(37, 99, 235, 0.2)', borderTopColor: '#2563eb', width: 26, height: 26 }} />
                      <span style={{ fontWeight: 500 }}>Scanning markets and fetching stocks...</span>
                    </div>
                  </td>
                </tr>
              ) : totalStocks === 0 ? (
                <tr>
                  <td colSpan={colSpanCount} style={{ textAlign: 'center', padding: '52px 20px', color: '#64748b' }}>
                    <div style={{ fontSize: 32, marginBottom: 8 }}>{unavailableMonthMessage ? '⚠️' : '📊'}</div>
                    <div style={{ fontWeight: 600, color: unavailableMonthMessage ? '#b91c1c' : '#1e293b', fontSize: 15, marginBottom: 4 }}>
                      {unavailableMonthMessage || 'No stocks passed the active filter criteria'}
                    </div>
                    <div style={{ fontSize: 13, color: '#94a3b8' }}>
                      {unavailableMonthMessage
                        ? 'Please fix the invalid period value, click Apply, and run the screener again.'
                        : 'Try easing or removing some of your filters above to see more records.'}
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedStocks.map((stock, i) => {
                  const globalIndex = startIndex + i + 1
                  return (
                    <tr key={stock.ticker}>
                      <td style={{ textAlign: 'center', color: '#64748b', fontWeight: 600 }}>{globalIndex}</td>
                      <td>
                        <div className="stock-identity">
                          <div className="stock-avatar" style={{ background: stock.color }}>
                            {stock.ticker.slice(0, 2)}
                          </div>
                          <div>
                            <div className="stock-ticker">{stock.ticker}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                        <div style={{ fontWeight: 600 }}>
                          ₹{stock.price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                        {stock.change != null && (
                          <div className={stock.change >= 0 ? 'price-change-positive' : 'price-change-negative'} style={{ fontSize: 11, fontWeight: 500 }}>
                            {stock.change >= 0 ? '+' : ''}{stock.change.toFixed(2)}%
                          </div>
                        )}
                      </td>
                      {dynamicColumns.map(col => (
                        <td key={col} style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                          {formatMetricCell(col, stock[col])}
                        </td>
                      ))}
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {hasRun && totalStocks > 0 && (
        <div className="pagination-bar">
          <div className="pagination-info">
            Showing <strong>{startIndex + 1}</strong> to <strong>{endIndex}</strong> of <strong>{totalStocks}</strong> stocks
          </div>

          <div className="pagination-controls">
            <button
              className="pagination-btn"
              onClick={() => setCurrentPage(1)}
              disabled={validPage === 1}
              title="First Page"
            >
              <ChevronsLeft size={16} />
            </button>
            <button
              className="pagination-btn"
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={validPage === 1}
              title="Previous Page"
            >
              <ChevronLeft size={16} />
            </button>

            {getPageNumbers().map((p, idx) =>
              p === '...' ? (
                <span key={`ellipsis-${idx}`} className="pagination-ellipsis">
                  …
                </span>
              ) : (
                <button
                  key={p}
                  className={`pagination-btn pagination-page-btn${p === validPage ? ' active' : ''}`}
                  onClick={() => setCurrentPage(p)}
                >
                  {p}
                </button>
              )
            )}

            <button
              className="pagination-btn"
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={validPage === totalPages}
              title="Next Page"
            >
              <ChevronRight size={16} />
            </button>
            <button
              className="pagination-btn"
              onClick={() => setCurrentPage(totalPages)}
              disabled={validPage === totalPages}
              title="Last Page"
            >
              <ChevronsRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
