package com.portal.instrument.controller;

import com.portal.instrument.dto.response.VerificationResponse;
import com.portal.instrument.service.VerificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/public/verify")
@RequiredArgsConstructor
public class VerificationController {

    private final VerificationService verificationService;

    @GetMapping("/certificate/{certNo}")
    public ResponseEntity<VerificationResponse> verifyByCertificateNumber(@PathVariable String certNo) {
        return ResponseEntity.ok(verificationService.verifyByCertificateNumber(certNo));
    }

    @GetMapping("/serial/{serialNumber}")
    public ResponseEntity<VerificationResponse> verifyBySerialNumber(@PathVariable String serialNumber) {
        return ResponseEntity.ok(verificationService.verifyBySerialNumber(serialNumber));
    }
}
