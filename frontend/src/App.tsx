import { useEffect, useState } from 'react'
import { getBudgetStatus, getCostBreakdown, getCostRecords } from './api/cloudguard'
import type { BudgetStatusResponse, CostRecordResponse, MonthlyCostBreakdownResponse } from './api/types'
import { BudgetForm } from './components/BudgetForm'
import { BudgetStatusCard } from './components/BudgetStatusCard'
import { CostRecordTable } from './components/CostRecordTable'
import { ManualCostForm } from './components/ManualCostForm'
import { ServiceBreakdown } from './components/ServiceBreakdown'
import { currentYearMonth } from './format'
import './App.css'

interface DashboardData {
  budget: BudgetStatusResponse | null
  breakdown: MonthlyCostBreakdownResponse
  records: CostRecordResponse[]
}

function App() {
  const [yearMonth, setYearMonth] = useState(currentYearMonth())
  const [reloadKey, setReloadKey] = useState(0) // 값이 바뀌면 같은 달을 다시 조회합니다.
  const [data, setData] = useState<DashboardData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    // 월을 빠르게 바꾸면 이전 달 응답이 늦게 도착할 수 있습니다.
    // ignore가 true가 된 요청의 결과는 화면에 반영하지 않습니다.
    let ignore = false
    setLoading(true)
    setError(null)

    Promise.all([getBudgetStatus(yearMonth), getCostBreakdown(yearMonth), getCostRecords(yearMonth)])
      .then(([budget, breakdown, records]) => {
        if (!ignore) setData({ budget, breakdown, records })
      })
      .catch((e: Error) => {
        if (!ignore) setError(e.message)
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })

    return () => {
      ignore = true
    }
  }, [yearMonth, reloadKey])

  // 저장이 끝나면 같은 달을 다시 조회해서 카드와 표를 갱신합니다.
  const reload = () => setReloadKey((key) => key + 1)

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>CloudGuard</h1>
          <p className="subtitle">AWS 비용과 월 예산 사용 상태</p>
        </div>
        <div className="controls">
          <input
            type="month"
            value={yearMonth}
            onChange={(e) => e.target.value && setYearMonth(e.target.value)}
            aria-label="조회 월"
          />
          <button type="button" onClick={reload} disabled={loading}>
            {loading ? '불러오는 중' : '새로고침'}
          </button>
        </div>
      </header>

      {error && <p className="error-banner">{error}</p>}

      {data && (
        <main className="dashboard">
          <BudgetStatusCard budget={data.budget} />
          <ServiceBreakdown breakdown={data.breakdown} />
          {/* key가 바뀌면 폼을 새로 만들어 입력칸을 현재 값으로 다시 채웁니다. */}
          <BudgetForm
            key={`${yearMonth}-${data.budget?.monthlyLimit ?? 'none'}`}
            yearMonth={yearMonth}
            currentLimit={data.budget?.monthlyLimit ?? null}
            onSaved={reload}
          />
          <ManualCostForm key={yearMonth} yearMonth={yearMonth} onSaved={reload} />
          <div className="full-width">
            <CostRecordTable records={data.records} />
          </div>
        </main>
      )}
    </div>
  )
}

export default App
