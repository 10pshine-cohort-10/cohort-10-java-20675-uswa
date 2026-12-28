package com.tenpearls.contactmanagement.user.controller;

import com.tenpearls.contactmanagement.common.response.ApiResponse;
import com.tenpearls.contactmanagement.security.CurrentUser;
import com.tenpearls.contactmanagement.user.dto.ChangePasswordRequest;
import com.tenpearls.contactmanagement.user.dto.UserProfileResponse;
import com.tenpearls.contactmanagement.user.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserProfileResponse>> getProfile(Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.success(userService.getProfile(CurrentUser.id(authentication))));
    }

    @PutMapping("/me/password")
    public ResponseEntity<ApiResponse<Void>> changePassword(Authentication authentication,
                                                            @Valid @RequestBody ChangePasswordRequest request) {
        userService.changePassword(CurrentUser.id(authentication), request);
        return ResponseEntity.ok(ApiResponse.<Void>success("Password changed successfully", null));
    }
}
