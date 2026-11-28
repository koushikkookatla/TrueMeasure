package com.portal.instrument.dto.response;

import com.portal.instrument.enums.CertificateStatus;
import com.portal.instrument.enums.InspectionResult;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;

@Data
@Builder
public class VerificationResponse {
    private boolean integrityVerified;
    private String certificateNumber;
    private CertificateStatus status;
    private String revocationReason;
    private LocalDate issueDate;
    private LocalDate expiryDate;
    private String verificationHash;

    // Instrument metadata
    private String instrumentName;
    private String serialNumber;
    private String category;
    private String manufacturer;
    private String model;
    private String measurementRange;
    private String location;

    // Owner organization
    private String ownerName;
    private String ownerOrganization;

    // Calibration readings
    private String standardValue;
    private String measuredValue;
    private String deviation;
    private String toleranceLimit;
    private InspectionResult inspectionResult;
    private String remarks;
    private LocalDate inspectedDate;

    // Field inspector
    private String inspectorName;
    private String inspectorBadge;
}
