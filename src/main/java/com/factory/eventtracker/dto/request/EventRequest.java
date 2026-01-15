package com.factory.eventtracker.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EventRequest {

    @NotBlank(message = "eventId is required")
    private String eventId;

    @NotNull(message = "eventTime is required")
    private Instant eventTime;

    private Instant receivedTime; // Will be set by server, ignored if sent

    @NotBlank(message = "machineId is required")
    private String machineId;

    private String factoryId;

    private String lineId;

    @NotNull(message = "durationMs is required")
    @Min(value = 0, message = "durationMs cannot be negative")
    private Long durationMs;

    @NotNull(message = "defectCount is required")
    private Integer defectCount;
}
