package com.carrental.carservice.service;

import com.carrental.carservice.dto.CarRequestDTO;
import com.carrental.carservice.dto.CarResponseDTO;

import java.util.List;

public interface CarService {

    CarResponseDTO addCar(CarRequestDTO carRequestDTO);

    CarResponseDTO updateCar(Long id, CarRequestDTO carRequestDTO);

    void deleteCar(Long id);

    CarResponseDTO getCarById(Long id);

    List<CarResponseDTO> getAllCars();
}
