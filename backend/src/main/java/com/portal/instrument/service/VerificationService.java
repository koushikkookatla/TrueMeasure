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
        String normalized = certNo == null ? "" : certNo.trim().toUpperCase();
        normalized = normalized.replaceAll("^CERT-(\\d{4})(\\d{6})$", "CERT-$1-$2");

        Certificate cert = certificateRepository.findByCertificateNumberIgnoreCase(normalized)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Certificate not found: " + certNo));
        return buildVerificationResponse(cert, false);
    }

    @Transactional
    public VerificationResponse verifyBySerialNumber(String serialNumber) {
        String normalizedSerial = serialNumber == null ? "" : serialNumber.trim();

        Certificate cert = certificateRepository
                .findTopByInstrumentSerialNumberIgnoreCaseOrderByIdDesc(normalizedSerial)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "No certificate found for instrument serial number: " + serialNumber));
        return buildVerificationResponse(cert, true);
    }

    private VerificationResponse buildVerificationResponse(Certificate cert, boolean maskCertNumber) {
        // Live expiry check
        if (cert.getStatus() == CertificateStatus.ACTIVE && cert.getExpiryDate().isBefore(LocalDate.now())) {
            cert.setStatus(CertificateStatus.EXPIRED);
            cert = certificateRepository.save(cert);
        }

        Instrument inst = cert.getInstrument();
        User owner = inst.getApplicant();

        // Always compute integrity using the real DB certificate number
        boolean integrityVerified = hashUtil.verifyHash(
                cert.getCertificateNumber(),
                inst.getSerialNumber(),
                cert.getIssueDate(),
                cert.getExpiryDate(),
                cert.getVerificationHash()
        );

        String displayCertNo = maskCertNumber
                ? maskCertificateNumber(cert.getCertificateNumber())
                : cert.getCertificateNumber();

        VerificationResponse.VerificationResponseBuilder builder = VerificationResponse.builder()
                .integrityVerified(integrityVerified)
                .certificateNumber(displayCertNo)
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

    private String maskCertificateNumber(String certNo) {
        if (certNo == null || certNo.length() <= 4) {
            return "CERT-****";
        }
        int lastDash = certNo.lastIndexOf('-');
        String lastTwo = certNo.substring(certNo.length() - 2);
        if (lastDash > 0) {
            String prefix = certNo.substring(0, lastDash + 1);
            return prefix + "****" + lastTwo;
        }
        return "CERT-****" + lastTwo;
    }
}
