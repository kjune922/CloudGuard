import { ApiError, request } from './client'
import type {
  CloudService,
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

// 예산이 없는 달은 서버가 404를 돌려주고 화면에서는 에러가 아니라 "예산 미등록"으로 보여줌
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

// 예산이 없는 달은 등록(POST), 있는 달은 수정(PUT)을 사용합니다.
export function createBudget(yearMonth: string, monthlyLimit: number | null) {
  return request<void>('/api/budgets/add', {
    method: 'POST',
    body: JSON.stringify({ yearMonth, monthlyLimit }),
  })
}

export function updateBudget(yearMonth: string, monthlyLimit: number | null) {
  return request<void>(`/api/budgets/${yearMonth}`, {
    method: 'PUT',
    body: JSON.stringify({ monthlyLimit }),
  })
}

export function addManualCost(cloudService: CloudService, cost: number | null, usageDate: string) {
  return request<void>('/api/costs/add-cost', {
    method: 'POST',
    body: JSON.stringify({ cloudService, cost, usageDate }),
  })
}
