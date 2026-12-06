// 백엔드 DTO와 같은 모양으로 맞춘 타입입니다.
// Java의 BigDecimal은 JSON에서 숫자로, YearMonth와 LocalDate는 문자열로 옵니다.

export type CloudService = 'EC2' | 'RDS' | 'S3' | 'OTHER'
export type CostSource = 'MANUAL' | 'AWS_COST_EXPLORER'
export type BudgetStatus = 'SAFE' | 'CAUTION' | 'WARNING' | 'EXCEEDED'

// GET /api/budgets/status
export interface BudgetStatusResponse {
  yearMonth: string // "2026-11"
  monthlyLimit: number
  totalCost: number
  usageRate: number // 표시용 사용률 (%)
  status: BudgetStatus // 반올림 전 금액으로 판정한 상태
}

// GET /api/costs/monthly/breakdown
export interface MonthlyCostBreakdownResponse {
  yearMonth: string
  totalCost: number
  serviceCosts: Record<CloudService, number>
}

// GET /api/costs
export interface CostRecordResponse {
  id: number
  service: CloudService
  cost: number
  usageDate: string // "2026-11-01"
  source: CostSource
}

// GlobalExceptionHandler가 돌려주는 에러 응답
export interface ErrorResponse {
  timestamp: string
  status: number
  code: string
  message: string
  path: string
}
