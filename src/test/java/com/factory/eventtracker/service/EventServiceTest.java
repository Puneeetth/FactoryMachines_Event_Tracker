package com.factory.eventtracker.service;

import com.factory.eventtracker.dto.request.EventRequest;
import com.factory.eventtracker.dto.response.BatchIngestResponse;
import com.factory.eventtracker.entity.MachineEvent;
import com.factory.eventtracker.repository.EventRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
class EventServiceTest {

    @Autowired
    private EventService eventService;

    @Autowired
    private EventRepository eventRepository;

    @BeforeEach
    void setUp() {
        eventRepository.deleteAll();
    }

    // TEST 1: Identical duplicate eventId → deduped
    @Test
    @DisplayName("Test 1: Identical duplicate eventId should be deduped")
    void identicalDuplicate_shouldBeDeduplicated() {
        EventRequest request = createRequest("E-001", "M-001", 5000L, 2);

        BatchIngestResponse response1 = eventService.processBatch(List.of(request));
        assertThat(response1.getAccepted()).isEqualTo(1);

        BatchIngestResponse response2 = eventService.processBatch(List.of(request));
        assertThat(response2.getDeduped()).isEqualTo(1);
        assertThat(response2.getAccepted()).isEqualTo(0);
        assertThat(eventRepository.count()).isEqualTo(1);
    }

    // TEST 2: Different payload + newer receivedTime → update happens
    @Test
    @DisplayName("Test 2: Different payload with newer receivedTime should update")
    void differentPayload_newerTime_shouldUpdate() {
        EventRequest original = createRequest("E-002", "M-001", 5000L, 2);
        eventService.processBatch(List.of(original));

        EventRequest updated = EventRequest.builder()
                .eventId("E-002")
                .eventTime(Instant.parse("2026-01-13T10:00:00Z"))
                .receivedTime(Instant.now().plusSeconds(10))
                .machineId("M-001")
                .factoryId("F01")
                .lineId("L1")
                .durationMs(5000L)
                .defectCount(99)
                .build();

        BatchIngestResponse response = eventService.processBatch(List.of(updated));
        assertThat(response.getUpdated()).isEqualTo(1);

        Optional<MachineEvent> event = eventRepository.findByEventId("E-002");
        assertThat(event.get().getDefectCount()).isEqualTo(99);
    }

    // TEST 3: Different payload + older receivedTime → ignored
    @Test
    @DisplayName("Test 3: Different payload with older receivedTime should be ignored")
    void differentPayload_olderTime_shouldBeIgnored() {
        EventRequest original = createRequest("E-003", "M-001", 5000L, 2);
        eventService.processBatch(List.of(original));

        MachineEvent saved = eventRepository.findByEventId("E-003").get();

        EventRequest olderUpdate = EventRequest.builder()
                .eventId("E-003")
                .eventTime(Instant.parse("2026-01-13T10:00:00Z"))
                .receivedTime(saved.getReceivedTime().minusSeconds(100))
                .machineId("M-001")
                .factoryId("F01")
                .lineId("L1")
                .durationMs(5000L)
                .defectCount(99)
                .build();

        BatchIngestResponse response = eventService.processBatch(List.of(olderUpdate));
        assertThat(response.getDeduped()).isEqualTo(1);

        MachineEvent event = eventRepository.findByEventId("E-003").get();
        assertThat(event.getDefectCount()).isEqualTo(2);
    }

    // TEST 4: Invalid duration rejected
    @Test
    @DisplayName("Test 4: Invalid duration (negative) should be rejected")
    void negativeDuration_shouldBeRejected() {
        EventRequest invalid = createRequest("E-004", "M-001", -100L, 2);

        BatchIngestResponse response = eventService.processBatch(List.of(invalid));
        assertThat(response.getRejected()).isEqualTo(1);
        assertThat(response.getRejections().get(0).getReason()).isEqualTo("INVALID_DURATION");
    }

    @Test
    @DisplayName("Test 4b: Duration over 6 hours should be rejected")
    void durationOver6Hours_shouldBeRejected() {
        EventRequest invalid = createRequest("E-004b", "M-001", 25_000_000L, 2);

        BatchIngestResponse response = eventService.processBatch(List.of(invalid));
        assertThat(response.getRejected()).isEqualTo(1);
        assertThat(response.getRejections().get(0).getReason()).isEqualTo("INVALID_DURATION");
    }

    // TEST 5: Future eventTime rejected
    @Test
    @DisplayName("Test 5: Event with future eventTime (> 15 min) should be rejected")
    void futureEventTime_shouldBeRejected() {
        EventRequest future = EventRequest.builder()
                .eventId("E-005")
                .eventTime(Instant.now().plusSeconds(20 * 60))
                .machineId("M-001")
                .factoryId("F01")
                .lineId("L1")
                .durationMs(5000L)
                .defectCount(2)
                .build();

        BatchIngestResponse response = eventService.processBatch(List.of(future));
        assertThat(response.getRejected()).isEqualTo(1);
        assertThat(response.getRejections().get(0).getReason()).isEqualTo("FUTURE_EVENT_TIME");
    }

    // TEST 6: DefectCount = -1 ignored in defect totals
    @Test
    @DisplayName("Test 6: DefectCount = -1 should be stored but ignored in defect totals")
    void defectCountMinusOne_shouldBeStoredButIgnoredInTotals() {
        EventRequest unknown = createRequest("E-006a", "M-001", 5000L, -1);
        EventRequest known = createRequest("E-006b", "M-001", 5000L, 5);

        eventService.processBatch(List.of(unknown, known));

        assertThat(eventRepository.count()).isEqualTo(2);

        // Use time range that covers the actual eventTime (2026-01-13T10:00:00Z)
        Instant start = Instant.parse("2026-01-13T09:00:00Z");
        Instant end = Instant.parse("2026-01-13T11:00:00Z");
        long defectSum = eventRepository.sumDefectsByMachineIdAndTimeRange("M-001", start, end);
        assertThat(defectSum).isEqualTo(5);
    }

    private EventRequest createRequest(String eventId, String machineId, Long durationMs, Integer defectCount) {
        return EventRequest.builder()
                .eventId(eventId)
                .eventTime(Instant.parse("2026-01-13T10:00:00Z"))
                .machineId(machineId)
                .factoryId("F01")
                .lineId("L1")
                .durationMs(durationMs)
                .defectCount(defectCount)
                .build();
    }
}
