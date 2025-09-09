package com.carrental.carservice.dto;

import lombok.*;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class CarResponseDTO {

    private Long id;

    private String brand;

    private String model;

    private String registrationNumber;

    private String fuelType;

    private double pricePerDay;

    private boolean available;
}
