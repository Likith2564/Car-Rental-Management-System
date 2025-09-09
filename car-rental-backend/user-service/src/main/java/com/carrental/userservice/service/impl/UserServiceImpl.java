package com.carrental.userservice.service.impl;

import com.carrental.userservice.dto.LoginRequestDTO;
import com.carrental.userservice.dto.LoginResponseDTO;
import com.carrental.userservice.dto.UserDTO;
import com.carrental.userservice.dto.UserRequestDTO;
import com.carrental.userservice.entity.User;
import com.carrental.userservice.exception.ResourceNotFoundException;
import com.carrental.userservice.exception.UserNotFoundException;
import com.carrental.userservice.repository.UserRepository;
import com.carrental.userservice.security.JwtUtil;
import com.carrental.userservice.service.UserService;
import lombok.RequiredArgsConstructor;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;
     private final PasswordEncoder passwordEncoder;

   @Override
public UserDTO registerUser(UserRequestDTO userRequestDTO) {
    User user = new User();
    user.setName(userRequestDTO.getName());
    user.setEmail(userRequestDTO.getEmail());
    user.setPassword(passwordEncoder.encode(userRequestDTO.getPassword())); // ✅ encode password
    user.setPhone(userRequestDTO.getPhone());
    user.setRole("USER");
    User savedUser = userRepository.save(user);
    return convertToDTO(savedUser);
}

@Override
public LoginResponseDTO loginUser(LoginRequestDTO loginRequest) {
    User user = userRepository.findByEmail(loginRequest.getEmail())
            .orElseThrow(() -> new UserNotFoundException("Invalid email or password"));
 // DEBUG LOG
    System.out.println("Raw password from login: " + loginRequest.getPassword());
    System.out.println("Encoded password from DB: " + user.getPassword());
     boolean matches = passwordEncoder.matches(loginRequest.getPassword(), user.getPassword());
    System.out.println("Password matches? " + matches);
    
    if (!passwordEncoder.matches(loginRequest.getPassword(), user.getPassword())) {
        throw new UserNotFoundException("Invalid email or password");
    }

    String roleWithPrefix = "ROLE_" + user.getRole().toUpperCase();
    String token = jwtUtil.generateToken(user.getEmail(), roleWithPrefix,user.getId());

    UserDTO userDTO = UserDTO.builder()
            .id(user.getId())
            .name(user.getName())
            .email(user.getEmail())
            .phone(user.getPhone())
            .role(user.getRole())
            .build();

    return LoginResponseDTO.builder()
            .token(token)
            .user(userDTO)
            .build();
}

    @Override
    public UserDTO updateUser(Long id, UserRequestDTO userRequestDTO) {
        User existingUser = userRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));

        existingUser.setName(userRequestDTO.getName());
        existingUser.setEmail(userRequestDTO.getEmail());
        existingUser.setPassword(passwordEncoder.encode(userRequestDTO.getPassword()));

        existingUser.setPhone(userRequestDTO.getPhone());

        User updatedUser = userRepository.save(existingUser);
        return convertToDTO(updatedUser);
    }

    @Override
    public UserDTO getUserById(Long id) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        return convertToDTO(user);
    }

    @Override
    public List<UserDTO> getAllUsers() {
        return userRepository.findAll()
            .stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
    }

    @Override
    public void deleteUser(Long id) {
        if (!userRepository.existsById(id)) {
            throw new ResourceNotFoundException("User not found with id: " + id);
        }
        userRepository.deleteById(id);
    }

    private UserDTO convertToDTO(User user) {
        return UserDTO.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .role(user.getRole())
                .build();
    }
}
