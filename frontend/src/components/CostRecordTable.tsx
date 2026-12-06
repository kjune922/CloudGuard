import type { CostRecordResponse } from '../api/types'
import { formatUsd, SOURCE_LABEL } from '../format'

interface Props {
  records: CostRecordResponse[]
}

export function CostRecordTable({ records }: Props) {
  const awsCount = records.filter((record) => record.source === 'AWS_COST_EXPLORER').length
  const manualCount = records.length - awsCount

  return (
    <section className="card">
      <div className="card-header">
        <h2>비용 기록</h2>
        <span className="total">
          총 {records.length}건 (AWS {awsCount}건, 수동 {manualCount}건)
        </span>
      </div>

      {records.length === 0 ? (
        <p className="empty">이 달의 비용 기록이 없습니다.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>발생일</th>
              <th>서비스</th>
              <th>출처</th>
              <th className="number">금액</th>
            </tr>
          </thead>
          <tbody>
            {records.map((record) => (
              <tr key={record.id}>
                <td>{record.usageDate}</td>
                <td>{record.service}</td>
                <td>
                  <span className={`badge source-${record.source === 'MANUAL' ? 'manual' : 'aws'}`}>
                    {SOURCE_LABEL[record.source]}
                  </span>
                </td>
                <td className="number">{formatUsd(record.cost)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
