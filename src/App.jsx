import { useState, useMemo, useCallback, useEffect } from 'react'
import './App.css'
import Navbar from './components/Navbar'
import UniverseSection from './components/UniverseSection'
import FiltersSection from './components/FiltersSection'
import ResultsSection from './components/ResultsSection'
import {
  ROC_LIMITS,
  STOCK_UNIVERSE_OPTIONS,
  BENCHMARK_OPTIONS, 
  SORT_OPTIONS,
  DEFAULT_FILTERS,
  OPERATOR_OPTIONS,
} from './constants/filters'
import { getTickerColor } from './utils/helpers'
import {
  checkHealth,
  fetchMeta,
  runScreen,
} from './services/api'

function mapOperator(uiOp) {
  const found = OPERATOR_OPTIONS.find(o => o.value === uiOp)
  return found ? found.apiOp : '>'
}

function parseNumeric(val) {
  const trimmed = String(val ?? '').trim()
  if (!trimmed) return null
  const n = Number(trimmed)
  return Number.isFinite(n) ? n : null
}

function getFilterValidationError(f) {
  if (!f || !f.key || !f.name) return null

  if (f.key === 'roc') {
    const unit = f.unit || 'M'
    const max = ROC_LIMITS[unit]
    const n = Number(f.months)
    if (!max || !Number.isInteger(n) || n < 1 || n > max) {
      return `Invalid ROC period (${unit}). Enter 1 to ${max}.`
    }
    if (parseNumeric(f.value) === null) {
      return `Value (%) is required for ${f.name}.`
    }
  } else if (f.key === 'mansfield_rs') {
    const unit = f.unit === 'W' ? 'W' : 'M'
    const max = unit === 'W' ? 52 : 12
    const n = parseInt(String(f.months ?? ''), 10)
    if (!n || n < 1 || n > max) {
      return `Invalid ${unit === 'W' ? 'week(s)' : 'month(s)'} value "${f.months}" in ${f.name}. Enter 1 to ${max}.`
    }
    if (parseNumeric(f.value) === null) {
      return `Value is required for ${f.name}.`
    }
  } else if (f.key === 'rs') {
    const unit = ['D', 'W', 'M'].includes(f.unit) ? f.unit : 'D'
    const max = unit === 'D' ? 505 : unit === 'W' ? 101 : 24
    const n = parseInt(String(f.months ?? ''), 10)
    if (!n || n < 1 || n > max) {
      return `Invalid period "${f.months}" in ${f.name} (${unit}). Enter 1 to ${max}.`
    }
    if (parseNumeric(f.value) === null) {
      return `Value is required for ${f.name}.`
    }
  } else if (f.key === 'rsi') {
    const n = parseInt(String(f.months ?? ''), 10)
    if (!n || n < 2 || n > 100) {
      return `Invalid RSI period "${f.months}". Enter 2 to 100.`
    }
    if (parseNumeric(f.value) === null) {
      return `Value is required for ${f.name}.`
    }
  } else if (f.key === 'price_vs_ema') {
    const n = parseInt(String(f.value ?? ''), 10)
    if (!n || n < 1 || n > 500) {
      return `Invalid EMA period "${f.value}". Enter 1 to 500.`
    }
  } else if (['avg_volume', 'avg_turnover', 'rvol', 'delivery_rvol'].includes(f.key)) {
    const n = parseInt(String(f.months ?? ''), 10)
    if (!n || n < 1 || n > 505) {
      return `Invalid period "${f.months}" in ${f.name}. Enter 1 to 505.`
    }
    if (parseNumeric(f.value) === null) {
      return `Value is required for ${f.name}.`
    }
  } else if (['close', 'rs_line', 'all_time_high_low'].includes(f.key)) {
    if (parseNumeric(f.value) === null) {
      return `Value is required for ${f.name}.`
    }
  } else if (f.key === 'obv' || f.key === 'pvt') {
    const n = parseInt(String(f.months ?? ''), 10)
    if (!n || n < 1 || n > 505) {
      return `Invalid period "${f.months}" in ${f.name}. Enter 1 to 505.`
    }
  }

  return null
}

function parsePositiveInt(val, fallback) {
  const n = parseInt(String(val ?? '').replace(/[^0-9]/g, ''), 10)
  return Number.isFinite(n) && n >= 1 ? n : fallback
}

