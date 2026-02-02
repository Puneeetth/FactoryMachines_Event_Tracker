package com.factory.eventtracker;

import com.factory.eventtracker.dto.request.EventRequest;
import com.factory.eventtracker.dto.response.BatchIngestResponse;
import com.factory.eventtracker.repository.EventRepository;
import com.factory.eventtracker.service.EventService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
class ConcurrencyTest {

    @Autowired
    private EventService eventService;

    @Autowired
    private EventRepository eventRepository;

    @BeforeEach
    void setUp() {
        eventRepository.deleteAll();
    }

    // TEST 8: Thread-safety test - concurrent ingestion
    @Test
    @DisplayName("Test 8: Concurrent ingestion should not corrupt counts or create duplicates")
    void concurrentIngestion_shouldNotCorruptData() throws InterruptedException {
        int numThreads = 10;
        int eventsPerThread = 50;
        int totalExpectedEvents = numThreads * eventsPerThread;

        ExecutorService executor = Executors.newFixedThreadPool(numThreads);
        CountDownLatch latch = new CountDownLatch(numThreads);
        //for concurrency
        AtomicInteger totalAccepted = new AtomicInteger(0);

        for (int t = 0; t < numThreads; t++) {
            final int threadId = t;
            executor.submit(() -> {
                try {
                    List<EventRequest> batch = new ArrayList<>();
                    for (int i = 0; i < eventsPerThread; i++) {
                        batch.add(EventRequest.builder()
                                .eventId("E-T" + threadId + "-" + i)
                                .eventTime(Instant.parse("2026-01-13T10:00:00Z"))
                                .machineId("M-00" + (threadId % 3))
                                .factoryId("F01")
                                .lineId("L" + (i % 5))
                                .durationMs(1000L + i)
                                .defectCount(i % 10)
                                .build());
                    }
                    BatchIngestResponse response = eventService.processBatch(batch);
                    totalAccepted.addAndGet(response.getAccepted());
                } finally {
                    latch.countDown();
                }
            });
        }

        latch.await(60, TimeUnit.SECONDS);
        executor.shutdown();

        long actualCount = eventRepository.count();
        assertThat(actualCount).isEqualTo(totalExpectedEvents);
        assertThat(totalAccepted.get()).isEqualTo(totalExpectedEvents);
    }

    @Test
    @DisplayName("Test 8b: Concurrent updates to same eventId should result in single record")
    void concurrentUpdates_sameEventId_shouldNotDuplicate() throws InterruptedException {
        int numThreads = 5;
        String sameEventId = "E-CONCURRENT-SAME";

        ExecutorService executor = Executors.newFixedThreadPool(numThreads);
        CountDownLatch latch = new CountDownLatch(numThreads);

        for (int t = 0; t < numThreads; t++) {
            final int threadId = t;
            executor.submit(() -> {
                try {
                    EventRequest request = EventRequest.builder()
                            .eventId(sameEventId)
                            .eventTime(Instant.parse("2026-01-13T10:00:00Z"))
                            .machineId("M-001")
                            .factoryId("F01")
                            .lineId("L1")
                            .durationMs(1000L + threadId)
                            .defectCount(threadId)
                            .build();
                    eventService.processBatch(List.of(request));
                } finally {
                    latch.countDown();
                }
            });
        }

        latch.await(30, TimeUnit.SECONDS);
        executor.shutdown();

        long count = eventRepository.count();
        assertThat(count).isEqualTo(1);
    }
}
