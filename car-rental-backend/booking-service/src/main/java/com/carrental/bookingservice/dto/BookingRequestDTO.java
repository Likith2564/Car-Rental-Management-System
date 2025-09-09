package com.carrental.bookingservice.dto;

import jakarta.validation.constraints.*;
import lombok.*;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BookingRequestDTO {

    @NotNull(message = "User ID must not be null")
    @Positive(message = "User ID must be positive")
    private Long userId;

    @NotNull(message = "Car ID must not be null")
    @Positive(message = "Car ID must be positive")
    private Long carId;

    @NotNull(message = "Start date must not be null")
    @FutureOrPresent(message = "Start date must be today or a future date")
    private LocalDate startDate;

    @NotNull(message = "End date must not be null")
    @Future(message = "End date must be a future date")
    private LocalDate endDate;
}