function buildBackendScreenPayload({
  stockUniverse,
  benchmark,
  appliedFilters,
  sortBy,
  direction,
}) {
  const backendFilters = []

  for (const f of appliedFilters) {
    const op = mapOperator(f.operator)
    const numVal = parseNumeric(f.value)

    if (f.key === 'roc') {
      const unit = f.unit || 'M'
      const period = parsePositiveInt(f.months, unit === 'D' ? 63 : unit === 'W' ? 13 : 3)
      if (numVal !== null) {
        backendFilters.push({ metric: 'roc', unit, period, op, value: numVal })
      }
    } else if (f.key === 'close' || f.key === 'deliv_qty') {
      if (numVal !== null) {
        backendFilters.push({ metric: f.key, op, value: numVal })
      }
    } else if (f.key === 'price_vs_ema') {
      const emaPeriod = Math.min(500, parsePositiveInt(f.value, 50))
      const emaOp = op === '<' ? 'below' : op === '>' ? 'above' : op
      const filterObj = { metric: 'price_vs_ema', ema_period: emaPeriod, op: emaOp }
      if (emaOp === '<=' || emaOp === '>=') filterObj.value = 0
      backendFilters.push(filterObj)
    } else if (f.key === 'avg_volume') {
      const period = parsePositiveInt(f.months, 20)
      if (numVal !== null) {
        backendFilters.push({ metric: 'avg_volume', unit: 'D', period, op, value: numVal })
      }
    } else if (f.key === 'avg_turnover') {
      const period = parsePositiveInt(f.months, 20)
      if (numVal !== null) {
        backendFilters.push({ metric: 'avg_turnover', unit: 'D', period, op, value: numVal })
      }
    } else if (f.key === 'rvol' || f.key === 'delivery_rvol') {
      const period = parsePositiveInt(f.months, 20)
      if (numVal !== null) {
        backendFilters.push({ metric: f.key, unit: 'D', period, op, value: numVal })
      }
    } else if (f.key === 'mansfield_rs') {
      const unit = f.unit === 'W' ? 'W' : 'M'
      const period = parsePositiveInt(f.months, unit === 'W' ? 52 : 12)
      if (numVal !== null) {
        backendFilters.push({ metric: 'mansfield_rs', unit, period, op, value: numVal })
      }
    } else if (f.key === 'rs') {
      const unit = ['D', 'W', 'M'].includes(f.unit) ? f.unit : 'D'
      const period = parsePositiveInt(f.months, unit === 'D' ? 252 : unit === 'W' ? 52 : 12)
      if (numVal !== null) {
        backendFilters.push({ metric: 'rs', unit, period, op, value: numVal })
      }
    } else if (f.key === 'rsi') {
      const timeframe = f.unit === 'W' ? 'W' : 'D'
      const period = Math.min(100, Math.max(2, parsePositiveInt(f.months, 14)))
      if (numVal !== null) {
        backendFilters.push({ metric: 'rsi', timeframe, period, op, value: numVal })
      }
    } else if (f.key === 'rs_line') {
      if (numVal !== null) {
        backendFilters.push({
          metric: 'rs_line',
          compare: 'high',
          unit: 'W',
          period: 52,
          op,
          value: numVal,
        })
      }
    } else if (f.key === 'all_time_high_low') {
      if (numVal !== null) {
        backendFilters.push({
          metric: f.highLow === 'Low' ? 'from_low' : 'from_high',
          unit: 'ALL',
          op,
          value: numVal,
        })
      }
    } else if (f.key === 'obv' || f.key === 'pvt') {
      const period = parsePositiveInt(f.months, 20)
      backendFilters.push({
        metric: f.key,
        compare: 'ema',
        unit: 'D',
        period,
        op,
        value: numVal ?? 0,
      })
    }
  }

  const descending = direction !== 'Ascending'
  const allowedSort = ['symbol', 'close', 'change_pct'].includes(sortBy) ? sortBy : 'symbol'

  return {
    universe: stockUniverse || 'NIFTY 500',
    benchmark: benchmark || 'NIFTY 50',
    filters: backendFilters,
    columns: [],
    sort: {
      by: allowedSort,
      descending,
    },
    limit: 5000,
    offset: 0,
    include_stale: false,
  }
}

