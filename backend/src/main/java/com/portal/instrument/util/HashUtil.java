package com.portal.instrument.util;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDate;

@Component
public class HashUtil {

    @Value("${app.cert.hash-secret}")
    private String hashSecret;

    public String generateHash(String certNo, String serialNo, LocalDate issueDate, LocalDate expiryDate) {
        String payload = certNo + "|" + serialNo + "|" + issueDate + "|" + expiryDate + "|" + hashSecret;
        return sha256Hex(payload);
    }

    public boolean verifyHash(String certNo, String serialNo, LocalDate issueDate,
                              LocalDate expiryDate, String expectedHash) {
        if (expectedHash == null || expectedHash.isBlank()) {
            return false;
        }
        String computed = generateHash(certNo, serialNo, issueDate, expiryDate);
        return MessageDigest.isEqual(
                computed.getBytes(StandardCharsets.UTF_8),
                expectedHash.getBytes(StandardCharsets.UTF_8)
        );
    }

    public String computeCertificateHash(String certNo, String serialNo, LocalDate issueDate, LocalDate expiryDate) {
        return generateHash(certNo, serialNo, issueDate, expiryDate);
    }

    public boolean verifyCertificateHash(String certNo, String serialNo, LocalDate issueDate,
                                         LocalDate expiryDate, String expectedHash) {
        return verifyHash(certNo, serialNo, issueDate, expiryDate, expectedHash);
    }

    private String sha256Hex(String input) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hashBytes = digest.digest(input.getBytes(StandardCharsets.UTF_8));
            StringBuilder hexString = new StringBuilder(2 * hashBytes.length);
            for (byte b : hashBytes) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) {
                    hexString.append('0');
                }
                hexString.append(hex);
            }
            return hexString.toString();
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 algorithm not available", e);
        }
    }
}
