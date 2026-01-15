package com.factory.eventtracker.service;

import com.factory.eventtracker.dto.request.EventRequest;
import com.factory.eventtracker.dto.response.BatchIngestResponse;
import com.factory.eventtracker.dto.response.RejectionDetail;
import com.factory.eventtracker.entity.MachineEvent;
import com.factory.eventtracker.repository.EventRepository;
import com.factory.eventtracker.transformer.EventTransformer;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EventService {
    private final EventRepository eventRepository;
    private final ValidationService validationService;
    private final EventTransformer eventTransformer;

    @Transactional
    public BatchIngestResponse processBatch(List<EventRequest> requests) {
        int accepted = 0;
        int deduped = 0;
        int updated = 0;

        List<RejectionDetail> rejections = new ArrayList<>();

        // Get all eventIds from request for batch lookup
        List<String> eventIds = requests.stream()
                .map(EventRequest::getEventId)
                .filter(id -> id != null && !id.isBlank())
                .collect(Collectors.toList());

        // Batch fetch existing events
        Map<String, MachineEvent> existingEvents = eventRepository.findByEventIdIn(eventIds)
                .stream()
                .collect(Collectors.toMap(MachineEvent::getEventId, e -> e));

        List<MachineEvent> toSave = new ArrayList<>();

        for (EventRequest request : requests) {
            Optional<RejectionDetail> rejection = validationService.validate(request);
            if (rejection.isPresent()) {
                rejections.add(rejection.get());
                continue;
            }
            MachineEvent existing = existingEvents.get(request.getEventId());
            if (existing == null) {
                toSave.add(eventTransformer.toEntity(request));
                accepted++;
            } else if (eventTransformer.isSamePayload(existing, request)) {
                deduped++;

            } else {
                if (request.getReceivedTime() == null ||
                        request.getReceivedTime().isAfter(existing.getReceivedTime())) {
                    eventTransformer.updateEntity(existing, request);
                    toSave.add(existing);
                    updated++;
                } else {
                    deduped++;
                }
            }
        }
        if (!toSave.isEmpty()) {
            eventRepository.saveAll(toSave);
        }
        return BatchIngestResponse.builder()
                .accepted(accepted)
                .deduped(deduped)
                .updated(updated)
                .rejected(rejections.size())
                .rejections(rejections)
                .build();
    }
}