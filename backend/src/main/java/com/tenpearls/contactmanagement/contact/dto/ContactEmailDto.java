package com.tenpearls.contactmanagement.contact.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ContactEmailDto(
        @NotBlank(message = "Email label is required")
        @Size(max = 30, message = "Label must be at most 30 characters")
        String label,

        @NotBlank(message = "Email is required")
        @Email(message = "Email must be valid")
        @Size(max = 255, message = "Email must be at most 255 characters")
        String email) {
}
