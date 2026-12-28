package com.tenpearls.contactmanagement.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Register with an email, a phone number, or both. The "at least one" rule is checked in AuthService.
 */
public record RegisterRequest(
        @Email(message = "Email must be valid")
        @Size(max = 255, message = "Email must be at most 255 characters")
        String email,

       @Pattern(regexp = "^(\\+?[0-9]{7,15})?$", message = "Phone must be 7 to 15 digits, with an optional leading +")
        String phone,

        @NotBlank(message = "Password is required")
        @Size(min = 8, max = 72, message = "Password must be 8 to 72 characters")
        String password) {
}
