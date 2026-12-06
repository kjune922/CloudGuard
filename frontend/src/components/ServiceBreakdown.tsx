import type { MonthlyCostBreakdownResponse } from '../api/types'
import { formatUsd, SERVICES } from '../format'

interface Props {
  breakdown: MonthlyCostBreakdownResponse
}

export function ServiceBreakdown({ breakdown }: Props) {
  // 가장 큰 비용을 100%로 두고 나머지 막대 길이를 비율로 정합니다.
  const maxCost = Math.max(...SERVICES.map((service) => breakdown.serviceCosts[service] ?? 0))

  return (
    <section className="card">
      <div className="card-header">
        <h2>서비스별 비용</h2>
        <span className="total">합계 {formatUsd(breakdown.totalCost)}</span>
      </div>

      <ul className="service-list">
        {SERVICES.map((service) => {
          const cost = breakdown.serviceCosts[service] ?? 0
          const width = maxCost > 0 ? (cost / maxCost) * 100 : 0
          return (
            <li key={service}>
              <span className="service-name">{service}</span>
              <div className="bar-track small">
                <div className="bar-fill service" style={{ width: `${width}%` }} />
              </div>
              <span className="service-cost">{formatUsd(cost)}</span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
