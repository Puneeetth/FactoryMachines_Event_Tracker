package com.factory.eventtracker.exception;

public class EventNotFoundException extends RuntimeException {

    public EventNotFoundException(String eventId) {

        super(String.format("Event not found: %s", eventId));
    }
}
