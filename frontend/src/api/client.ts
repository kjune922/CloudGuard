import type { ErrorResponse } from './types'

const BASE_URL = 'http://localhost:8080'

// 서버의 ErrorResponse(code, message)를 화면에서 쓰기 쉽게 담는 에러
export class ApiError extends Error {
  readonly status: number
  readonly code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

// 모든 API 호출이 거치는 함수. 성공하면 JSON을, 실패하면 ApiError를 던집니다.
export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = options.body ? { 'Content-Type': 'application/json' } : undefined

  let response: Response
  try {
    response = await fetch(`${BASE_URL}${path}`, { ...options, headers })
  } catch {
    // 서버가 꺼져 있거나 CORS로 막히면 fetch 자체가 실패합니다.
    throw new ApiError(0, 'NETWORK_ERROR', '서버에 연결할 수 없습니다. 백엔드가 실행 중인지 확인해 주세요.')
  }

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ErrorResponse | null
    throw new ApiError(
      response.status,
      body?.code ?? 'UNKNOWN_ERROR',
      body?.message ?? `요청이 실패했습니다. (HTTP ${response.status})`,
    )
  }

  // 204 No Content는 본문이 없습니다. (예: AWS 비용 수집)
  if (response.status === 204) {
    return undefined as T
  }
  return (await response.json()) as T
}
