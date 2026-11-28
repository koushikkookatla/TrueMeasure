package com.portal.instrument.dto.response;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class InstrumentResponse {
    private Long id;
    private String serialNumber;
    private String instrumentName;
    private String category;
    private String manufacturer;
    private String model;
    private String measurementRange;
    private String location;
    private Long applicantId;
    private String applicantName;
    private LocalDateTime createdAt;
}
