package com.tenpearls.contactmanagement.user;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.tenpearls.contactmanagement.common.exception.BadRequestException;
import com.tenpearls.contactmanagement.common.exception.ResourceNotFoundException;
import com.tenpearls.contactmanagement.user.dto.ChangePasswordRequest;
import com.tenpearls.contactmanagement.user.dto.UserProfileResponse;
import com.tenpearls.contactmanagement.user.entity.User;
import com.tenpearls.contactmanagement.user.repository.UserRepository;
import com.tenpearls.contactmanagement.user.service.UserService;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private UserService userService;

    private User user() {
        return User.builder().id(1L).email("a@test.com").passwordHash("old-hash").build();
    }

    @Test
    void getProfile_returnsUserDetails() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(user()));

        UserProfileResponse profile = userService.getProfile(1L);

        assertThat(profile.id()).isEqualTo(1L);
        assertThat(profile.email()).isEqualTo("a@test.com");
    }

    @Test
    void getProfile_withUnknownUser_throwsNotFound() {
        when(userRepository.findById(9L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> userService.getProfile(9L)).isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void changePassword_withCorrectCurrentPassword_savesNewHash() {
        User user = user();
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("password123", "old-hash")).thenReturn(true);
        when(passwordEncoder.encode("newPassword456")).thenReturn("new-hash");

        userService.changePassword(1L, new ChangePasswordRequest("password123", "newPassword456"));

        assertThat(user.getPasswordHash()).isEqualTo("new-hash");
        verify(userRepository).save(user);
    }

    @Test
    void changePassword_withWrongCurrentPassword_isRejected() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(user()));
        when(passwordEncoder.matches("wrong", "old-hash")).thenReturn(false);

        assertThatThrownBy(() -> userService.changePassword(1L, new ChangePasswordRequest("wrong", "newPassword456")))
                .isInstanceOf(BadRequestException.class);

        verify(userRepository, never()).save(any());
    }

    @Test
    void changePassword_withSamePassword_isRejected() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(user()));
        when(passwordEncoder.matches("password123", "old-hash")).thenReturn(true);

        assertThatThrownBy(() -> userService.changePassword(1L, new ChangePasswordRequest("password123", "password123")))
                .isInstanceOf(BadRequestException.class);
    }

    @Test
    void changePassword_withPasswordOver72Bytes_isRejected() {
        String longPassword = "\u00e9".repeat(37);
        when(userRepository.findById(1L)).thenReturn(Optional.of(user()));
        when(passwordEncoder.matches("password123", "old-hash")).thenReturn(true);

        assertThatThrownBy(() -> userService.changePassword(1L, new ChangePasswordRequest("password123", longPassword)))
                .isInstanceOf(BadRequestException.class);

        verify(passwordEncoder, never()).encode(any());
    }
}
