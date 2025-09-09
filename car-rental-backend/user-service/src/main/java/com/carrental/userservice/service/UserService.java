package com.carrental.userservice.service;

import com.carrental.userservice.dto.LoginRequestDTO;
import com.carrental.userservice.dto.LoginResponseDTO;
import com.carrental.userservice.dto.UserDTO;
import com.carrental.userservice.dto.UserRequestDTO;

import java.util.List;

public interface UserService {

    UserDTO registerUser(UserRequestDTO userRequestDTO);

   LoginResponseDTO loginUser(LoginRequestDTO loginRequest);


    UserDTO updateUser(Long id, UserRequestDTO userRequestDTO);

    UserDTO getUserById(Long id);

    List<UserDTO> getAllUsers();

    void deleteUser(Long id);
}