export default function App() {
  const [stockUniverse, setStockUniverse] = useState(STOCK_UNIVERSE_OPTIONS[0] || 'NIFTY 500')
  const [stockUniverseOptions, setStockUniverseOptions] = useState(STOCK_UNIVERSE_OPTIONS)
  const [benchmark, setBenchmark] = useState(BENCHMARK_OPTIONS[0] || 'NIFTY 50')
  const [benchmarkOptions, setBenchmarkOptions] = useState(BENCHMARK_OPTIONS)
  const [sortBy, setSortBy] = useState(SORT_OPTIONS[0].sort_key)
  const [direction, setDirection] = useState('Descending')

  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [appliedFilters, setAppliedFilters] = useState(DEFAULT_FILTERS)
  const [hasAppliedNotification, setHasAppliedNotification] = useState(false)
  const [showFilterValidation, setShowFilterValidation] = useState(false)

  const [hasRun, setHasRun] = useState(false)
  const [rawStocks, setRawStocks] = useState([])
  const [backendColumns, setBackendColumns] = useState([])
  const [asOfDate, setAsOfDate] = useState('')
  const [totalUniverseCount, setTotalUniverseCount] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const [backendStatus, setBackendStatus] = useState('offline')

  useEffect(() => {
    let isMounted = true

    async function initBackend() {
      const healthData = await checkHealth()
      if (!isMounted) return

      if (healthData) {
        setBackendStatus('online')
        if (healthData.as_of) {
          setAsOfDate(healthData.as_of)
        }

        try {
          const meta = await fetchMeta()
          if (!isMounted || !meta) return

          if (Array.isArray(meta.universes) && meta.universes.length > 0) {
            setStockUniverseOptions(meta.universes)
            setStockUniverse(prev => (
              meta.universes.includes(prev)
                ? prev
                : (meta.universes.includes('NIFTY 500') ? 'NIFTY 500' : meta.universes[0])
            ))
          }

          if (Array.isArray(meta.benchmarks) && meta.benchmarks.length > 0) {
            setBenchmarkOptions(meta.benchmarks)
            setBenchmark(prev => (
              meta.benchmarks.includes(prev)
                ? prev
                : (meta.benchmarks.includes('NIFTY 50') ? 'NIFTY 50' : meta.benchmarks[0])
            ))
          }

          if (meta.as_of) {
            setAsOfDate(meta.as_of)
          }
          if (meta.stocks != null) {
            setTotalUniverseCount(meta.stocks)
          }
        } catch (err) {
          console.warn('Metadata fetch error:', err)
        }
      } else {
        setBackendStatus('offline')
      }
    }

    initBackend()
    return () => {
      isMounted = false
    }
  }, [])

  const handleAddFilter = useCallback(() => {
    const newFilter = {
      id: 'f-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      key: '',
      name: '',
      operator: '',
      value: '',
    }
    setFilters(prev => [...prev, newFilter])
  }, [])

  const handleUpdateFilter = useCallback((id, updates) => {
    setFilters(prev => prev.map(f => (f.id === id ? { ...f, ...updates } : f)))
  }, [])

  const handleRemoveFilter = useCallback((id) => {
    setFilters(prev => prev.filter(f => f.id !== id))
    setAppliedFilters(prev => prev.filter(f => f.id !== id))
  }, [])

  const handleApplyFilters = useCallback(() => {
    const configured = filters.filter(f => f.key && f.name)
    setShowFilterValidation(true)
    const hasError = configured.some(f => getFilterValidationError(f) !== null)
    setAppliedFilters(configured)
    if (!hasError) {
      setHasAppliedNotification(true)
      setTimeout(() => setHasAppliedNotification(false), 2000)
    } else {
      setHasAppliedNotification(false)
    }
  }, [filters])

  const validationMessage = useMemo(() => {
    for (const f of appliedFilters) {
      const err = getFilterValidationError(f)
      if (err) return err
    }
    return null
  }, [appliedFilters])

  const handleRunScreener = useCallback(async () => {
    setHasRun(true)
    setShowFilterValidation(true)
    if (validationMessage) {
      setRawStocks([])
      setBackendColumns([])
      return
    }

    setLoading(true)
    setError(null)

    try {
      const payload = buildBackendScreenPayload({
        stockUniverse,
        benchmark,
        appliedFilters,
        sortBy,
        direction,
      })

      const res = await runScreen(payload)
      if (res?.total != null) {
        setTotalUniverseCount(res.total)
      }
      if (res?.as_of) {
        setAsOfDate(res.as_of)
      }

      const cols = Array.isArray(res?.columns)
        ? res.columns.filter(c => !['symbol', 'close', 'change_pct'].includes(c))
        : []
      setBackendColumns(cols)
      setSortBy(prev => (['symbol', 'close', 'change_pct', ...cols].includes(prev) ? prev : 'symbol'))

      const rows = Array.isArray(res?.rows) ? res.rows : []
      const mapped = rows.map(item => {
        const ticker = item.symbol || ''
        return {
          ...item,
          ticker,
          price: item.close != null ? Number(item.close) : 0,
          change: item.change_pct != null ? Number(item.change_pct) : 0,
          color: getTickerColor(ticker),
        }
      })

      setRawStocks(mapped)
      setBackendStatus('online')
    } catch (apiErr) {
      setError(apiErr.message)
      setRawStocks([])
      setBackendColumns([])
      setBackendStatus('offline')
    } finally {
      setLoading(false)
    }
  }, [stockUniverse, benchmark, appliedFilters, sortBy, direction, validationMessage])

  const sortedStocks = useMemo(() => {
    const dir = direction === 'Ascending' ? 1 : -1
    return [...rawStocks].sort((a, b) => {
      if (sortBy === 'symbol') {
        return String(a.ticker || '').localeCompare(String(b.ticker || '')) * dir
      }
      if (sortBy === 'close') {
        return (a.price - b.price) * dir
      }
      if (sortBy === 'change_pct') {
        return (a.change - b.change) * dir
      }
      const aRaw = a[sortBy]
      const bRaw = b[sortBy]
      const aNum = aRaw != null && aRaw !== '' ? Number(aRaw) : Number.NaN
      const bNum = bRaw != null && bRaw !== '' ? Number(bRaw) : Number.NaN
      const aValid = Number.isFinite(aNum)
      const bValid = Number.isFinite(bNum)
      if (!aValid && !bValid) return 0
      if (!aValid) return 1
      if (!bValid) return -1
      return (aNum - bNum) * dir
    })
  }, [rawStocks, sortBy, direction])

  const handleExportCSV = useCallback(() => {
    if (sortedStocks.length === 0) return

    const headers = ['Symbol', 'Close', 'Change %', ...backendColumns]
    const rows = sortedStocks.map(s => [
      s.ticker,
      s.price,
      s.change,
      ...backendColumns.map(col => (s[col] != null ? s[col] : '')),
    ])

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `nse_rs_screener_${stockUniverse || 'stocks'}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }, [sortedStocks, backendColumns, stockUniverse])

  return (
    <>
      <Navbar />

      <main className="screener-page-container">
        <UniverseSection
          stockUniverse={stockUniverse}
          setStockUniverse={setStockUniverse}
          stockUniverseOptions={stockUniverseOptions}
          benchmark={benchmark}
          setBenchmark={setBenchmark}
          benchmarkOptions={benchmarkOptions}
          direction={direction}
          setDirection={setDirection}
        />

        <FiltersSection
          filters={filters}
          onAddFilter={handleAddFilter}
          onUpdateFilter={handleUpdateFilter}
          onRemoveFilter={handleRemoveFilter}
          onApplyFilters={handleApplyFilters}
          hasAppliedNotification={hasAppliedNotification}
          showValidation={showFilterValidation}
        />

        <ResultsSection
          stocks={validationMessage ? [] : sortedStocks}
          dynamicColumns={backendColumns}
          totalRawCount={sortedStocks.length}
          totalUniverseCount={totalUniverseCount}
          appliedFilters={appliedFilters}
          unavailableMonthMessage={validationMessage}
          loading={loading}
          error={error}
          hasRun={hasRun}
          onRun={handleRunScreener}
          onRetry={handleRunScreener}
          onExport={handleExportCSV}
          isLiveApi={backendStatus === 'online'}
          asOfDate={asOfDate}
          sortBy={sortBy}
          setSortBy={setSortBy}
          sortOptions={SORT_OPTIONS}
        />
      </main>
    </>
  )
}
