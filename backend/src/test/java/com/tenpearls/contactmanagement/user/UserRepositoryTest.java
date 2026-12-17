package com.tenpearls.contactmanagement.user;

import static org.assertj.core.api.Assertions.assertThat;

import com.tenpearls.contactmanagement.user.entity.User;
import com.tenpearls.contactmanagement.user.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;

@DataJpaTest
class UserRepositoryTest {

    @Autowired
    private UserRepository userRepository;

    @Test
    void findByEmail_returnsSavedUser() {
        userRepository.save(User.builder().email("a@test.com").passwordHash("hash").build());

        assertThat(userRepository.findByEmail("a@test.com")).isPresent();
        assertThat(userRepository.existsByEmail("a@test.com")).isTrue();
        assertThat(userRepository.existsByEmail("missing@test.com")).isFalse();
    }

    @Test
    void findByPhone_returnsSavedUser() {
        userRepository.save(User.builder().phone("03001234567").passwordHash("hash").build());

        assertThat(userRepository.findByPhone("03001234567")).isPresent();
    }
}
