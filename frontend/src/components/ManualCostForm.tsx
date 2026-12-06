import { useState, type FormEvent } from 'react'
import { addManualCost } from '../api/cloudguard'
import { ApiError } from '../api/client'
import type { CloudService } from '../api/types'
import { SERVICES, toNumberOrNull } from '../format'

interface Props {
  yearMonth: string
  onSaved: () => void
}

export function ManualCostForm({ yearMonth, onSaved }: Props) {
  const [service, setService] = useState<CloudService>('EC2')
  const [cost, setCost] = useState('')
  const [usageDate, setUsageDate] = useState(`${yearMonth}-01`)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError(null)
    try {
      await addManualCost(service, toNumberOrNull(cost), usageDate)
      setCost('')
      onSaved()
    } catch (e) {
      setError(e instanceof ApiError ? e.message : '알 수 없는 오류가 발생했습니다.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="card">
      <div className="card-header">
        <h2>비용 직접 등록</h2>
        <span className="total">AWS 재수집 시에도 유지됩니다</span>
      </div>
      <form className="form" onSubmit={handleSubmit}>
        <label>
          서비스
          <select value={service} onChange={(e) => setService(e.target.value as CloudService)}>
            {SERVICES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label>
          금액 (USD)
          <input type="number" step="any" value={cost} onChange={(e) => setCost(e.target.value)} />
        </label>
        <label>
          발생일
          <input type="date" value={usageDate} onChange={(e) => setUsageDate(e.target.value)} />
        </label>
        <button type="submit" disabled={saving}>
          {saving ? '등록 중' : '등록'}
        </button>
      </form>
      {error && <p className="form-error">{error}</p>}
    </section>
  )
}
