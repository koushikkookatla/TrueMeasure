package com.portal.instrument.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class InstrumentRequest {
    @NotBlank(message = "Serial number is required")
    private String serialNumber;

    @NotBlank(message = "Instrument name is required")
    private String instrumentName;

    private String category;
    private String manufacturer;
    private String model;
    private String measurementRange;
    private String location;
}
