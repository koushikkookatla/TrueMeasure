package com.portal.instrument.service;

import com.portal.instrument.dto.response.VerificationResponse;
import com.portal.instrument.entity.Certificate;
import com.portal.instrument.entity.InspectionReport;
import com.portal.instrument.entity.Instrument;
import com.portal.instrument.entity.User;
import com.portal.instrument.enums.CertificateStatus;
import com.portal.instrument.repository.CertificateRepository;
import com.portal.instrument.repository.InspectionReportRepository;
import com.portal.instrument.util.HashUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;

@Service
@RequiredArgsConstructor
public class VerificationService {

    private final CertificateRepository certificateRepository;
    private final InspectionReportRepository reportRepository;
    private final HashUtil hashUtil;

    @Transactional
    public VerificationResponse verifyByCertificateNumber(String certNo) {
        Certificate cert = certificateRepository.findByCertificateNumber(certNo)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Certificate not found: " + certNo));
        return buildVerificationResponse(cert);
    }

    @Transactional
    public VerificationResponse verifyBySerialNumber(String serialNumber) {
        Certificate cert = certificateRepository.findTopByInstrumentSerialNumberOrderByCreatedAtDesc(serialNumber)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "No certificate found for instrument serial number: " + serialNumber));
        return buildVerificationResponse(cert);
    }

    private VerificationResponse buildVerificationResponse(Certificate cert) {
        // Live expiry check
        if (cert.getStatus() == CertificateStatus.ACTIVE && cert.getExpiryDate().isBefore(LocalDate.now())) {
            cert.setStatus(CertificateStatus.EXPIRED);
            cert = certificateRepository.save(cert);
        }

        Instrument inst = cert.getInstrument();
        User owner = inst.getApplicant();

        boolean integrityVerified = hashUtil.verifyCertificateHash(
                cert.getCertificateNumber(),
                inst.getSerialNumber(),
                cert.getIssueDate(),
                cert.getExpiryDate(),
                cert.getVerificationHash()
        );

        VerificationResponse.VerificationResponseBuilder builder = VerificationResponse.builder()
                .integrityVerified(integrityVerified)
                .certificateNumber(cert.getCertificateNumber())
                .status(cert.getStatus())
                .revocationReason(cert.getRevocationReason())
                .issueDate(cert.getIssueDate())
                .expiryDate(cert.getExpiryDate())
                .verificationHash(cert.getVerificationHash())
                .instrumentName(inst.getInstrumentName())
                .serialNumber(inst.getSerialNumber())
                .category(inst.getCategory())
                .manufacturer(inst.getManufacturer())
                .model(inst.getModel())
                .measurementRange(inst.getMeasurementRange())
                .location(inst.getLocation())
                .ownerName(owner.getFullName())
                .ownerOrganization(owner.getOrganization());

        InspectionReport report = reportRepository.findByRequestId(cert.getRequest().getId()).orElse(null);
        if (report != null) {
            builder.standardValue(report.getStandardValue())
                   .measuredValue(report.getMeasuredValue())
                   .deviation(report.getDeviation())
                   .toleranceLimit(report.getToleranceLimit())
                   .inspectionResult(report.getResult())
                   .remarks(report.getRemarks())
                   .inspectedDate(report.getInspectedDate());

            if (report.getInspector() != null) {
                builder.inspectorName(report.getInspector().getFullName())
                       .inspectorBadge(report.getInspector().getBadgeNumber());
            }
        }

        return builder.build();
    }
}
