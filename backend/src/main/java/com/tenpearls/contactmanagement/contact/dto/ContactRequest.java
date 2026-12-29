package com.tenpearls.contactmanagement.contact.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

/**
 * Used for both creating and updating a contact. On update the emails and phones are replaced.
 */
public record ContactRequest(
        @NotBlank(message = "First name is required")
        @Size(max = 100, message = "First name must be at most 100 characters")
        String firstName,

        @NotBlank(message = "Last name is required")
        @Size(max = 100, message = "Last name must be at most 100 characters")
        String lastName,

        @Size(max = 100, message = "Title must be at most 100 characters")
        String title,

        @Size(max = 10, message = "At most 10 email addresses are allowed")
        List<@Valid @NotNull ContactEmailDto> emails,

        @Size(max = 10, message = "At most 10 phone numbers are allowed")
        List<@Valid @NotNull ContactPhoneDto> phones) {
}
