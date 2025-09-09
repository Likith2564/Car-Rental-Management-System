package com.carrental.carservice.service;

import com.carrental.carservice.dto.CarRequestDTO;
import com.carrental.carservice.dto.CarResponseDTO;
import com.carrental.carservice.entity.Car;
import com.carrental.carservice.exception.CarNotFoundException;
import com.carrental.carservice.repository.CarRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CarServiceImpl implements CarService {

    private final CarRepository carRepository;

    @Override
    public CarResponseDTO addCar(CarRequestDTO dto) {
        Car car = new Car();
        car.setBrand(dto.getBrand());
        car.setModel(dto.getModel());
        car.setRegistrationNumber(dto.getRegistrationNumber());
        car.setFuelType(dto.getFuelType());
        car.setPricePerDay(dto.getPricePerDay());
      car.setAvailable(dto.getAvailable());

        return convertToDTO(carRepository.save(car));
    }

    @Override
    public CarResponseDTO updateCar(Long id, CarRequestDTO dto) {
        Car existingCar = carRepository.findById(id)
                .orElseThrow(() -> new CarNotFoundException("Car not found with id: " + id));

        existingCar.setBrand(dto.getBrand());
        existingCar.setModel(dto.getModel());
        existingCar.setRegistrationNumber(dto.getRegistrationNumber());
        existingCar.setFuelType(dto.getFuelType());
        existingCar.setPricePerDay(dto.getPricePerDay());
      existingCar.setAvailable(dto.getAvailable());

        return convertToDTO(carRepository.save(existingCar));
    }

    @Override
    public void deleteCar(Long id) {
        if (!carRepository.existsById(id)) {
            throw new CarNotFoundException("Car not found with id: " + id);
        }
        carRepository.deleteById(id);
    }

    @Override
    public CarResponseDTO getCarById(Long id) {
        Car car = carRepository.findById(id)
                .orElseThrow(() -> new CarNotFoundException("Car not found with id: " + id));
        return convertToDTO(car);
    }

    @Override
    public List<CarResponseDTO> getAllCars() {
        return carRepository.findAll()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    private CarResponseDTO convertToDTO(Car car) {
        return CarResponseDTO.builder()
                .id(car.getId())
                .brand(car.getBrand())
                .model(car.getModel())
                .registrationNumber(car.getRegistrationNumber())
                .fuelType(car.getFuelType())
                .pricePerDay(car.getPricePerDay())
                .available(car.isAvailable())
                .build();
    }
}
