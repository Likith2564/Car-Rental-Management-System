package com.carrental.carservice.repository;

import com.carrental.carservice.entity.Car;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CarRepository extends JpaRepository<Car, Long> {

    // Custom finder method if needed (example below)
    List<Car> findByAvailableTrue();
}
