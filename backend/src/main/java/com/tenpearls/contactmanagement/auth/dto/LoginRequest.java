package com.tenpearls.contactmanagement.auth.dto;

import jakarta.validation.constraints.NotBlank;

/**
 * The identifier is the email or the phone number used at registration.
 */
public record LoginRequest(
        @NotBlank(message = "Email or phone is required")
        String identifier,

        @NotBlank(message = "Password is required")
        String password) {
}
