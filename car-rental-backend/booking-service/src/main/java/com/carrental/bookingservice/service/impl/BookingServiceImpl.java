package com.carrental.bookingservice.service.impl;

import com.carrental.bookingservice.client.CarClient;
import com.carrental.bookingservice.dto.BookingRequestDTO;
import com.carrental.bookingservice.dto.BookingResponseDTO;
import com.carrental.bookingservice.dto.CarDTO;
import com.carrental.bookingservice.entity.Booking;
import com.carrental.bookingservice.entity.BookingStatus;
import com.carrental.bookingservice.exception.BookingNotFoundException;
import com.carrental.bookingservice.repository.BookingRepository;
import com.carrental.bookingservice.service.BookingService;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.stream.Collectors;

@Service("bookingService")
@RequiredArgsConstructor
public class BookingServiceImpl implements BookingService {

    private static final Logger logger = LoggerFactory.getLogger(BookingServiceImpl.class);
    private final BookingRepository bookingRepository;
    private final CarClient carClient;

    @Override
    public BookingResponseDTO createBooking(BookingRequestDTO dto) {
        logger.info("Processing booking creation for userId={}, carId={}", dto.getUserId(), dto.getCarId());
        Booking booking = new Booking();
        booking.setUserId(dto.getUserId());
        booking.setCarId(dto.getCarId());
        booking.setStartDate(dto.getStartDate());
        booking.setEndDate(dto.getEndDate());

        long days = ChronoUnit.DAYS.between(dto.getStartDate(), dto.getEndDate()) + 1;

        // Fetch price per day from Car Service
        CarDTO car = carClient.getCarById(dto.getCarId());
        double pricePerDay = car.getPricePerDay();

        booking.setTotalAmount(days * pricePerDay);

        // Set status as PENDING (not confirmed immediately)
        booking.setStatus(BookingStatus.PENDING);

        Booking saved = bookingRepository.save(booking);
        return convertToDTO(saved);
    }

    @Override
    public BookingResponseDTO getBookingById(Long id) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new BookingNotFoundException("Booking not found with ID: " + id));
        return convertToDTO(booking);
    }

    @Override
    public List<BookingResponseDTO> getAllBookings() {
        return bookingRepository.findAll()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<BookingResponseDTO> getBookingsByUserId(Long userId) {
        return bookingRepository.findByUserId(userId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public void cancelBooking(Long id) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new BookingNotFoundException("Booking not found with ID: " + id));
        booking.setStatus(BookingStatus.CANCELLED);
        bookingRepository.save(booking);
    }

    @Override
    public void confirmBooking(Long id) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new BookingNotFoundException("Booking not found with ID: " + id));
        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new IllegalStateException("Only bookings with status PENDING can be confirmed.");
        }
        booking.setStatus(BookingStatus.CONFIRMED);
        bookingRepository.save(booking);
    }

    private BookingResponseDTO convertToDTO(Booking booking) {
        return BookingResponseDTO.builder()
                .id(booking.getId())
                .userId(booking.getUserId())
                .carId(booking.getCarId())
                .startDate(booking.getStartDate())
                .endDate(booking.getEndDate())
                .totalAmount(booking.getTotalAmount())
                .status(booking.getStatus())
                .build();
    }

    @Override
    public boolean isBookingOwner(Long bookingId, Long userId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new BookingNotFoundException("Booking not found"));
        return booking.getUserId().equals(userId);
    }
}
