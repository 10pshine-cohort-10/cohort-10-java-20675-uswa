package com.tenpearls.contactmanagement.contact.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ContactPhoneDto(
        @NotBlank(message = "Phone label is required")
        @Size(max = 30, message = "Label must be at most 30 characters")
        String label,

        @NotBlank(message = "Phone is required")
        @Pattern(regexp = "^\\+?[0-9]{7,15}$", message = "Phone must be 7 to 15 digits, with an optional leading +")
        String phone) {
}
