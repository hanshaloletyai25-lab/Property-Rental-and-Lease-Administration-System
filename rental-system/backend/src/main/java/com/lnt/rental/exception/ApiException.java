package com.lnt.rental.exception;

import org.springframework.http.HttpStatus;

/** Business-rule / lookup failure carrying the HTTP status to return. */
public class ApiException extends RuntimeException {
    private final HttpStatus status;

    public ApiException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() { return status; }

    public static ApiException notFound(String what, Long id) {
        return new ApiException(HttpStatus.NOT_FOUND, what + " with id " + id + " not found");
    }
    public static ApiException conflict(String message) { return new ApiException(HttpStatus.CONFLICT, message); }
    public static ApiException badRequest(String message) { return new ApiException(HttpStatus.BAD_REQUEST, message); }
}
