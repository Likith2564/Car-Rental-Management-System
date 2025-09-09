package com.carrental.carservice.dto;

import jakarta.validation.constraints.*;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CarRequestDTO {

    @NotBlank(message = "Brand is required")
    private String brand;

    @NotBlank(message = "Model is required")
    private String model;

    @NotBlank(message = "Registration number is required")
    private String registrationNumber;

    @NotBlank(message = "Fuel type is required")
    private String fuelType;

    @NotNull(message = "Price per day is required")
    @Min(value = 100, message = "Price per day must be at least 100")
    private Double pricePerDay;

    @NotNull(message = "Availability must be specified")
    private Boolean available;
}
