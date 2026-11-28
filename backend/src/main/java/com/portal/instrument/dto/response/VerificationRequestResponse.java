package com.portal.instrument.dto.response;

import com.portal.instrument.enums.RequestStatus;
import com.portal.instrument.enums.RequestType;
import com.portal.instrument.enums.InspectionResult;
import lombok.Builder;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
public class VerificationRequestResponse {
    private Long id;

    // Instrument
    private Long instrumentId;
    private String serialNumber;
    private String instrumentName;

    // Applicant
    private Long applicantId;
    private String applicantName;
    private String applicantEmail;

    // Inspector (nullable)
    private Long inspectorId;
    private String inspectorName;
    private String inspectorBadge;

    // Request
    private RequestType requestType;
    private RequestStatus status;
    private String applicantNotes;
    private LocalDateTime submittedAt;
    private LocalDateTime updatedAt;

    // Inspection report (nullable)
    private InspectionResult inspectionResult;
    private String deviation;
    private String remarks;
    private LocalDate inspectedDate;

    // Certificate (nullable, populated if approved)
    private String certificateNumber;
}
