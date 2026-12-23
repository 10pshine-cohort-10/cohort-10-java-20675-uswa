package com.tenpearls.contactmanagement.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.tenpearls.contactmanagement.auth.dto.AuthResponse;
import com.tenpearls.contactmanagement.auth.dto.LoginRequest;
import com.tenpearls.contactmanagement.auth.dto.RegisterRequest;
import com.tenpearls.contactmanagement.auth.service.AuthService;
import com.tenpearls.contactmanagement.common.exception.BadRequestException;
import com.tenpearls.contactmanagement.common.exception.DuplicateResourceException;
import com.tenpearls.contactmanagement.common.exception.UnauthorizedException;
import com.tenpearls.contactmanagement.security.JwtService;
import com.tenpearls.contactmanagement.user.entity.User;
import com.tenpearls.contactmanagement.user.repository.UserRepository;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @InjectMocks
    private AuthService authService;

    @Test
    void register_withEmail_savesUserAndReturnsToken() {
        when(userRepository.existsByEmail("a@test.com")).thenReturn(false);
        when(passwordEncoder.encode("password123")).thenReturn("hashed");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User saved = invocation.getArgument(0);
            saved.setId(1L);
            return saved;
        });
        when(jwtService.generateToken(1L)).thenReturn("jwt-token");
        when(jwtService.getExpirationMs()).thenReturn(3_600_000L);

        AuthResponse response = authService.register(new RegisterRequest("A@Test.com", null, "password123"));

        assertThat(response.token()).isEqualTo("jwt-token");
        assertThat(response.tokenType()).isEqualTo("Bearer");
        assertThat(response.expiresInSeconds()).isEqualTo(3600L);
    }

    @Test
    void register_withoutEmailOrPhone_isRejected() {
        assertThatThrownBy(() -> authService.register(new RegisterRequest("  ", null, "password123")))
                .isInstanceOf(BadRequestException.class);

        verify(userRepository, never()).save(any());
    }

    @Test
    void register_withPasswordOver72Bytes_isRejected() {
        // 37 characters, but 74 bytes in UTF-8, which BCrypt can't handle.
        String longPassword = "\u00e9".repeat(37);

        assertThatThrownBy(() -> authService.register(new RegisterRequest("a@test.com", null, longPassword)))
                .isInstanceOf(BadRequestException.class);

        verify(passwordEncoder, never()).encode(any());
        verify(userRepository, never()).save(any());
    }

    @Test
    void register_withExistingEmail_isRejected() {
        when(userRepository.existsByEmail("a@test.com")).thenReturn(true);

        assertThatThrownBy(() -> authService.register(new RegisterRequest("a@test.com", null, "password123")))
                .isInstanceOf(DuplicateResourceException.class);

        verify(userRepository, never()).save(any());
    }

    @Test
    void register_withExistingPhone_isRejected() {
        when(userRepository.existsByPhone("03001234567")).thenReturn(true);

        assertThatThrownBy(() -> authService.register(new RegisterRequest(null, "03001234567", "password123")))
                .isInstanceOf(DuplicateResourceException.class);
    }

    @Test
    void login_withCorrectPassword_returnsToken() {
        User user = User.builder().id(1L).email("a@test.com").passwordHash("hashed").build();
        when(userRepository.findByEmail("a@test.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("password123", "hashed")).thenReturn(true);
        when(jwtService.generateToken(1L)).thenReturn("jwt-token");
        when(jwtService.getExpirationMs()).thenReturn(3_600_000L);

        AuthResponse response = authService.login(new LoginRequest("a@test.com", "password123"));

        assertThat(response.token()).isEqualTo("jwt-token");
    }

    @Test
    void login_withPhone_looksUpByPhone() {
        User user = User.builder().id(2L).phone("03001234567").passwordHash("hashed").build();
        when(userRepository.findByPhone("03001234567")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("password123", "hashed")).thenReturn(true);
        when(jwtService.generateToken(2L)).thenReturn("jwt-token");
        when(jwtService.getExpirationMs()).thenReturn(3_600_000L);

        assertThat(authService.login(new LoginRequest("03001234567", "password123")).token())
                .isEqualTo("jwt-token");
    }

    @Test
    void login_withWrongPassword_isRejected() {
        User user = User.builder().id(1L).email("a@test.com").passwordHash("hashed").build();
        when(userRepository.findByEmail("a@test.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("wrong-password", "hashed")).thenReturn(false);

        assertThatThrownBy(() -> authService.login(new LoginRequest("a@test.com", "wrong-password")))
                .isInstanceOf(UnauthorizedException.class);
    }

    @Test
    void login_withUnknownUser_isRejected() {
        when(userRepository.findByEmail("nobody@test.com")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> authService.login(new LoginRequest("nobody@test.com", "password123")))
                .isInstanceOf(UnauthorizedException.class);
    }
}
