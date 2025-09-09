package com.carrental.carservice.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class CarDTO {
    private Long id;
    private String brand;
    private String model;
    private String type;
    private double rentPerDay;
    private boolean available;
}
