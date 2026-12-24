import { Star, TrendingUp, Shield, Database } from 'lucide-react'

export default function IndicatorIcon({ type }) {
  switch (type) {
    case 'star':
      return <Star size={17} color="#475569" strokeWidth={1.8} />
    case 'trending':
      return <TrendingUp size={17} color="#1e293b" strokeWidth={2.2} />
    case 'shield':
      return <Shield size={17} color="#1e293b" strokeWidth={2} />
    case 'database':
      return <Database size={17} color="#1e293b" strokeWidth={2} />
    default:
      return <TrendingUp size={17} color="#1e293b" strokeWidth={2} />
  }
}
