package com.tenpearls.contactmanagement.common;

import static org.assertj.core.api.Assertions.assertThat;

import com.tenpearls.contactmanagement.common.response.ApiResponse;
import java.util.Map;
import org.junit.jupiter.api.Test;

class ApiResponseTest {

    @Test
    void success_wrapsTheData() {
        ApiResponse<String> response = ApiResponse.success("hello");

        assertThat(response.success()).isTrue();
        assertThat(response.message()).isEqualTo("Success");
        assertThat(response.data()).isEqualTo("hello");
        assertThat(response.timestamp()).isNotNull();
    }

    @Test
    void success_withMessage_keepsTheMessage() {
        ApiResponse<Integer> response = ApiResponse.success("Created", 42);

        assertThat(response.success()).isTrue();
        assertThat(response.message()).isEqualTo("Created");
        assertThat(response.data()).isEqualTo(42);
    }

    @Test
    void error_hasNoData() {
        ApiResponse<Void> response = ApiResponse.error("Something went wrong");

        assertThat(response.success()).isFalse();
        assertThat(response.message()).isEqualTo("Something went wrong");
        assertThat(response.data()).isNull();
    }

    @Test
    void error_withData_keepsTheDetails() {
        ApiResponse<Map<String, String>> response = ApiResponse.error("Validation failed", Map.of("email", "must be valid"));

        assertThat(response.success()).isFalse();
        assertThat(response.data()).containsEntry("email", "must be valid");
    }
}
