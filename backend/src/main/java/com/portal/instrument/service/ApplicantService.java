package com.portal.instrument.service;

import com.portal.instrument.dto.request.InstrumentRequest;
import com.portal.instrument.dto.request.VerificationRequestDto;
import com.portal.instrument.dto.response.CertificateResponse;
import com.portal.instrument.dto.response.InstrumentResponse;
import com.portal.instrument.dto.response.VerificationRequestResponse;
import com.portal.instrument.entity.*;
import com.portal.instrument.enums.CertificateStatus;
import com.portal.instrument.enums.RequestStatus;
import com.portal.instrument.enums.RequestType;
import com.portal.instrument.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ApplicantService {

    private final InstrumentRepository instrumentRepository;
    private final VerificationRequestRepository requestRepository;
    private final CertificateRepository certificateRepository;
    private final InspectionReportRepository reportRepository;
    private final UserRepository userRepository;
    private final PdfGeneratorService pdfGeneratorService;

    // ── Instruments ──────────────────────────────────────────────

    @Transactional
    public InstrumentResponse createInstrument(InstrumentRequest req, String email) {
        User applicant = findUserByEmail(email);

        if (instrumentRepository.findBySerialNumber(req.getSerialNumber()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "An instrument with serial number '" + req.getSerialNumber() + "' already exists");
        }

        Instrument instrument = Instrument.builder()
                .applicant(applicant)
                .serialNumber(req.getSerialNumber())
                .instrumentName(req.getInstrumentName())
                .category(req.getCategory())
                .manufacturer(req.getManufacturer())
                .model(req.getModel())
                .measurementRange(req.getMeasurementRange())
                .location(req.getLocation())
                .build();

        return toInstrumentResponse(instrumentRepository.save(instrument));
    }

    public List<InstrumentResponse> getMyInstruments(String email) {
        User applicant = findUserByEmail(email);
        return instrumentRepository.findByApplicantId(applicant.getId())
                .stream()
                .map(this::toInstrumentResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public InstrumentResponse updateInstrument(Long id, InstrumentRequest req, String email) {
        User applicant = findUserByEmail(email);
        Instrument instrument = instrumentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Instrument not found"));

        if (!instrument.getApplicant().getId().equals(applicant.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You do not own this instrument");
        }

        boolean activeRequestExists = requestRepository.existsByInstrumentIdAndStatusIn(id,
                List.of(RequestStatus.PENDING, RequestStatus.UNDER_INSPECTION));
        if (activeRequestExists) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Cannot edit instrument while a PENDING or UNDER_INSPECTION request is active");
        }

        // Allow serial number change only if unchanged or unique
        if (!instrument.getSerialNumber().equals(req.getSerialNumber())) {
            instrumentRepository.findBySerialNumber(req.getSerialNumber()).ifPresent(existing -> {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "Serial number '" + req.getSerialNumber() + "' is already in use");
            });
            instrument.setSerialNumber(req.getSerialNumber());
        }

        instrument.setInstrumentName(req.getInstrumentName());
        instrument.setCategory(req.getCategory());
        instrument.setManufacturer(req.getManufacturer());
        instrument.setModel(req.getModel());
        instrument.setMeasurementRange(req.getMeasurementRange());
        instrument.setLocation(req.getLocation());

        return toInstrumentResponse(instrumentRepository.save(instrument));
    }

    // ── Verification Requests ─────────────────────────────────────

    @Transactional
    public VerificationRequestResponse createRequest(VerificationRequestDto req, String email) {
        User applicant = findUserByEmail(email);

        Instrument instrument = instrumentRepository.findById(req.getInstrumentId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Instrument not found"));

        if (!instrument.getApplicant().getId().equals(applicant.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You do not own this instrument");
        }

        boolean duplicate = requestRepository.existsByInstrumentIdAndStatusIn(req.getInstrumentId(),
                List.of(RequestStatus.PENDING, RequestStatus.UNDER_INSPECTION));
        if (duplicate) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "This instrument already has an active PENDING or UNDER_INSPECTION request");
        }

        if (req.getRequestType() == RequestType.NEW) {
            if (certificateRepository.existsByInstrumentIdAndStatus(req.getInstrumentId(), CertificateStatus.ACTIVE)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "Duplicate certification blocked: this instrument already has an ACTIVE valid certificate.");
            }
        } else if (req.getRequestType() == RequestType.RENEWAL) {
            certificateRepository.findTopByInstrumentIdAndStatusOrderByIdDesc(
                    req.getInstrumentId(), CertificateStatus.ACTIVE).ifPresent(activeCert -> {
                if (activeCert.getExpiryDate().isAfter(LocalDate.now().plusDays(30))) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT,
                            "Instrument already holds a valid active certificate. Renewal is only permitted when revoked, expired, or within 30 days of expiry.");
                }
            });
        }

        VerificationRequest vr = VerificationRequest.builder()
                .instrument(instrument)
                .applicant(applicant)
                .requestType(req.getRequestType())
                .applicantNotes(req.getApplicantNotes())
                .build();

        return toRequestResponse(requestRepository.save(vr));
    }

    public List<VerificationRequestResponse> getMyRequests(String email) {
        User applicant = findUserByEmail(email);
        return requestRepository.findByApplicantIdOrderBySubmittedAtDesc(applicant.getId())
                .stream()
                .map(this::toRequestResponse)
                .collect(Collectors.toList());
    }

    public List<CertificateResponse> getMyCertificates(String email) {
        User applicant = findUserByEmail(email);
        return certificateRepository.findByApplicantId(applicant.getId())
                .stream()
                .map(this::toCertificateResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public byte[] downloadCertificatePdf(String certNo, String email) {
        User applicant = findUserByEmail(email);
        Certificate cert = certificateRepository.findByCertificateNumber(certNo)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Certificate not found: " + certNo));

        if (!cert.getInstrument().getApplicant().getId().equals(applicant.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "You do not have permission to download this certificate");
        }

        InspectionReport report = reportRepository.findByRequestId(cert.getRequest().getId()).orElse(null);
        return pdfGeneratorService.generateCertificatePdf(cert, report);
    }

    // ── Mappers ───────────────────────────────────────────────────

    public InstrumentResponse toInstrumentResponse(Instrument i) {
        return InstrumentResponse.builder()
                .id(i.getId())
                .serialNumber(i.getSerialNumber())
                .instrumentName(i.getInstrumentName())
                .category(i.getCategory())
                .manufacturer(i.getManufacturer())
                .model(i.getModel())
                .measurementRange(i.getMeasurementRange())
                .location(i.getLocation())
                .applicantId(i.getApplicant().getId())
                .applicantName(i.getApplicant().getFullName())
                .createdAt(i.getCreatedAt())
                .build();
    }

    public VerificationRequestResponse toRequestResponse(VerificationRequest vr) {
        VerificationRequestResponse.VerificationRequestResponseBuilder builder =
                VerificationRequestResponse.builder()
                        .id(vr.getId())
                        .instrumentId(vr.getInstrument().getId())
                        .serialNumber(vr.getInstrument().getSerialNumber())
                        .instrumentName(vr.getInstrument().getInstrumentName())
                        .applicantId(vr.getApplicant().getId())
                        .applicantName(vr.getApplicant().getFullName())
                        .applicantEmail(vr.getApplicant().getEmail())
                        .requestType(vr.getRequestType())
                        .status(vr.getStatus())
                        .applicantNotes(vr.getApplicantNotes())
                        .submittedAt(vr.getSubmittedAt())
                        .updatedAt(vr.getUpdatedAt());

        if (vr.getInspector() != null) {
            builder.inspectorId(vr.getInspector().getId())
                   .inspectorName(vr.getInspector().getFullName())
                   .inspectorBadge(vr.getInspector().getBadgeNumber());
        }

        // Optionally load the inspection report
        reportRepository.findByRequestId(vr.getId()).ifPresent(report -> {
            builder.inspectionResult(report.getResult())
                   .deviation(report.getDeviation())
                   .remarks(report.getRemarks())
                   .inspectedDate(report.getInspectedDate());
        });

        // Optionally load certificate number
        certificateRepository.findByRequestId(vr.getId()).ifPresent(cert ->
                builder.certificateNumber(cert.getCertificateNumber()));

        return builder.build();
    }

    public CertificateResponse toCertificateResponse(Certificate c) {
        return CertificateResponse.builder()
                .id(c.getId())
                .certificateNumber(c.getCertificateNumber())
                .instrumentId(c.getInstrument().getId())
                .serialNumber(c.getInstrument().getSerialNumber())
                .instrumentName(c.getInstrument().getInstrumentName())
                .requestId(c.getRequest().getId())
                .applicantId(c.getInstrument().getApplicant().getId())
                .applicantName(c.getInstrument().getApplicant().getFullName())
                .issuedByAdminName(c.getIssuedByAdmin().getFullName())
                .issueDate(c.getIssueDate())
                .expiryDate(c.getExpiryDate())
                .status(c.getStatus())
                .revocationReason(c.getRevocationReason())
                .createdAt(c.getCreatedAt())
                .build();
    }

    private User findUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
    }
}
