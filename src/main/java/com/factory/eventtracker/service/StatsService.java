package com.factory.eventtracker.service;

import com.factory.eventtracker.dto.response.StatsResponse;
import com.factory.eventtracker.dto.response.TopDefectLineResponse;
import com.factory.eventtracker.repository.EventRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StatsService {

    private final EventRepository eventRepository;

    public StatsResponse getStats(String machineId,
                                  Instant receivedStart,
                                  Instant receivedEnd) {

        long eventsCount =
                eventRepository.countByMachineIdAndTimeRange(
                        machineId, receivedStart, receivedEnd);

        long defectsCount =
                eventRepository.sumDefectsByMachineIdAndTimeRange(
                        machineId, receivedStart, receivedEnd);

        double windowHours =
                Duration.between(receivedStart, receivedEnd)
                        .toSeconds() / 3600.0;

        double avgDefectRate =
                windowHours > 0 ? defectsCount / windowHours : 0;

        avgDefectRate = roundToTwoDecimals(avgDefectRate);

        String status = avgDefectRate < 2.0 ? "Healthy" : "Warning";

        return StatsResponse.builder()
                .machineId(machineId)
                .start(receivedStart)
                .end(receivedEnd)
                .eventsCount(eventsCount)
                .defectsCount(defectsCount)
                .avgDefectRate(avgDefectRate)
                .status(status)
                .build();
    }

    public List<TopDefectLineResponse> getTopDefectLines(String factoryId,
                                                         Instant receivedFrom,
                                                         Instant receivedTo,
                                                         int limit) {

        List<Object[]> results =
                eventRepository.findTopDefectLines(
                        factoryId, receivedFrom, receivedTo);

        return results.stream()
                .limit(limit)
                .map(row -> {
                    String lineId = (String) row[0];
                    long totalDefects = ((Number) row[1]).longValue();
                    long eventCount = ((Number) row[2]).longValue();

                    double defectsPercent =
                            eventCount > 0
                                    ? roundToTwoDecimals(
                                    (totalDefects * 100.0) / eventCount)
                                    : 0;

                    return TopDefectLineResponse.builder()
                            .lineId(lineId)
                            .totalDefects(totalDefects)
                            .eventCount(eventCount)
                            .defectsPercent(defectsPercent)
                            .build();
                })
                .collect(Collectors.toList());
    }

    private double roundToTwoDecimals(double value) {
        return BigDecimal.valueOf(value)
                .setScale(2, RoundingMode.HALF_UP)
                .doubleValue();
    }
}
