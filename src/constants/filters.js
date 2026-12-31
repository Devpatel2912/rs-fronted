export const ROC_LIMITS = { D: 756, W: 156, M: 36 }

export const DIRECTION_OPTIONS = ['Descending', 'Ascending']

export const STOCK_UNIVERSE_OPTIONS = [
  'ALL STOCKS',
  'NIFTY 500',
  'NIFTY 200',
  'NIFTY 100',
  'NIFTY 50', 
  'NIFTY 750',
]
export const INDEX_OPTIONS = STOCK_UNIVERSE_OPTIONS

export const BENCHMARK_OPTIONS = [
  'NIFTY 50',
  'NIFTY 500',
  'NIFTY 100',
  'NIFTY 200',
  'NIFTY 750',
]

export const SORT_OPTIONS = [
  { sort_key: 'symbol', label: 'Symbol' },
  { sort_key: 'close', label: 'Price (Close)' },
  { sort_key: 'change_pct', label: 'Change %' },
]

export const OPERATOR_OPTIONS = [
  { value: 'Greater Than', symbol: '>', apiOp: '>' },
  { value: 'Less Than', symbol: '<', apiOp: '<' },
  { value: 'Greater Than or Equal To', symbol: '≥', apiOp: '>=' },
  { value: 'Less Than or Equal To', symbol: '≤', apiOp: '<=' },
]

export const OBV_COMPARE_OPTIONS = [
  { value: 'Average Daily Volume', label: 'Average Daily Volume' },
  { value: 'OBV', label: 'OBV' },
  { value: 'Relative Volume', label: 'Relative Volume' },
]

export const PVT_COMPARE_OPTIONS = [
  { value: 'Average Daily Volume', label: 'Average Daily Volume' },
  { value: 'PVT', label: 'PVT' },
  { value: 'Relative Volume', label: 'Relative Volume' },
]

export const ALL_FILTER_DEFINITIONS = [
  {
    key: 'roc',
    name: 'ROC',
    operator: 'Greater Than',
    defaultUnit: 'M',
    valuePlaceholder: 'Value (%)',
  },
  {
    key: 'close',
    name: 'Price(Close)',
    operator: 'Greater Than',
    valuePlaceholder: 'Price (Rs)',
  },
  {
    key: 'price_vs_ema',
    name: 'Price(EMA)',
    operator: 'Greater Than',
    valuePlaceholder: 'EMA Period (1-500)',
  },
  {
    key: 'delivery_rvol',
    name: 'Delivery Volume',
    operator: 'Greater Than',
    periodPlaceholder: 'Period (Days)',
    valuePlaceholder: 'Delivery Volume (x)',
  },
  {
    key: 'avg_volume',
    name: 'Average Daily Volume',
    operator: 'Greater Than',
    periodPlaceholder: 'Period (Days)',
    valuePlaceholder: 'Volume (Shares)',
  },
  {
    key: 'avg_turnover',
    name: 'Average Turnover',
    operator: 'Greater Than',
    periodPlaceholder: 'Period (Days)',
    valuePlaceholder: 'Turnover (Rs Cr)',
  },
  {
    key: 'rvol',
    name: 'Relative Volume',
    operator: 'Greater Than',
    periodPlaceholder: 'Period (Days)',
    valuePlaceholder: 'RVOL (x)',
  },
  {
    key: 'mansfield_rs',
    name: 'Mansfield RS',
    operator: 'Greater Than',
    defaultUnit: 'W',
    valuePlaceholder: 'Mansfield RS (%)',
  },
  {
    key: 'rs',
    name: 'RS',
    operator: 'Greater Than',
    defaultUnit: 'D',
    valuePlaceholder: 'RS Value',
  },
  {
    key: 'rsi',
    name: 'RSI',
    operator: 'Greater Than',
    defaultUnit: 'D',
    valuePlaceholder: 'RSI (0-100)',
  },
  {
    key: 'rs_line',
    name: 'RS Line',
    operator: 'Greater Than or Equal To',
    valuePlaceholder: 'RS Line (%)',
  },
  {
    key: 'all_time_high_low',
    name: 'All time High/ Low',
    operator: 'Greater Than',
    defaultHighLow: 'High',
    valuePlaceholder: 'From High/Low (%)',
  },
  {
    key: 'obv',
    name: 'OBV',
    operator: 'Greater Than',
    defaultCompareTarget: 'OBV',
    periodPlaceholder: 'Period (Days)',
    comparePeriodPlaceholder: 'Period (Days)',
  },
  {
    key: 'pvt',
    name: 'PVT',
    operator: 'Greater Than',
    defaultCompareTarget: 'PVT',
    periodPlaceholder: 'Period (Days)',
    comparePeriodPlaceholder: 'Period (Days)',
  },
]

export const DEFAULT_FILTERS = []
