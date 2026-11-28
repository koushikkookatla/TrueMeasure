package com.portal.instrument.controller;

import com.portal.instrument.dto.request.InstrumentRequest;
import com.portal.instrument.dto.request.VerificationRequestDto;
import com.portal.instrument.dto.response.CertificateResponse;
import com.portal.instrument.dto.response.InstrumentResponse;
import com.portal.instrument.dto.response.VerificationRequestResponse;
import com.portal.instrument.service.ApplicantService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/applicant")
@RequiredArgsConstructor
public class ApplicantController {

    private final ApplicantService applicantService;

    // ── Instruments ──────────────────────────────────────────────

    @PostMapping("/instruments")
    public ResponseEntity<InstrumentResponse> createInstrument(
            @Valid @RequestBody InstrumentRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(applicantService.createInstrument(request, userDetails.getUsername()));
    }

    @GetMapping("/instruments")
    public ResponseEntity<List<InstrumentResponse>> getMyInstruments(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(applicantService.getMyInstruments(userDetails.getUsername()));
    }

    @PutMapping("/instruments/{id}")
    public ResponseEntity<InstrumentResponse> updateInstrument(
            @PathVariable Long id,
            @Valid @RequestBody InstrumentRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(applicantService.updateInstrument(id, request, userDetails.getUsername()));
    }

    // ── Verification Requests ─────────────────────────────────────

    @PostMapping("/requests")
    public ResponseEntity<VerificationRequestResponse> createRequest(
            @Valid @RequestBody VerificationRequestDto request,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(applicantService.createRequest(request, userDetails.getUsername()));
    }

    @GetMapping("/requests")
    public ResponseEntity<List<VerificationRequestResponse>> getMyRequests(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(applicantService.getMyRequests(userDetails.getUsername()));
    }

    // ── Certificates ──────────────────────────────────────────────

    @GetMapping("/certificates")
    public ResponseEntity<List<CertificateResponse>> getMyCertificates(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(applicantService.getMyCertificates(userDetails.getUsername()));
    }

    @GetMapping("/certificates/{certNo}/download")
    public ResponseEntity<byte[]> downloadCertificate(
            @PathVariable String certNo,
            @AuthenticationPrincipal UserDetails userDetails) {
        byte[] pdfBytes = applicantService.downloadCertificatePdf(certNo, userDetails.getUsername());
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + certNo + ".pdf\"")
                .body(pdfBytes);
    }
}
