package com.factory.eventtracker.service;

import com.factory.eventtracker.dto.request.EventRequest;
import com.factory.eventtracker.dto.response.RejectionDetail;
import org.springframework.stereotype.Service;
import java.time.Duration;
import java.time.Instant;
import java.util.Optional;

@Service
public class ValidationService {

    private static final long MAX_DURATION_MS = Duration.ofHours(6).toMillis();
    private static final Duration MAX_FUTURE_TIME = Duration.ofMinutes(15);

    public Optional<RejectionDetail> validate(EventRequest request){
           if(request.getEventId() == null || request.getEventId().isBlank()){
               return reject(request.getEventId(), "MISSING_REQUIRED_FIELDS");
           }
           if(request.getMachineId() == null || request.getMachineId().isBlank()){
               return reject(request.getEventId(),"MISSING_REQUIRED_FIELDS");
           }
           if(request.getEventTime() == null){
               return reject(request.getEventId(),"MISSING_REQUIRED_FIELDS");
           }
           if(request.getDurationMs() == null){
               return reject(request.getEventId(),"MISSING_REQUIRED_FIELDS");
           }
           if(request.getDefectCount() == null){
               return reject(request.getEventId(),"MISSING_REQUIRED_FIELDS");
           }
           if(request.getDurationMs() < 0 || request.getDurationMs() > MAX_DURATION_MS){
               return reject(request.getEventId(),"INVALID_DURATION");
           }
           Instant maxAllowedTime = Instant.now().plus(MAX_FUTURE_TIME);
           if(request.getEventTime().isAfter(maxAllowedTime)){
               return reject(request.getEventId(),"FUTURE_EVENT_TIME");
           }
       return Optional.empty();
    }

    private Optional<RejectionDetail> reject(String eventId,String reason){
        return Optional.of(RejectionDetail.builder()
                .eventId(eventId)
                .reason(reason)
                .build());
    }
}
