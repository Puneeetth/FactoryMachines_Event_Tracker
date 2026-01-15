package com.factory.eventtracker.exception;

import java.time.Instant;

public class FutureEventTimeException extends RuntimeException {

    public FutureEventTimeException(String eventId, Instant eventTime) {
        super(String.format("Event %s has future eventTime: %s", eventId, eventTime));
    }
}
