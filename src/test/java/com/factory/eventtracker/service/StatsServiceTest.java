package com.factory.eventtracker.service;

import com.factory.eventtracker.dto.response.StatsResponse;
import com.factory.eventtracker.entity.MachineEvent;
import com.factory.eventtracker.repository.EventRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.time.Instant;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
class StatsServiceTest {

    @Autowired
    private StatsService statsService;

    @Autowired
    private EventRepository eventRepository;

    @BeforeEach
    void setUp()
    {
        eventRepository.deleteAll();
    }

    // TEST 7: Start/end boundary correctness (inclusive/exclusive)
    @Test
    @DisplayName("Test 7: Start should be inclusive, end should be exclusive")
    void startEndBoundary_shouldBeInclusiveExclusive() {
        Instant time1 = Instant.parse("2026-01-15T10:00:00Z");
        Instant time2 = Instant.parse("2026-01-15T12:00:00Z");
        Instant time3 = Instant.parse("2026-01-15T14:00:00Z");

        saveEvent("E-B1", time1, 1);
        saveEvent("E-B2", time2, 1);
        saveEvent("E-B3", time3, 1);

        StatsResponse stats = statsService.getStats("M-001", time1, time3);

        assertThat(stats.getEventsCount()).isEqualTo(2);
        assertThat(stats.getDefectsCount()).isEqualTo(2);
    }

    @Test
    @DisplayName("Test 7b: Event at exact start time should be included")
    void eventAtExactStartTime_shouldBeIncluded() {
        Instant exactStart = Instant.parse("2026-01-15T10:00:00Z");
        saveEvent("E-START", exactStart, 3);

        StatsResponse stats = statsService.getStats("M-001", exactStart, exactStart.plusSeconds(3600));

        assertThat(stats.getEventsCount()).isEqualTo(1);
        assertThat(stats.getDefectsCount()).isEqualTo(3);
    }

    @Test
    @DisplayName("Test 7c: Event at exact end time should be excluded")
    void eventAtExactEndTime_shouldBeExcluded() {
        Instant start = Instant.parse("2026-01-15T10:00:00Z");
        Instant end = Instant.parse("2026-01-15T12:00:00Z");

        saveEvent("E-END", end, 5);

        StatsResponse stats = statsService.getStats("M-001", start, end);

        assertThat(stats.getEventsCount()).isEqualTo(0);
    }

    @Test
    @DisplayName("Healthy status when avgDefectRate < 2.0")
    void healthyStatus_whenDefectRateLow() {
        Instant start = Instant.parse("2026-01-15T00:00:00Z");
        Instant end = Instant.parse("2026-01-15T06:00:00Z");

        saveEvent("E-HEALTHY", Instant.parse("2026-01-15T03:00:00Z"), 5);

        StatsResponse stats = statsService.getStats("M-001", start, end);

        assertThat(stats.getAvgDefectRate()).isLessThan(2.0);
        assertThat(stats.getStatus()).isEqualTo("Healthy");
    }

    @Test
    @DisplayName("Warning status when avgDefectRate >= 2.0")
    void warningStatus_whenDefectRateHigh() {
        Instant start = Instant.parse("2026-01-15T00:00:00Z");
        Instant end = Instant.parse("2026-01-15T06:00:00Z");

        saveEvent("E-WARNING", Instant.parse("2026-01-15T03:00:00Z"), 15);

        StatsResponse stats = statsService.getStats("M-001", start, end);

        assertThat(stats.getAvgDefectRate()).isGreaterThanOrEqualTo(2.0);
        assertThat(stats.getStatus()).isEqualTo("Warning");
    }

    private void saveEvent(String eventId, Instant eventTime, int defectCount) {
        MachineEvent event = MachineEvent.builder()
                .eventId(eventId)
                .eventTime(eventTime)
                .receivedTime(Instant.now())
                .machineId("M-001")
                .factoryId("F01")
                .lineId("L1")
                .durationMs(1000L)
                .defectCount(defectCount)
                .build();
        eventRepository.save(event);
    }
}
