package com.tenpearls.contactmanagement.support;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

/**
 * Helpers for API tests: register a throw-away user and get a bearer token.
 */
public final class TestAuth {

    private static final Pattern TOKEN = Pattern.compile("\"token\":\"([^\"]+)\"");

    private TestAuth() {
    }

    public static String uniqueEmail() {
        return "user-" + UUID.randomUUID() + "@test.com";
    }

    public static String registerAndGetToken(MockMvc mockMvc, String email) throws Exception {
        String response = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"password123\"}"))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        Matcher matcher = TOKEN.matcher(response);
        if (!matcher.find()) {
            throw new IllegalStateException("No token in register response");
        }
        return matcher.group(1);
    }

    public static String bearer(String token) {
        return "Bearer " + token;
    }
}
