package com.carrental.userservice.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.util.Base64;
import java.util.Date;

@Component
public class JwtUtil {

    private final String SECRET_KEY_BASE64 = "X5lYgWVU7ghvCkHh2hL68RTfTPKxF7JxqLFms3v7W0pDdkZJxZ2B2W4NzqTpAfTfYwH0pXFe7rE2Wqkg27kM4Q==";
    private final SecretKey SECRET_KEY;
    private final long EXPIRATION_TIME = 86400000L; // 1 day

    public JwtUtil() {
        byte[] keyBytes = Base64.getDecoder().decode(SECRET_KEY_BASE64);
        this.SECRET_KEY = Keys.hmacShaKeyFor(keyBytes);
    }

    /**
     * Generate token with email as subject and role as a custom claim.
     * Fix: Add "ROLE_" prefix to role here.
     */
    public String generateToken(String email, String role, long userId) {
        String roleWithPrefix = role.startsWith("ROLE_") ? role : "ROLE_" + role;
        return Jwts.builder()
                .setSubject(email)
                .claim("userId", userId)
                .claim("role", roleWithPrefix)  // <-- prefixed role
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + EXPIRATION_TIME))
                .signWith(SECRET_KEY, SignatureAlgorithm.HS512)
                .compact();
    }

    public String extractEmail(String token) {
        return getClaims(token).getSubject();
    }

    public String extractRole(String token) {
        return getClaims(token).get("role", String.class);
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
