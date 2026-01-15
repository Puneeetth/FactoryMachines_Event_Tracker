package com.factory.eventtracker.transformer;

import com.factory.eventtracker.dto.request.EventRequest;
import com.factory.eventtracker.entity.MachineEvent;
import org.springframework.stereotype.Component;

import java.time.Instant;

@Component
public class EventTransformer {

    public MachineEvent toEntity(EventRequest request) {
        return MachineEvent.builder()
                .eventId(request.getEventId())
                .eventTime(request.getEventTime())
                .receivedTime(Instant.now()) // Always set by server
                .machineId(request.getMachineId())
                .factoryId(request.getFactoryId())
                .lineId(request.getLineId())
                .durationMs(request.getDurationMs())
                .defectCount(request.getDefectCount())
                .build();
    }

    public void updateEntity(MachineEvent existing, EventRequest request) {
        existing.setEventTime(request.getEventTime());
        existing.setReceivedTime(Instant.now());
        existing.setMachineId(request.getMachineId());
        existing.setFactoryId(request.getFactoryId());
        existing.setLineId(request.getLineId());
        existing.setDurationMs(request.getDurationMs());
        existing.setDefectCount(request.getDefectCount());
    }

    public boolean isSamePayload(MachineEvent existing, EventRequest request) {
        return existing.getEventTime().equals(request.getEventTime())
                && existing.getMachineId().equals(request.getMachineId())
                && equals(existing.getFactoryId(), request.getFactoryId())
                && equals(existing.getLineId(), request.getLineId())
                && existing.getDurationMs().equals(request.getDurationMs())
                && existing.getDefectCount().equals(request.getDefectCount());
    }

    private boolean equals(Object a, Object b) {
        if (a == null && b == null)
            return true;
        if (a == null || b == null)
            return false;
        return a.equals(b);
    }
}
