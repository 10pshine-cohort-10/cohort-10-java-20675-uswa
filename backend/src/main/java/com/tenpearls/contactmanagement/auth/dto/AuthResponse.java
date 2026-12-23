package com.tenpearls.contactmanagement.auth.dto;

public record AuthResponse(String token, String tokenType, long expiresInSeconds) {
}
