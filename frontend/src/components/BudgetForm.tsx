import { useState, type FormEvent } from 'react'
import { createBudget, updateBudget } from '../api/cloudguard'
import { ApiError } from '../api/client'
import { toNumberOrNull } from '../format'

interface Props {
  yearMonth: string
  currentLimit: number | null // null이면 아직 예산이 없는 달
  onSaved: () => void
}

export function BudgetForm({ yearMonth, currentLimit, onSaved }: Props) {
  const isNew = currentLimit === null
  const [limit, setLimit] = useState(currentLimit?.toString() ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault() // 폼 제출 시 페이지가 새로고침되지 않게 막습니다.
    setSaving(true)
    setError(null)
    try {
      const monthlyLimit = toNumberOrNull(limit)
      if (isNew) {
        await createBudget(yearMonth, monthlyLimit)
      } else {
        await updateBudget(yearMonth, monthlyLimit)
      }
      onSaved()
    } catch (e) {
      // 입력 검증은 서버가 합니다. 화면은 서버가 준 메시지를 그대로 보여 줍니다.
      setError(e instanceof ApiError ? e.message : '알 수 없는 오류가 발생했습니다.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="card">
      <div className="card-header">
        <h2>예산 설정</h2>
        <span className="total">{yearMonth}</span>
      </div>
      <form className="form" onSubmit={handleSubmit}>
        <label>
          월 예산 (USD)
          <input type="number" step="any" value={limit} onChange={(e) => setLimit(e.target.value)} />
        </label>
        <button type="submit" disabled={saving}>
          {saving ? '저장 중' : isNew ? '예산 등록' : '예산 수정'}
        </button>
      </form>
      {error && <p className="form-error">{error}</p>}
    </section>
  )
}
