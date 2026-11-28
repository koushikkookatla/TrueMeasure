package com.portal.instrument.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class ReviewInspectionRequest {

    @NotNull(message = "Standard value is required")
    private Double standardValue;

    @NotNull(message = "Measured value is required")
    private Double measuredValue;

    @NotNull(message = "Tolerance limit is required")
    @DecimalMin(value = "0.0", message = "Tolerance limit must be non-negative")
    private Double toleranceLimit;

    private String remarks;

    @Min(value = 1, message = "Validity months must be at least 1")
    private Integer validityMonths = 12;

    private LocalDate inspectedDate;
}
