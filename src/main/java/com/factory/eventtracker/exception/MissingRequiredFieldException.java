package com.factory.eventtracker.exception;

public class MissingRequiredFieldException extends RuntimeException {

    public MissingRequiredFieldException(String fieldName) {
        super(String.format("Missing required field: %s", fieldName));
    }
}
