package com.tenpearls.contactmanagement.user.dto;

import java.time.LocalDateTime;

public record UserProfileResponse(Long id, String email, String phone, LocalDateTime createdAt) {
}
