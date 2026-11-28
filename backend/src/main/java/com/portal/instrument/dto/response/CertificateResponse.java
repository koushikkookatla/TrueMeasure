package com.portal.instrument.dto.response;

import com.portal.instrument.enums.CertificateStatus;
import lombok.Builder;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
public class CertificateResponse {
    private Long id;
    private String certificateNumber;

    // Instrument
    private Long instrumentId;
    private String serialNumber;
    private String instrumentName;

    // Request
    private Long requestId;

    // Applicant (via instrument)
    private Long applicantId;
    private String applicantName;

    // Admin who issued
    private String issuedByAdminName;

    private LocalDate issueDate;
    private LocalDate expiryDate;
    private CertificateStatus status;
    private String revocationReason;
    private LocalDateTime createdAt;
}
