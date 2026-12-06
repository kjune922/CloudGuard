import type { BudgetStatusResponse } from '../api/types'
import { formatUsd, STATUS_LABEL } from '../format'

interface Props {
  budget: BudgetStatusResponse | null
}

export function BudgetStatusCard({ budget }: Props) {
  if (budget === null) {
    return (
      <section className="card">
        <h2>예산 상태</h2>
        <p className="empty">이 달에는 등록된 예산이 없습니다.</p>
      </section>
    )
  }

  // 막대는 100%를 넘으면 칸을 벗어나므로 너비만 100으로 제한합니다. 숫자는 실제 값을 보여 줍니다.
  const barWidth = Math.min(budget.usageRate, 100)

  return (
    <section className="card">
      <div className="card-header">
        <h2>예산 상태</h2>
        <span className={`badge status-${budget.status.toLowerCase()}`}>
          {STATUS_LABEL[budget.status]}
        </span>
      </div>

      <p className="usage-rate">{budget.usageRate.toFixed(2)}%</p>
      <div className="bar-track">
        <div className={`bar-fill status-${budget.status.toLowerCase()}`} style={{ width: `${barWidth}%` }} />
        <span className="bar-mark" style={{ left: '70%' }} />
        <span className="bar-mark" style={{ left: '85%' }} />
      </div>

      <dl className="budget-numbers">
        <div>
          <dt>이번 달 비용</dt>
          <dd>{formatUsd(budget.totalCost)}</dd>
        </div>
        <div>
          <dt>월 예산</dt>
          <dd>{formatUsd(budget.monthlyLimit)}</dd>
        </div>
      </dl>
      <p className="hint">상태는 반올림 전 금액으로 판정합니다. (70% 주의, 85% 경고, 100% 초과)</p>
    </section>
  )
}
