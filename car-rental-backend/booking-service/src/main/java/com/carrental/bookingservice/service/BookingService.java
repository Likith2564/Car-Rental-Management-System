package com.carrental.bookingservice.service;

import com.carrental.bookingservice.dto.BookingRequestDTO;
import com.carrental.bookingservice.dto.BookingResponseDTO;

import java.util.List;

public interface BookingService {

    BookingResponseDTO createBooking(BookingRequestDTO dto);

    BookingResponseDTO getBookingById(Long id);

    List<BookingResponseDTO> getAllBookings();

    List<BookingResponseDTO> getBookingsByUserId(Long userId);

    void cancelBooking(Long id);

    void confirmBooking(Long id);  // new method

    public boolean isBookingOwner(Long bookingId, Long userId);
}
