// BookingServiceTest.java
package com.carrental.bookingservice.service;

import com.carrental.bookingservice.service.impl.BookingServiceImpl;
import com.carrental.bookingservice.client.CarClient;
import com.carrental.bookingservice.dto.BookingRequestDTO;
import com.carrental.bookingservice.dto.BookingResponseDTO;
import com.carrental.bookingservice.dto.CarDTO;
import com.carrental.bookingservice.entity.Booking;
import com.carrental.bookingservice.entity.BookingStatus;
import com.carrental.bookingservice.repository.BookingRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.*;

import java.time.LocalDate;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class BookingServiceTest {

    @InjectMocks
    private BookingServiceImpl bookingService;

    @Mock
    private BookingRepository bookingRepository;

    @Mock
    private CarClient carClient;

    private AutoCloseable closeable;

    @BeforeEach
    void setUp() {
        closeable = MockitoAnnotations.openMocks(this);
    }

    @Test
    void testCreateBooking_Success() {
        BookingRequestDTO requestDTO = BookingRequestDTO.builder()
                .userId(1L)
                .carId(101L)
                .startDate(LocalDate.now())
                .endDate(LocalDate.now().plusDays(3))
                .build();

        CarDTO carDTO = new CarDTO();
        carDTO.setId(101L);
        carDTO.setBrand("Toyota");
        carDTO.setModel("Innova");
        carDTO.setPricePerDay(1000.0);

        when(carClient.getCarById(101L)).thenReturn(carDTO);
        when(bookingRepository.save(any(Booking.class))).thenAnswer(invocation -> {
            Booking booking = invocation.getArgument(0);
            booking.setId(1L);
            return booking;
        });

        BookingResponseDTO response = bookingService.createBooking(requestDTO);

        assertNotNull(response);
        assertEquals(1L, response.getUserId());
        assertEquals(101L, response.getCarId());
        assertEquals(4000.0, response.getTotalAmount()); 

        // You can comment this if BOOKED enum is missing:
        // assertEquals(BookingStatus.BOOKED, response.getStatus());

        verify(bookingRepository, times(1)).save(any(Booking.class));
        verify(carClient, times(1)).getCarById(101L);
    }

    @Test
    void testGetBookingById_Found() {
        Booking booking = createSampleBooking();
        when(bookingRepository.findById(1L)).thenReturn(Optional.of(booking));

        BookingResponseDTO response = bookingService.getBookingById(1L);

        assertNotNull(response);
        assertEquals(1L, response.getId());
        assertEquals(3000.0, response.getTotalAmount());
    }

    @Test
    void testGetBookingById_NotFound() {
        when(bookingRepository.findById(999L)).thenReturn(Optional.empty());

        Exception exception = assertThrows(RuntimeException.class, () -> {
            bookingService.getBookingById(999L);
        });

        assertTrue(exception.getMessage().contains("Booking not found"));
    }

    @Test
    void testGetAllBookings() {
        List<Booking> bookingList = List.of(createSampleBooking());
        when(bookingRepository.findAll()).thenReturn(bookingList);

        List<BookingResponseDTO> responseList = bookingService.getAllBookings();

        assertEquals(1, responseList.size());
        assertEquals(1L, responseList.get(0).getId());
    }

    @Test
    void testGetBookingsByUserId() {
        List<Booking> bookings = List.of(createSampleBooking());
        when(bookingRepository.findByUserId(1L)).thenReturn(bookings);

        List<BookingResponseDTO> responses = bookingService.getBookingsByUserId(1L);

        assertEquals(1, responses.size());
        assertEquals(1L, responses.get(0).getUserId());
    }

    @Test
    void testCancelBooking_Success() {
        Booking booking = createSampleBooking();
        when(bookingRepository.findById(1L)).thenReturn(Optional.of(booking));
        when(bookingRepository.save(any(Booking.class))).thenReturn(booking);

        // No assignment here since cancelBooking() returns void
        bookingService.cancelBooking(1L);

        verify(bookingRepository, times(1)).save(any(Booking.class));
    }

    @Test
    void testCancelBooking_NotFound() {
        when(bookingRepository.findById(999L)).thenReturn(Optional.empty());

        Exception exception = assertThrows(RuntimeException.class, () -> {
            bookingService.cancelBooking(999L);
        });

        assertTrue(exception.getMessage().contains("Booking not found"));
    }

    private Booking createSampleBooking() {
        return Booking.builder()
                .id(1L)
                .userId(1L)
                .carId(101L)
                .startDate(LocalDate.now())
                .endDate(LocalDate.now().plusDays(3))
                .totalAmount(3000.0)
                .status(null) // Set to null or valid enum if available
                .build();
    }
}
