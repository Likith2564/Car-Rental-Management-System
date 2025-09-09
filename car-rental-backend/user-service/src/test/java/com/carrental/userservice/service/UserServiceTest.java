package com.carrental.userservice.service;

import com.carrental.userservice.dto.LoginRequestDTO;
import com.carrental.userservice.dto.UserDTO;
import com.carrental.userservice.dto.UserRequestDTO;
import com.carrental.userservice.dto.LoginResponseDTO;
import com.carrental.userservice.entity.User;
import com.carrental.userservice.exception.ResourceNotFoundException;
import com.carrental.userservice.exception.UserNotFoundException;
import com.carrental.userservice.repository.UserRepository;
import com.carrental.userservice.security.JwtUtil;
import com.carrental.userservice.service.impl.UserServiceImpl;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.*;

import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private JwtUtil jwtUtil;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private UserServiceImpl userService;

    private AutoCloseable closeable;

    @BeforeEach
    void setUp() {
        closeable = MockitoAnnotations.openMocks(this);

        // Mock PasswordEncoder behavior
        when(passwordEncoder.encode(any(CharSequence.class)))
                .thenAnswer(invocation -> invocation.getArgument(0).toString()); // return raw password for simplicity

        when(passwordEncoder.matches(any(CharSequence.class), anyString()))
                .thenAnswer(invocation -> {
                    CharSequence raw = invocation.getArgument(0);
                    String encoded = invocation.getArgument(1);
                    return raw.toString().equals(encoded);
                });
    }

    @Test
    void testRegisterUser() {
        UserRequestDTO requestDTO = new UserRequestDTO();
        requestDTO.setName("John Doe");
        requestDTO.setEmail("john@example.com");
        requestDTO.setPassword("password123");
        requestDTO.setPhone("1234567890");

        User savedUser = new User();
        savedUser.setId(1L);
        savedUser.setName("John Doe");
        savedUser.setEmail("john@example.com");
        savedUser.setPassword("password123");
        savedUser.setPhone("1234567890");
        savedUser.setRole("USER");

        when(userRepository.save(any(User.class))).thenReturn(savedUser);

        UserDTO result = userService.registerUser(requestDTO);

        assertNotNull(result);
        assertEquals("John Doe", result.getName());
        assertEquals("john@example.com", result.getEmail());
        assertEquals("1234567890", result.getPhone());
        assertEquals("USER", result.getRole());

        verify(userRepository, times(1)).save(any(User.class));
    }

    @Test
    void testLoginUser_Success() {
        LoginRequestDTO loginDTO = new LoginRequestDTO();
        loginDTO.setEmail("john@example.com");
        loginDTO.setPassword("password123");

        User user = new User();
        user.setId(1L);
        user.setName("John");
        user.setEmail("john@example.com");
        user.setPassword("password123");
        user.setPhone("1234567890");
        user.setRole("USER");

        when(userRepository.findByEmail("john@example.com")).thenReturn(Optional.of(user));

        when(jwtUtil.generateToken("john@example.com", "ROLE_USER", 1))
                .thenReturn("mocked-jwt-token");

        LoginResponseDTO result = userService.loginUser(loginDTO);

        assertNotNull(result);
        assertEquals("john@example.com", result.getUser().getEmail());
        assertEquals("USER", result.getUser().getRole());
        assertEquals("mocked-jwt-token", result.getToken());
    }

    @Test
    void testLoginUser_InvalidCredentials() {
        LoginRequestDTO loginDTO = new LoginRequestDTO();
        loginDTO.setEmail("wrong@example.com");
        loginDTO.setPassword("wrongpass");

        when(userRepository.findByEmail("wrong@example.com")).thenReturn(Optional.empty());

        assertThrows(UserNotFoundException.class, () -> userService.loginUser(loginDTO));
    }

    @Test
    void testUpdateUser_Success() {
        Long userId = 1L;

        User existingUser = new User();
        existingUser.setId(userId);
        existingUser.setName("Old Name");
        existingUser.setEmail("old@example.com");
        existingUser.setPassword("oldpass");
        existingUser.setPhone("1111111111");

        UserRequestDTO requestDTO = new UserRequestDTO();
        requestDTO.setName("New Name");
        requestDTO.setEmail("new@example.com");
        requestDTO.setPassword("newpass");
        requestDTO.setPhone("9999999999");

        User updatedUser = new User();
        updatedUser.setId(userId);
        updatedUser.setName("New Name");
        updatedUser.setEmail("new@example.com");
        updatedUser.setPassword("newpass");
        updatedUser.setPhone("9999999999");

        when(userRepository.findById(userId)).thenReturn(Optional.of(existingUser));
        when(userRepository.save(any(User.class))).thenReturn(updatedUser);

        UserDTO result = userService.updateUser(userId, requestDTO);

        assertEquals("New Name", result.getName());
        assertEquals("new@example.com", result.getEmail());
    }

    @Test
    void testUpdateUser_NotFound() {
        Long userId = 100L;

        UserRequestDTO requestDTO = new UserRequestDTO();
        requestDTO.setName("Test");
        requestDTO.setEmail("test@example.com");
        requestDTO.setPassword("pass");
        requestDTO.setPhone("9999999999");

        when(userRepository.findById(userId)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> userService.updateUser(userId, requestDTO));
    }

    @Test
    void testGetUserById_Success() {
        Long userId = 1L;

        User user = new User();
        user.setId(userId);
        user.setName("John");
        user.setEmail("john@example.com");
        user.setPhone("1234567890");
        user.setRole("USER");

        when(userRepository.findById(userId)).thenReturn(Optional.of(user));

        UserDTO result = userService.getUserById(userId);

        assertNotNull(result);
        assertEquals("John", result.getName());
        assertEquals("john@example.com", result.getEmail());
    }

    @Test
    void testGetUserById_NotFound() {
        Long userId = 99L;

        when(userRepository.findById(userId)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> userService.getUserById(userId));
    }

    @Test
    void testGetAllUsers() {
        User user1 = new User();
        user1.setId(1L);
        user1.setName("Alice");
        user1.setEmail("alice@example.com");
        user1.setPhone("1111111111");
        user1.setRole("USER");

        User user2 = new User();
        user2.setId(2L);
        user2.setName("Bob");
        user2.setEmail("bob@example.com");
        user2.setPhone("2222222222");
        user2.setRole("USER");

        List<User> userList = Arrays.asList(user1, user2);

        when(userRepository.findAll()).thenReturn(userList);

        List<UserDTO> result = userService.getAllUsers();

        assertEquals(2, result.size());
    }

    @Test
    void testDeleteUser_Success() {
        Long userId = 1L;

        when(userRepository.existsById(userId)).thenReturn(true);
        doNothing().when(userRepository).deleteById(userId);

        assertDoesNotThrow(() -> userService.deleteUser(userId));

        verify(userRepository, times(1)).deleteById(userId);
    }

    @Test
    void testDeleteUser_NotFound() {
        Long userId = 99L;

        when(userRepository.existsById(userId)).thenReturn(false);

        assertThrows(ResourceNotFoundException.class, () -> userService.deleteUser(userId));
    }
}