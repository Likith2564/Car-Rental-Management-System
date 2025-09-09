package com.carrental.carservice.service;

import com.carrental.carservice.dto.CarRequestDTO;
import com.carrental.carservice.dto.CarResponseDTO;
import com.carrental.carservice.entity.Car;
import com.carrental.carservice.exception.CarNotFoundException;
import com.carrental.carservice.repository.CarRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.*;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class CarServiceTest {

    @InjectMocks
    private CarServiceImpl carService;

    @Mock
    private CarRepository carRepository;

    private AutoCloseable closeable;

    private Car car;
    private CarRequestDTO requestDTO;

    @BeforeEach
    void setUp() {
        closeable = MockitoAnnotations.openMocks(this);

        car = Car.builder()
                .id(1L)
                .brand("Toyota")
                .model("Camry")
                .registrationNumber("ABC123")
                .fuelType("Petrol")
                .pricePerDay(1000.0)
                .available(true)
                .build();

        requestDTO = new CarRequestDTO();
        requestDTO.setBrand("Toyota");
        requestDTO.setModel("Camry");
        requestDTO.setRegistrationNumber("ABC123");
        requestDTO.setFuelType("Petrol");
        requestDTO.setPricePerDay(1000.0);
        requestDTO.setAvailable(true);
    }

    @Test
    void testAddCar() {
        when(carRepository.save(any(Car.class))).thenReturn(car);

        CarResponseDTO response = carService.addCar(requestDTO);

        assertNotNull(response);
        assertEquals("Toyota", response.getBrand());
        verify(carRepository, times(1)).save(any(Car.class));
    }

    @Test
    void testUpdateCar_Success() {
        when(carRepository.findById(1L)).thenReturn(Optional.of(car));
        when(carRepository.save(any(Car.class))).thenReturn(car);

        CarResponseDTO response = carService.updateCar(1L, requestDTO);

        assertNotNull(response);
        assertEquals("Toyota", response.getBrand());
        verify(carRepository, times(1)).findById(1L);
        verify(carRepository, times(1)).save(any(Car.class));
    }

    @Test
    void testUpdateCar_NotFound() {
        when(carRepository.findById(1L)).thenReturn(Optional.empty());

        assertThrows(CarNotFoundException.class, () -> carService.updateCar(1L, requestDTO));
        verify(carRepository, times(1)).findById(1L);
        verify(carRepository, never()).save(any(Car.class));
    }

    @Test
    void testDeleteCar_Success() {
        when(carRepository.existsById(1L)).thenReturn(true);

        carService.deleteCar(1L);

        verify(carRepository, times(1)).existsById(1L);
        verify(carRepository, times(1)).deleteById(1L);
    }

    @Test
    void testDeleteCar_NotFound() {
        when(carRepository.existsById(1L)).thenReturn(false);

        assertThrows(CarNotFoundException.class, () -> carService.deleteCar(1L));
        verify(carRepository, times(1)).existsById(1L);
        verify(carRepository, never()).deleteById(anyLong());
    }

    @Test
    void testGetCarById_Success() {
        when(carRepository.findById(1L)).thenReturn(Optional.of(car));

        CarResponseDTO response = carService.getCarById(1L);

        assertNotNull(response);
        assertEquals("Toyota", response.getBrand());
        verify(carRepository, times(1)).findById(1L);
    }

    @Test
    void testGetCarById_NotFound() {
        when(carRepository.findById(1L)).thenReturn(Optional.empty());

        assertThrows(CarNotFoundException.class, () -> carService.getCarById(1L));
        verify(carRepository, times(1)).findById(1L);
    }

    @Test
    void testGetAllCars() {
        List<Car> carList = Collections.singletonList(car);
        when(carRepository.findAll()).thenReturn(carList);

        List<CarResponseDTO> result = carService.getAllCars();

        assertEquals(1, result.size());
        assertEquals("Toyota", result.get(0).getBrand());
        verify(carRepository, times(1)).findAll();
    }
}
