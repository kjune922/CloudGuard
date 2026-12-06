import type { BudgetStatus, CloudService, CostSource } from './api/types'

export function formatUsd(amount: number) {
  return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`
}

export function currentYearMonth() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  return `${now.getFullYear()}-${month}`
}

export const STATUS_LABEL: Record<BudgetStatus, string> = {
  SAFE: '안전',
  CAUTION: '주의',
  WARNING: '경고',
  EXCEEDED: '초과',
}

export const SOURCE_LABEL: Record<CostSource, string> = {
  AWS_COST_EXPLORER: 'AWS 수집',
  MANUAL: '수동 등록',
}

export const SERVICES: CloudService[] = ['EC2', 'RDS', 'S3', 'OTHER']

// 빈 입력은 null로 보내서, "필수입니다" 검증을 서버가 하도록 합니다.
export function toNumberOrNull(value: string) {
  return value.trim() === '' ? null : Number(value)
}
