package com.portal.instrument.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AssignInspectorRequest {
    @NotNull(message = "Inspector ID is required")
    private Long inspectorId;
}
