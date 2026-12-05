package com.cloudguard.cloudguard.cost.service;

import com.cloudguard.cloudguard.cost.domain.CloudService;
import com.cloudguard.cloudguard.cost.domain.CostRecord;
import com.cloudguard.cloudguard.cost.domain.CostSource;
import com.cloudguard.cloudguard.cost.domain.MonthlyCost;
import com.cloudguard.cloudguard.cost.repository.CostRecordRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class CostService {

    private final CostRecordRepository costRecordRepository;

//    @Autowired
//    public CostService(CostRecordRepository costRecordRepository) {
//        this.costRecordRepository = costRecordRepository;
//    }

    public CostRecord addServiceCost(CloudService cloudService, BigDecimal cost, LocalDate usageDate){
        // 출저는 MANUAL로 생성하고, 생성자에서 값을 검증함
        CostRecord costRecord = new CostRecord(cloudService,cost,usageDate);

        // 새 엔티티의 저장을 요청하고, 엔티티를 반환한다. 그리고 내부적으로 em.persist()를 진행
        return costRecordRepository.save(costRecord);
    }

    public BigDecimal calculateMonthlyCost(YearMonth yearMonth){

        if(yearMonth == null){
            throw new IllegalArgumentException("조회할 연월은 필수입니다.");
        }

        LocalDate startDate = yearMonth.atDay(1);
        LocalDate endDate = yearMonth.atEndOfMonth();

        List<CostRecord> records = costRecordRepository.findByUsageDateBetween(
                startDate,
                endDate
        );
        MonthlyCost monthlyCost = new MonthlyCost(records);
        return monthlyCost.calculateTotal(yearMonth);
    }

    public BigDecimal calculateMonthlyCostByService(YearMonth yearMonth,CloudService service){

        if(yearMonth == null){
            throw new IllegalArgumentException("조회할 연월은 필수입니다.");
        }

        if (service == null) {
            throw new IllegalArgumentException("조회할 서비스는 필수입니다.");
        }

        LocalDate startDate = yearMonth.atDay(1);
        LocalDate endDate = yearMonth.atEndOfMonth();

        List<CostRecord> records = costRecordRepository.findByServiceAndUsageDateBetween(
                service,
                startDate,
                endDate
        );
        MonthlyCost monthlyCost = new MonthlyCost(records);
        return monthlyCost.calculateTotal(yearMonth);
    }

    // 월별 전체 서비스 비용 조회 메소드
    public Map<CloudService,BigDecimal> calculateMonthlyCostBreakdown(YearMonth yearMonth) {
        if(yearMonth == null){
            throw new IllegalArgumentException("조회할 연월은 필수입니다.");
        }

        LocalDate startDate = yearMonth.atDay(1);
        LocalDate endDate = yearMonth.atEndOfMonth();

        List<CostRecord> records = costRecordRepository.findByUsageDateBetween(
                startDate,
                endDate
        );

        MonthlyCost monthlyCost = new MonthlyCost(records);

        return monthlyCost.calculateTotalsByService(yearMonth);
    }

    // AWS 전용 저장,갱신 메소드
    @Transactional
    public CostRecord saveOrUpdateAwsCost(CloudService service, BigDecimal cost, LocalDate usageDate) {
        Optional<CostRecord> existingRecord = costRecordRepository.findByServiceAndUsageDateAndSource(
                service,
                usageDate,
                CostSource.AWS_COST_EXPLORER
        );

        if(existingRecord.isPresent()) {
            CostRecord costRecord = existingRecord.get();
            costRecord.updateCost(cost);
            return costRecord;
        }

        CostRecord costRecord = new CostRecord(
                service,
                cost,
                usageDate,
                CostSource.AWS_COST_EXPLORER
        );

        return costRecordRepository.save(costRecord);
    }

    public List<CostRecord> findMonthlyCostRecords(YearMonth yearMonth) {
        if(yearMonth == null) {
            throw new IllegalArgumentException("조회할 연월은 필수입니다.");
        }

        LocalDate startDate = yearMonth.atDay(1);
        LocalDate endDate = yearMonth.atEndOfMonth();

        return costRecordRepository.findByUsageDateBetweenOrderByUsageDateAscIdAsc(startDate, endDate);

    }

}
