# 시연용 데이터 초기화 스크립트 (로컬 Docker 환경 전용)
# 1) 로컬 MySQL의 비용 기록과 예산을 모두 지우고
# 2) API로 시연 데이터를 다시 넣습니다.
#
# 실행: cloudguard 폴더에서
#   powershell -ExecutionPolicy Bypass -File scripts\reset-demo.ps1

$ErrorActionPreference = 'Stop'
$Api = 'http://localhost:8080'

# 0. 앱이 떠 있는지 먼저 확인
try {
    Invoke-RestMethod -Uri "$Api/api/costs?yearMonth=2026-11" | Out-Null
} catch {
    Write-Host '백엔드에 연결할 수 없습니다. 먼저 docker compose up -d 를 실행하세요.' -ForegroundColor Red
    exit 1
}

# 1. 로컬 DB 비우기 (Flyway 이력 테이블은 건드리지 않음)
Write-Host '로컬 DB의 비용 기록과 예산을 지웁니다...'
# SQL은 표준 입력으로 넘깁니다. (PowerShell 5.1은 외부 명령 인자 안의 큰따옴표를 깨뜨리기 때문)
'DELETE FROM cost_records; DELETE FROM monthly_budgets;' |
    docker compose exec -T db sh -c 'MYSQL_PWD=$MYSQL_PASSWORD mysql -u$MYSQL_USER $MYSQL_DATABASE'
if ($LASTEXITCODE -ne 0) {
    Write-Host 'DB를 비우지 못했습니다. docker compose ps 로 db 컨테이너 상태를 확인하세요.' -ForegroundColor Red
    exit 1
}

function Add-Budget($yearMonth, $limit) {
    $body = @{ yearMonth = $yearMonth; monthlyLimit = $limit } | ConvertTo-Json
    Invoke-RestMethod -Method Post -Uri "$Api/api/budgets/add" -ContentType 'application/json' -Body $body | Out-Null
}

function Add-Cost($service, $cost, $date) {
    $body = @{ cloudService = $service; cost = $cost; usageDate = $date } | ConvertTo-Json
    Invoke-RestMethod -Method Post -Uri "$Api/api/costs/add-cost" -ContentType 'application/json' -Body $body | Out-Null
}

# 2. 시연 데이터
# 11월: 예산 100, 비용 69.999 → 표시 70.00%, 상태 SAFE (반올림과 판정 분리 시연)
Write-Host '11월 시연 데이터를 넣습니다...'
Add-Budget '2026-11' 100
Add-Cost 'EC2' 40 '2026-11-03'
Add-Cost 'RDS' 20 '2026-11-10'
Add-Cost 'S3' 9.999 '2026-11-15'

# 10월: 예산 50, 비용 52.3 → 104.60%, 상태 EXCEEDED (초과 상태 시연)
Write-Host '10월 시연 데이터를 넣습니다...'
Add-Budget '2026-10' 50
Add-Cost 'EC2' 30 '2026-10-05'
Add-Cost 'RDS' 18.5 '2026-10-12'
Add-Cost 'OTHER' 3.8 '2026-10-20'

Write-Host '완료: 11월 70.00% 안전, 10월 104.60% 초과, 12월은 예산 없음' -ForegroundColor Green
