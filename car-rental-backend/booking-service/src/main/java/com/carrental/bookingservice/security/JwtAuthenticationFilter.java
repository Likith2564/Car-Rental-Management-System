package com.carrental.bookingservice.security;

import io.jsonwebtoken.ExpiredJwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.List;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;

    private static final Logger logger = LoggerFactory.getLogger(JwtAuthenticationFilter.class);

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {

        final String authHeader = request.getHeader("Authorization");
        String jwt = null;
        String email = null;
        String role = null;
        Long userId = null;

        logger.debug("Incoming Authorization header: {}", authHeader);

        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            jwt = authHeader.substring(7);

            try {
                email = jwtUtil.extractEmail(jwt);
                role = jwtUtil.extractRole(jwt);
                userId = jwtUtil.extractUserId(jwt);

                logger.info("JWT extracted email: {}", email);
                logger.debug("Extracted username from token: {}", email);
                logger.info("JWT extracted role: {}", role);
                logger.info("JWT extracted userId: {}", userId);

            } catch (ExpiredJwtException e) {
                logger.warn("JWT expired: {}", e.getMessage());
            } catch (Exception e) {
                logger.warn("JWT invalid: {}", e.getMessage());
            }
        }

        if (email != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            // Add "ROLE_" prefix if missing
            String normalizedRole = role != null && role.startsWith("ROLE_") ? role : "ROLE_" + role;

            var authorities = List.of(new org.springframework.security.core.authority.SimpleGrantedAuthority(normalizedRole));

            var userDetails = new CustomUserDetails(userId, email, normalizedRole);

            if (jwtUtil.validateToken(jwt, userDetails)) {
                var authToken = new UsernamePasswordAuthenticationToken(userDetails, null, authorities);
                authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                SecurityContextHolder.getContext().setAuthentication(authToken);
                logger.info("User authenticated: {}", email);
                logger.info("Authorities: {}", userDetails.getAuthorities());
            } else {
                logger.warn("JWT validation failed for user: {}", email);
            }
        } else {
            if (email == null) {
                logger.warn("Username extracted from JWT is null");
            } else {
                logger.info("Authentication already exists for user: {}", email);
            }
        }

        chain.doFilter(request, response);
    }
}
