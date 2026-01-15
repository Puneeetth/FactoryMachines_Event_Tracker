package com.factory.eventtracker.exception;

public class InvalidDurationException extends RuntimeException {

    public InvalidDurationException(String eventId, Long durationMs) {
        super(String.format("Event %s has invalid duration: %d ms", eventId, durationMs));
    }
}
