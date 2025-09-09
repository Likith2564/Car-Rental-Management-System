package com.carrental.bookingservice.controller;

import com.carrental.bookingservice.dto.BookingRequestDTO;
import com.carrental.bookingservice.dto.BookingResponseDTO;
import com.carrental.bookingservice.service.BookingService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingController {

    private static final org.slf4j.Logger logger = org.slf4j.LoggerFactory.getLogger(BookingController.class);
    private final BookingService bookingService;

    @PostMapping("/create")
    @PreAuthorize("hasRole('ADMIN') or (hasRole('USER') and #dto.userId == principal.userId)")
    public ResponseEntity<BookingResponseDTO> createBooking(@Valid @RequestBody BookingRequestDTO dto) {
        logger.info("Received booking create request for userId={} and carId={}", dto.getUserId(), dto.getCarId());
        BookingResponseDTO response = bookingService.createBooking(dto);
        logger.info("Booking created with id: {}", response.getId());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or (hasRole('USER') and @bookingService.isBookingOwner(#id, principal.userId))")
    public ResponseEntity<BookingResponseDTO> getBookingById(@PathVariable Long id) {
        return ResponseEntity.ok(bookingService.getBookingById(id));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<BookingResponseDTO>> getAllBookings() {
        return ResponseEntity.ok(bookingService.getAllBookings());
    }

    @GetMapping("/user/{userId}")
    @PreAuthorize("hasRole('ADMIN') or (hasRole('USER') and #userId == principal.userId)")
    public ResponseEntity<List<BookingResponseDTO>> getBookingsByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(bookingService.getBookingsByUserId(userId));
    }

    @PutMapping("/cancel/{id}")
    @PreAuthorize("hasRole('ADMIN') or (hasRole('USER') and @bookingService.isBookingOwner(#id, principal.userId))")
    public ResponseEntity<String> cancelBooking(@PathVariable Long id) {
        bookingService.cancelBooking(id);
        return ResponseEntity.ok("Booking cancelled successfully");
    }

    //  API for admin to confirm booking
    @PutMapping("/confirm/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> confirmBooking(@PathVariable Long id) {
        bookingService.confirmBooking(id);
        return ResponseEntity.ok("Booking confirmed successfully");
    }
}
