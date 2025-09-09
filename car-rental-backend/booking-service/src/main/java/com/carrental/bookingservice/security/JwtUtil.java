package com.carrental.bookingservice.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.util.Base64;

@Component
public class JwtUtil {

    private final String SECRET_KEY_BASE64 = "X5lYgWVU7ghvCkHh2hL68RTfTPKxF7JxqLFms3v7W0pDdkZJxZ2B2W4NzqTpAfTfYwH0pXFe7rE2Wqkg27kM4Q==";

    private final SecretKey SECRET_KEY;

    public JwtUtil() {
        byte[] keyBytes = Base64.getDecoder().decode(SECRET_KEY_BASE64);
        this.SECRET_KEY = Keys.hmacShaKeyFor(keyBytes);
    }

    public String extractEmail(String token) {
        return getClaims(token).getSubject();
    }

    public String extractRole(String token) {
        return getClaims(token).get("role", String.class);
    }

    // Added this method to extract userId from JWT claims
    public Long extractUserId(String token) {
        return getClaims(token).get("userId", Long.class);
    }

    private Claims getClaims(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(SECRET_KEY)
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

    public boolean validateToken(String token) {
        try {
            Jwts.parserBuilder().setSigningKey(SECRET_KEY).build().parseClaimsJws(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }

    public boolean validateToken(String token, UserDetails userDetails) {
        final String email = extractEmail(token);
        return (email.equals(userDetails.getUsername()) && validateToken(token));
    }
}
