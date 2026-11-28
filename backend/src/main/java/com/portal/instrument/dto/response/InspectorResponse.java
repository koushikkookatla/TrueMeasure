package com.portal.instrument.dto.response;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class InspectorResponse {
    private Long id;
    private String fullName;
    private String badgeNumber;
    private String department;
    private String specialization;
    private String phone;
    private boolean active;
    private LocalDateTime createdAt;
}
