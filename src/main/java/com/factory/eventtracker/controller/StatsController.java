package com.factory.eventtracker.controller;

import com.factory.eventtracker.dto.response.StatsResponse;
import com.factory.eventtracker.dto.response.TopDefectLineResponse;
import com.factory.eventtracker.service.StatsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/stats")
@RequiredArgsConstructor
public class StatsController {

    private final StatsService statsService;

    @GetMapping
    public ResponseEntity<StatsResponse> getStats(
            @RequestParam String machineId,
            @RequestParam Instant start,
            @RequestParam Instant end) {
        StatsResponse response = statsService.getStats(machineId, start, end);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/top-defect-lines")
    public ResponseEntity<List<TopDefectLineResponse>> getTopDefectLines(
            @RequestParam String factoryId,
            @RequestParam Instant from,
            @RequestParam Instant to,
            @RequestParam(defaultValue = "10") int limit) {
        List<TopDefectLineResponse> response = statsService.getTopDefectLines(factoryId, from, to, limit);
        return ResponseEntity.ok(response);
    }
}
