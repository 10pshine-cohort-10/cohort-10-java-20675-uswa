package com.tenpearls.contactmanagement.contact.dto;

import java.time.LocalDateTime;
import java.util.List;

public record ContactResponse(
        Long id,
        String firstName,
        String lastName,
        String title,
        List<ContactEmailDto> emails,
        List<ContactPhoneDto> phones,
        LocalDateTime createdAt,
        LocalDateTime updatedAt) {
}
