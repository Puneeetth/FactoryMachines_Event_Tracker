package com.factory.eventtracker.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(InvalidDurationException.class)
    public ResponseEntity<Map<String, Object>> handleInvalidDuration(InvalidDurationException ex) {
        return buildResponse(HttpStatus.BAD_REQUEST, "INVALID_DURATION", ex.getMessage());
    }

    @ExceptionHandler(FutureEventTimeException.class)
    public ResponseEntity<Map<String, Object>> handleFutureEventTime(FutureEventTimeException ex) {
        return buildResponse(HttpStatus.BAD_REQUEST, "FUTURE_EVENT_TIME", ex.getMessage());
    }

    @ExceptionHandler(MissingRequiredFieldException.class)
    public ResponseEntity<Map<String, Object>> handleMissingField(MissingRequiredFieldException ex) {
        return buildResponse(HttpStatus.BAD_REQUEST, "MISSING_REQUIRED_FIELD", ex.getMessage());
    }

    @ExceptionHandler(EventNotFoundException.class)
    public ResponseEntity<Map<String, Object>> handleEventNotFound(EventNotFoundException ex) {
        return buildResponse(HttpStatus.NOT_FOUND, "EVENT_NOT_FOUND", ex.getMessage());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidationErrors(MethodArgumentNotValidException ex) {
        String message = ex.getBindingResult().getFieldErrors().stream()
                .map(error -> error.getField() + ": " + error.getDefaultMessage())
                .reduce((a, b) -> a + ", " + b)
                .orElse("Validation failed");
        return buildResponse(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", message);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleGenericException(Exception ex) {
        return buildResponse(HttpStatus.INTERNAL_SERVER_ERROR, "INTERNAL_ERROR", ex.getMessage());
    }

    public ResponseEntity<Map<String,Object>> buildResponse(HttpStatus status,String error,String message){
        Map<String,Object> body = new HashMap<>();
        body.put("timestamp",Instant.now());
        body.put("status",status.value());
        body.put("error",error);
        body.put("message",message);
        return ResponseEntity.status(status).body(body);
    }
}
