package com.carrental.userservice.init;

import com.carrental.userservice.entity.User;
import com.carrental.userservice.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class AdminUserInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        String adminEmail = "admin@example.com";

        boolean adminExists = userRepository.findByEmail(adminEmail).isPresent();

        if (!adminExists) {
            User admin = User.builder()
                    .name("Admin")
                    .email(adminEmail)
                    .password(passwordEncoder.encode("admin123"))  // Encode here
                    .role("ADMIN")
                    .phone("0000000000")
                    .build();

            userRepository.save(admin);
            System.out.println("Admin user created with email: " + adminEmail + " and password: admin123");
        } else {
            System.out.println("Admin user already exists.");
        }
    }
}
