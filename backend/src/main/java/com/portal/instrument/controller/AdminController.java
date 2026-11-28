package com.portal.instrument.controller;

import com.portal.instrument.dto.request.AssignInspectorRequest;
import com.portal.instrument.dto.request.InspectorRequest;
import com.portal.instrument.dto.request.ReviewInspectionRequest;
import com.portal.instrument.dto.request.RevokeRequest;
import com.portal.instrument.dto.response.*;
import com.portal.instrument.service.AdminService;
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
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    // ── Inspectors ────────────────────────────────────────────────

    @PostMapping("/inspectors")
    public ResponseEntity<InspectorResponse> createInspector(
            @Valid @RequestBody InspectorRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(adminService.createInspector(request, userDetails.getUsername()));
    }

    @GetMapping("/inspectors")
    public ResponseEntity<List<InspectorResponse>> getAllInspectors() {
        return ResponseEntity.ok(adminService.getAllInspectors());
    }

    @PatchMapping("/inspectors/{id}/status")
    public ResponseEntity<InspectorResponse> toggleStatus(
            @PathVariable Long id,
            @RequestBody Map<String, Boolean> body) {
        Boolean active = body.get("active");
        if (active == null) {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.ok(adminService.toggleInspectorStatus(id, active));
    }

    // ── Requests ──────────────────────────────────────────────────

    @GetMapping("/requests")
    public ResponseEntity<List<VerificationRequestResponse>> getAllRequests(
            @RequestParam(required = false) String status) {
        return ResponseEntity.ok(adminService.getAllRequests(status));
    }

    @PutMapping("/requests/{id}/assign")
    public ResponseEntity<VerificationRequestResponse> assignInspector(
            @PathVariable Long id,
            @Valid @RequestBody AssignInspectorRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(adminService.assignInspector(id, request, userDetails.getUsername()));
    }

    @PostMapping("/requests/{id}/review")
    public ResponseEntity<VerificationRequestResponse> reviewRequest(
            @PathVariable Long id,
            @Valid @RequestBody ReviewInspectionRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(adminService.reviewRequest(id, request, userDetails.getUsername()));
    }

    // ── Certificates ──────────────────────────────────────────────

    @GetMapping("/certificates")
    public ResponseEntity<List<CertificateResponse>> getAllCertificates(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(adminService.getAllCertificates(status, search));
    }

    @GetMapping("/certificates/{certNo}/download")
    public ResponseEntity<byte[]> downloadCertificate(@PathVariable String certNo) {
        byte[] pdfBytes = adminService.downloadCertificatePdf(certNo);
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + certNo + ".pdf\"")
                .body(pdfBytes);
    }

    @PatchMapping("/certificates/{certNo}/revoke")
    public ResponseEntity<CertificateResponse> revokeCertificate(
            @PathVariable String certNo,
            @Valid @RequestBody RevokeRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(adminService.revokeCertificate(certNo, request, userDetails.getUsername()));
    }

    // ── Dashboard ─────────────────────────────────────────────────

    @GetMapping("/dashboard/stats")
    public ResponseEntity<DashboardStats> getDashboardStats() {
        return ResponseEntity.ok(adminService.getDashboardStats());
    }

    // ── Audit Logs ────────────────────────────────────────────────

    @GetMapping("/audit-logs")
    public ResponseEntity<List<AuditLogResponse>> getAuditLogs() {
        return ResponseEntity.ok(adminService.getAuditLogs());
    }
}
