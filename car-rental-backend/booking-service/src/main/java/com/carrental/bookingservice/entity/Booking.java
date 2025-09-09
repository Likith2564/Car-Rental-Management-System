package com.carrental.bookingservice.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "bookings")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long userId;    // ID from User Service
    private Long carId;     // ID from Car Service

    private LocalDate startDate;
    private LocalDate endDate;

    private Double totalAmount;

    @Enumerated(EnumType.STRING)
    private BookingStatus status; // e.g., CONFIRMED, CANCELLED, COMPLETED
}
