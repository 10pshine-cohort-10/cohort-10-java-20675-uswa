package com.tenpearls.contactmanagement.security;

import org.springframework.security.core.Authentication;

/**
 * The JWT filter stores the user id (a Long) as the authentication principal.
 */
public final class CurrentUser {

    private CurrentUser() {
    }

    public static Long id(Authentication authentication) {
        return (Long) authentication.getPrincipal();
    }
}
