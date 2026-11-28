package com.portal.instrument.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class RevokeRequest {
    @NotBlank(message = "Revocation reason is required")
    private String reason;
}
