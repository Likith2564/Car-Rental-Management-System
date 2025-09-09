package com.carrental.userservice.controller;

import com.carrental.userservice.dto.LoginRequestDTO;
import com.carrental.userservice.dto.LoginResponseDTO;
import com.carrental.userservice.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserService userService;

    @PostMapping("/login")
    public ResponseEntity<LoginResponseDTO> login(@RequestBody LoginRequestDTO loginRequest) {
        LoginResponseDTO response = userService.loginUser(loginRequest);
        return ResponseEntity.ok(response);
    }
}
