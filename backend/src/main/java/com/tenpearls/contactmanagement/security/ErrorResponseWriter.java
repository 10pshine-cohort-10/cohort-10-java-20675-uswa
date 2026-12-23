package com.tenpearls.contactmanagement.security;

import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Instant;

/**
 * Writes the standard error JSON from places Spring MVC's exception handler can't reach (security filters).
 */
public final class ErrorResponseWriter {

    private ErrorResponseWriter() {
    }

    // Messages are fixed strings, so no JSON escaping is needed.
    public static void write(HttpServletResponse response, int status, String message) throws IOException {
        response.setStatus(status);
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        response.getWriter().write("{\"success\":false,\"message\":\"" + message
                + "\",\"data\":null,\"timestamp\":\"" + Instant.now() + "\"}");
    }
}
