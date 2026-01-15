package com.factory.eventtracker.controller;

import com.factory.eventtracker.dto.request.EventRequest;
import com.factory.eventtracker.dto.response.BatchIngestResponse;
import com.factory.eventtracker.service.EventService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/events")
@RequiredArgsConstructor
public class EventController {

    private final EventService eventService;

    @PostMapping("/batch")
    public ResponseEntity<BatchIngestResponse> ingestBatch(@Valid @RequestBody List<EventRequest> requests) {
        BatchIngestResponse response = eventService.processBatch(requests);
        return ResponseEntity.ok(response);
    }
}
