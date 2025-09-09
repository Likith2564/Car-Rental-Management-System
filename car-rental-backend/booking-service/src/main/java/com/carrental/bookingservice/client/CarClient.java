package com.carrental.bookingservice.client;

import com.carrental.bookingservice.dto.CarDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

@Component
public class CarClient {

    private static final String CAR_SERVICE_BASE_URL = "http://localhost:8082/api/cars";

    @Autowired
    private RestTemplate restTemplate;

    public CarDTO getCarById(Long carId) {
        String url = CAR_SERVICE_BASE_URL + "/" + carId;
        return restTemplate.getForObject(url, CarDTO.class);
    }
}
