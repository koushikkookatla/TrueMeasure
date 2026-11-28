package com.portal.instrument.dto.request;

import com.portal.instrument.enums.RequestType;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class VerificationRequestDto {
    @NotNull(message = "Instrument ID is required")
    private Long instrumentId;

    @NotNull(message = "Request type is required")
    private RequestType requestType;

    private String applicantNotes;
}
