package com.cloudguard.cloudguard.cost.dto;

import com.cloudguard.cloudguard.cost.domain.CloudService;
import com.cloudguard.cloudguard.cost.domain.CostRecord;
import com.cloudguard.cloudguard.cost.domain.CostSource;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
public class CostRecordResponse {

    private final Long id;
    private final CloudService service; // 사용한 서비스
    private final BigDecimal cost; // 비용
    private final LocalDate usageDate; // 비용발생일
    private final CostSource source;

    public CostRecordResponse(Long id, CloudService service, BigDecimal cost, LocalDate usageDate, CostSource source) {
        this.id = id;
        this.service = service;
        this.cost = cost;
        this.usageDate = usageDate;
        this.source = source;
    }

    public static CostRecordResponse from(CostRecord costRecord) {
        return new CostRecordResponse(
                costRecord.getId(),
                costRecord.getService(),
                costRecord.getCost(),
                costRecord.getUsageDate(),
                costRecord.getSource()
                );
    }
}
