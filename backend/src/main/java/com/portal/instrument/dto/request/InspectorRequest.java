package com.portal.instrument.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class InspectorRequest {
    @NotBlank(message = "Full name is required")
    private String fullName;

    @NotBlank(message = "Badge number is required")
    private String badgeNumber;

    private String department;
    private String specialization;
    private String phone;
}
