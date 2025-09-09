import React, { useEffect, useState, useContext } from "react";
import {
  getBookingsByUserId,
  cancelBooking,
  getAllBookings,
  confirmBooking,
} from "../api/BookingService";
import { getCarById } from "../api/CarService";
import {
  Container,
  Typography,
  Box,
  CircularProgress,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Snackbar,
  Alert,
} from "@mui/material";
import { AuthContext } from "../context/AuthContext";

const Booking = () => {
  const { user, getToken } = useContext(AuthContext);
  const [bookings, setBookings] = useState([]);
  const [carsMap, setCarsMap] = useState({}); // carId -> car details cache
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [snack, setSnack] = useState({ open: false, message: "", severity: "success" });

  const token = getToken();

  useEffect(() => {
    if (!user?.id) return;

    const loadBookings = async () => {
      setLoading(true);
      setError(null);
      try {
        let data;
        if (user.isAdmin) {
          // Admin: fetch all bookings
          data = await getAllBookings(token);
        } else {
          // Normal user: fetch own bookings
          data = await getBookingsByUserId(user.id, token);
        }
        setBookings(data);

        // Fetch car details for all unique carIds in bookings
        const uniqueCarIds = [...new Set(data.map(b => b.carId))];
        const cars = {};
        await Promise.all(
          uniqueCarIds.map(async (carId) => {
            try {
              const carDetails = await getCarById(carId);
              cars[carId] = carDetails;
            } catch {
              cars[carId] = null;
            }
          })
        );
        setCarsMap(cars);
      } catch (err) {
        setError(err.message || "Failed to load bookings");
      } finally {
        setLoading(false);
      }
    };

    loadBookings();
  }, [user, token]);

  const handleCancel = async (bookingId) => {
    setActionLoadingId(bookingId);
    try {
      await cancelBooking(bookingId, token);
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: "CANCELLED" } : b))
      );
      setSnack({ open: true, message: "Booking cancelled", severity: "success" });
    } catch (err) {
      setSnack({ open: true, message: err.message || "Failed to cancel booking", severity: "error" });
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleConfirm = async (bookingId) => {
    setActionLoadingId(bookingId);
    try {
      await confirmBooking(bookingId, token);
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: "CONFIRMED" } : b))
      );
      setSnack({ open: true, message: "Booking confirmed", severity: "success" });
    } catch (err) {
      setSnack({ open: true, message: err.message || "Failed to confirm booking", severity: "error" });
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <Container sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>
        {user?.isAdmin ? "All Bookings (Confirm/Cancel)" : "My Bookings"}
      </Typography>

      {loading ? (
        <Box display="flex" justifyContent="center" mt={6}>
          <CircularProgress />
        </Box>
      ) : error ? (
        <Typography color="error">{error}</Typography>
      ) : bookings.length === 0 ? (
        <Typography>No bookings found.</Typography>
      ) : (
        <Grid container spacing={2}>
          {bookings.map((booking) => {
            const car = carsMap[booking.carId];
            return (
              <Grid item xs={12} md={6} key={booking.id}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {car
                        ? `${car.brand} — ${car.model}`
                        : `Car ID: ${booking.carId} (Details unavailable)`}
                    </Typography>
                    <Typography>
                      Start Date: {new Date(booking.startDate).toLocaleDateString()}
                    </Typography>
                    <Typography>
                      End Date: {new Date(booking.endDate).toLocaleDateString()}
                    </Typography>
                    <Typography>Total Amount: ₹{booking.totalAmount?.toFixed(2)}</Typography>
                    <Typography>Status: {booking.status}</Typography>
                  </CardContent>
                  <CardActions>
                    {(booking.status === "PENDING" || booking.status === "CONFIRMED") && (
                      <>
                        {user.isAdmin && booking.status === "PENDING" && (
                          <Button
                            variant="contained"
                            color="success"
                            onClick={() => handleConfirm(booking.id)}
                            disabled={actionLoadingId === booking.id}
                          >
                            {actionLoadingId === booking.id ? (
                              <CircularProgress size={20} />
                            ) : (
                              "Confirm Booking"
                            )}
                          </Button>
                        )}
                        <Button
                          variant="outlined"
                          color="error"
                          onClick={() => handleCancel(booking.id)}
                          disabled={actionLoadingId === booking.id}
                        >
                          {actionLoadingId === booking.id ? (
                            <CircularProgress size={20} />
                          ) : (
                            "Cancel Booking"
                          )}
                        </Button>
                      </>
                    )}
                  </CardActions>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      <Snackbar
        open={snack.open}
        autoHideDuration={3000}
        onClose={() => setSnack({ ...snack, open: false })}
      >
        <Alert
          onClose={() => setSnack({ ...snack, open: false })}
          severity={snack.severity}
          sx={{ width: "100%" }}
        >
          {snack.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default Booking;
