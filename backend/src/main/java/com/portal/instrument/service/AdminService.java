package com.portal.instrument.service;

import com.portal.instrument.dto.request.AssignInspectorRequest;
import com.portal.instrument.dto.request.InspectorRequest;
import com.portal.instrument.dto.request.ReviewInspectionRequest;
import com.portal.instrument.dto.request.RevokeRequest;
import com.portal.instrument.dto.response.*;
import com.portal.instrument.entity.*;
import com.portal.instrument.enums.CertificateStatus;
import com.portal.instrument.enums.InspectionResult;
import com.portal.instrument.enums.RequestStatus;
import com.portal.instrument.enums.RequestType;
import com.portal.instrument.repository.*;
import com.portal.instrument.util.HashUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final InspectorRepository inspectorRepository;
    private final VerificationRequestRepository requestRepository;
    private final CertificateRepository certificateRepository;
    private final InspectionReportRepository reportRepository;
    private final InstrumentRepository instrumentRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;
    private final ApplicantService applicantService;
    private final PdfGeneratorService pdfGeneratorService;
    private final HashUtil hashUtil;

    // ── Inspectors ────────────────────────────────────────────────

    @Transactional
    public InspectorResponse createInspector(InspectorRequest req, String adminEmail) {
        if (inspectorRepository.findByBadgeNumber(req.getBadgeNumber()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Badge number '" + req.getBadgeNumber() + "' already in use");
        }

        Inspector inspector = Inspector.builder()
                .fullName(req.getFullName())
                .badgeNumber(req.getBadgeNumber())
                .department(req.getDepartment())
                .specialization(req.getSpecialization())
                .phone(req.getPhone())
                .build();

        Inspector saved = inspectorRepository.save(inspector);

        User admin = findUserByEmail(adminEmail);
        auditLogService.log(admin, "ADD_INSPECTOR", "Inspector", saved.getId(),
                "Added inspector: " + saved.getFullName() + " [" + saved.getBadgeNumber() + "]");

        return toInspectorResponse(saved);
    }

    public List<InspectorResponse> getAllInspectors() {
        return inspectorRepository.findAll()
                .stream()
                .map(this::toInspectorResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public InspectorResponse toggleInspectorStatus(Long id, boolean active) {
        Inspector inspector = inspectorRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Inspector not found"));
        inspector.setActive(active);
        return toInspectorResponse(inspectorRepository.save(inspector));
    }

    // ── Requests ──────────────────────────────────────────────────

    public List<VerificationRequestResponse> getAllRequests(String statusFilter) {
        List<VerificationRequest> requests;
        if (statusFilter != null && !statusFilter.isBlank()) {
            try {
                RequestStatus status = RequestStatus.valueOf(statusFilter.toUpperCase());
                requests = requestRepository.findByStatusOrderBySubmittedAtDesc(status);
            } catch (IllegalArgumentException e) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Invalid status filter: " + statusFilter);
            }
        } else {
            requests = requestRepository.findAllByOrderBySubmittedAtDesc();
        }

        return requests.stream()
                .map(applicantService::toRequestResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public VerificationRequestResponse assignInspector(Long requestId, AssignInspectorRequest req, String adminEmail) {
        VerificationRequest vr = requestRepository.findById(requestId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Request not found"));

        if (vr.getStatus() != RequestStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Request must be PENDING to assign an inspector (current: " + vr.getStatus() + ")");
        }

        Inspector inspector = inspectorRepository.findById(req.getInspectorId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Inspector not found"));

        if (!inspector.isActive()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Inspector is inactive");
        }

        vr.setInspector(inspector);
        vr.setStatus(RequestStatus.UNDER_INSPECTION);
        VerificationRequest saved = requestRepository.save(vr);

        User admin = findUserByEmail(adminEmail);
        auditLogService.log(admin, "ASSIGN_INSPECTOR", "VerificationRequest", requestId,
                "Assigned inspector " + inspector.getFullName() + " [" + inspector.getBadgeNumber() +
                "] to request #" + requestId);

        return applicantService.toRequestResponse(saved);
    }

    @Transactional
    public VerificationRequestResponse reviewRequest(Long requestId, ReviewInspectionRequest req, String adminEmail) {
        VerificationRequest vr = requestRepository.findById(requestId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Request not found"));

        if (vr.getStatus() != RequestStatus.UNDER_INSPECTION) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Request must be UNDER_INSPECTION to review (current: " + vr.getStatus() + ")");
        }

        if (vr.getInspector() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Request does not have an assigned inspector");
        }

        User admin = findUserByEmail(adminEmail);
        double deviationVal = Math.abs(req.getStandardValue() - req.getMeasuredValue());
        String deviationStr = BigDecimal.valueOf(req.getStandardValue())
                .subtract(BigDecimal.valueOf(req.getMeasuredValue()))
                .abs()
                .stripTrailingZeros()
                .toPlainString();

        LocalDate inspectedDate = req.getInspectedDate() != null ? req.getInspectedDate() : LocalDate.now();
        boolean passed = deviationVal <= req.getToleranceLimit();

        InspectionReport report = InspectionReport.builder()
                .request(vr)
                .inspector(vr.getInspector())
                .loggedByAdmin(admin)
                .standardValue(formatDouble(req.getStandardValue()))
                .measuredValue(formatDouble(req.getMeasuredValue()))
                .toleranceLimit(formatDouble(req.getToleranceLimit()))
                .deviation(deviationStr)
                .result(passed ? InspectionResult.PASS : InspectionResult.FAIL)
                .remarks(req.getRemarks())
                .inspectedDate(inspectedDate)
                .build();

        reportRepository.save(report);

        if (passed) {
            certificateRepository.findTopByInstrumentIdAndStatusOrderByIdDesc(
                    vr.getInstrument().getId(), CertificateStatus.ACTIVE).ifPresent(existingActive -> {
                if (vr.getRequestType() == RequestType.NEW) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT,
                            "Duplicate active certificate prevented for this instrument.");
                }
                if (vr.getRequestType() == RequestType.RENEWAL) {
                    existingActive.setStatus(CertificateStatus.EXPIRED);
                    certificateRepository.save(existingActive);
                }
            });

            vr.setStatus(RequestStatus.APPROVED);
            requestRepository.save(vr);

            int validityMonths = req.getValidityMonths() != null ? req.getValidityMonths() : 12;
            LocalDate issueDate = LocalDate.now();
            LocalDate expiryDate = issueDate.plusMonths(validityMonths);
            String certNo = generateNextCertificateNumber();
            String verificationHash = hashUtil.generateHash(
                    certNo, vr.getInstrument().getSerialNumber(), issueDate, expiryDate);

            Certificate cert = Certificate.builder()
                    .certificateNumber(certNo)
                    .request(vr)
                    .instrument(vr.getInstrument())
                    .issuedByAdmin(admin)
                    .issueDate(issueDate)
                    .expiryDate(expiryDate)
                    .status(CertificateStatus.ACTIVE)
                    .verificationHash(verificationHash)
                    .build();

            Certificate savedCert = certificateRepository.save(cert);

            auditLogService.log(admin, "REVIEW_REQUEST", "VerificationRequest", requestId,
                    "Reviewed request #" + requestId + " -> PASS (deviation: " + deviationStr + ")");
            auditLogService.log(admin, "ISSUE_CERTIFICATE", "Certificate", savedCert.getId(),
                    "Issued certificate " + certNo + " for instrument " + vr.getInstrument().getSerialNumber());
        } else {
            vr.setStatus(RequestStatus.REJECTED);
            requestRepository.save(vr);

            auditLogService.log(admin, "REVIEW_REQUEST", "VerificationRequest", requestId,
                    "Reviewed request #" + requestId + " -> FAIL (deviation: " + deviationStr +
                    " > tolerance: " + formatDouble(req.getToleranceLimit()) + ")");
        }

        return applicantService.toRequestResponse(vr);
    }

    private String generateNextCertificateNumber() {
        long seq = certificateRepository.count() + 1;
        String candidate = String.format("CERT-2026-%06d", seq);
        while (certificateRepository.findByCertificateNumber(candidate).isPresent()) {
            seq++;
            candidate = String.format("CERT-2026-%06d", seq);
        }
        return candidate;
    }

    private String formatDouble(Double val) {
        return BigDecimal.valueOf(val).stripTrailingZeros().toPlainString();
    }

    @Transactional(readOnly = true)
    public byte[] downloadCertificatePdf(String certNo) {
        Certificate cert = certificateRepository.findByCertificateNumber(certNo)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Certificate not found: " + certNo));
        InspectionReport report = reportRepository.findByRequestId(cert.getRequest().getId()).orElse(null);
        return pdfGeneratorService.generateCertificatePdf(cert, report);
    }

    // ── Certificates ──────────────────────────────────────────────

    public List<CertificateResponse> getAllCertificates(String statusFilter, String search) {
        CertificateStatus status = null;
        if (statusFilter != null && !statusFilter.isBlank()) {
            try {
                status = CertificateStatus.valueOf(statusFilter.toUpperCase());
            } catch (IllegalArgumentException e) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Invalid certificate status: " + statusFilter);
            }
        }

        String searchTerm = (search != null && !search.isBlank()) ? search : null;
        return certificateRepository.searchCertificates(status, searchTerm)
                .stream()
                .map(applicantService::toCertificateResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public CertificateResponse revokeCertificate(String certNumber, RevokeRequest req, String adminEmail) {
        Certificate cert = certificateRepository.findByCertificateNumber(certNumber)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Certificate not found: " + certNumber));

        if (cert.getStatus() == CertificateStatus.REVOKED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Certificate is already REVOKED");
        }
        if (cert.getStatus() == CertificateStatus.EXPIRED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot revoke an EXPIRED certificate");
        }

        cert.setStatus(CertificateStatus.REVOKED);
        cert.setRevocationReason(req.getReason());
        Certificate saved = certificateRepository.save(cert);

        User admin = findUserByEmail(adminEmail);
        auditLogService.log(admin, "REVOKE_CERTIFICATE", "Certificate", cert.getId(),
                "Revoked certificate " + certNumber + ". Reason: " + req.getReason());

        return applicantService.toCertificateResponse(saved);
    }

    // ── Dashboard ─────────────────────────────────────────────────

    public DashboardStats getDashboardStats() {
        long total = instrumentRepository.count();
        long pending = requestRepository.findByStatus(RequestStatus.PENDING).size();
        long underInspection = requestRepository.findByStatus(RequestStatus.UNDER_INSPECTION).size();
        long active = certificateRepository.countByStatus(CertificateStatus.ACTIVE);
        long revoked = certificateRepository.countByStatus(CertificateStatus.REVOKED);
        long expired = certificateRepository.countByStatus(CertificateStatus.EXPIRED);
        long expiring = certificateRepository.countExpiringBefore(LocalDate.now().plusDays(30));

        long totalReports = reportRepository.countAll();
        long passed = reportRepository.countPassed();
        double passRate = totalReports == 0 ? 0.0 :
                Math.round((passed * 100.0 / totalReports) * 10.0) / 10.0;

        return DashboardStats.builder()
                .totalInstruments(total)
                .pendingRequests(pending)
                .underInspectionRequests(underInspection)
                .activeCertificates(active)
                .revokedCertificates(revoked)
                .expiredCertificates(expired)
                .expiringWithin30Days(expiring)
                .passRatePercentage(passRate)
                .build();
    }

    // ── Audit Logs ────────────────────────────────────────────────

    private final AuditLogRepository auditLogRepository;

    public List<AuditLogResponse> getAuditLogs() {
        return auditLogRepository.findTop100ByOrderByCreatedAtDesc()
                .stream()
                .map(log -> AuditLogResponse.builder()
                        .id(log.getId())
                        .actorId(log.getActor().getId())
                        .actorName(log.getActor().getFullName())
                        .actorRole(log.getActor().getRole())
                        .action(log.getAction())
                        .entityType(log.getEntityType())
                        .entityId(log.getEntityId())
                        .details(log.getDetails())
                        .createdAt(log.getCreatedAt())
                        .build())
                .collect(Collectors.toList());
    }

    // ── Mappers ───────────────────────────────────────────────────

    private InspectorResponse toInspectorResponse(Inspector i) {
        return InspectorResponse.builder()
                .id(i.getId())
                .fullName(i.getFullName())
                .badgeNumber(i.getBadgeNumber())
                .department(i.getDepartment())
                .specialization(i.getSpecialization())
                .phone(i.getPhone())
                .active(i.isActive())
                .createdAt(i.getCreatedAt())
                .build();
    }

    private User findUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
    }
}
