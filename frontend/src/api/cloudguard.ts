import { ApiError, request } from './client'
import type {
  BudgetStatusResponse,
  CostRecordResponse,
  MonthlyCostBreakdownResponse,
} from './types'

export function getCostRecords(yearMonth: string) {
  return request<CostRecordResponse[]>(`/api/costs?yearMonth=${yearMonth}`)
}

export function getCostBreakdown(yearMonth: string) {
  return request<MonthlyCostBreakdownResponse>(`/api/costs/monthly/breakdown?yearMonth=${yearMonth}`)
}

// 예산이 없는 달은 서버가 404를 돌려줍니다. 화면에서는 에러가 아니라 "예산 미등록"으로 보여 줍니다.
export async function getBudgetStatus(yearMonth: string) {
  try {
    return await request<BudgetStatusResponse>(`/api/budgets/status?yearMonth=${yearMonth}`)
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return null
    }
    throw error
  }
}
