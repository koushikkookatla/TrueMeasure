package com.portal.instrument.dto.response;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class DashboardStats {
    private long totalInstruments;
    private long pendingRequests;
    private long underInspectionRequests;
    private long activeCertificates;
    private long revokedCertificates;
    private long expiredCertificates;
    private long expiringWithin30Days;
    private double passRatePercentage;
}
