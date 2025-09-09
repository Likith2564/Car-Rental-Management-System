import React, { useEffect, useState, useContext } from "react";
import { getAllCars, deleteCar } from "../api/CarService";
import { createBooking } from "../api/BookingService";
import {
  Container,
  Grid,
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  Box,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Snackbar,
  Alert,
} from "@mui/material";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const CarList = () => {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(false);
  const [delId, setDelId] = useState(null);
  const [error, setError] = useState(null);

  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedCar, setSelectedCar] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState(null);
  const [snack, setSnack] = useState({ open: false, message: "", severity: "success" });

  const { user, token } = useContext(AuthContext) || {};
  const localToken = token || localStorage.getItem("token");
  const navigate = useNavigate();
  const isAdmin = user?.roles?.includes("ROLE_ADMIN");

  const loadCars = async () => {
    try {
      setLoading(true);
      const data = await getAllCars();
      setCars(data);
    } catch (err) {
      setError(err.message || "Failed to load cars");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCars();
  }, []);

  const handleEdit = (id) => navigate(`/admin/cars/edit/${id}`);

  const handleDelete = async (id) => {
    try {
      await deleteCar(id, localToken);
      setCars((prev) => prev.filter((c) => c.id !== id));
      setDelId(null);
      setSnack({ open: true, message: "Car deleted", severity: "success" });
    } catch (err) {
      setError(err.message);
    }
  };

  const openBooking = (car) => {
    if (!user && !localToken) {
      setSnack({ open: true, message: "Please login to book a car", severity: "warning" });
      navigate("/login");
      return;
    }
    setSelectedCar(car);
    setStartDate("");
    setEndDate("");
    setBookingError(null);
    setBookingOpen(true);
  };

  const closeBooking = () => {
    setBookingOpen(false);
    setSelectedCar(null);
    setStartDate("");
    setEndDate("");
    setBookingError(null);
  };

  const calcDays = (s, e) => {
    const sd = new Date(s);
    const ed = new Date(e);
    const diff = Math.ceil((ed - sd) / (1000 * 60 * 60 * 24)) + 1;
    return diff > 0 ? diff : 0;
  };

  const handleConfirmBooking = async () => {
    setBookingError(null);

    if (!startDate || !endDate) {
      setBookingError("Please select start and end dates");
      return;
    }
    const sd = new Date(startDate);
    const ed = new Date(endDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (sd < today) {
      setBookingError("Start date can't be in the past");
      return;
    }
    if (ed < sd) {
      setBookingError("End date must be same or after start date");
      return;
    }

    const userId = user?.id;
    if (!userId) {
      setBookingError("User id not found. Please re-login.");
      return;
    }

    const payload = {
      userId,
      carId: selectedCar.id,
      startDate,
      endDate,
    };

    try {
      setBookingLoading(true);
      await createBooking(payload, localToken);
      setSnack({ open: true, message: "Booking created successfully!", severity: "success" });
      closeBooking();
      loadCars(); // reload in case availability changes
    } catch (err) {
      setBookingError(err.message);
    } finally {
      setBookingLoading(false);
    }
  };

  const todayString = new Date().toISOString().split("T")[0];

  return (
    <Container sx={{ mt: 4 }}>
      <Box display="flex" justifyContent="space-between" mb={2}>
        <Typography variant="h4">Available Cars</Typography>
        {isAdmin && (
          <Button variant="contained" color="primary" onClick={() => navigate("/admin/cars/add")}>
            Add Car
          </Button>
        )}
      </Box>

      {loading ? (
        <Box display="flex" justifyContent="center" mt={6}>
          <CircularProgress />
        </Box>
      ) : error ? (
        <Typography color="error">{error}</Typography>
      ) : (
        <Grid container spacing={3}>
          {cars.map((car) => (
            <Grid item xs={12} sm={6} md={4} key={car.id}>
              <Card
                sx={{
                  borderRadius: 3,
                  boxShadow: 3,
                  transition: "0.3s",
                  "&:hover": { boxShadow: 6, transform: "translateY(-3px)" },
                }}
              >
                <CardContent>
                  <Typography variant="h6">{car.brand} — {car.model}</Typography>
                  <Typography variant="body2">Reg: {car.registrationNumber}</Typography>
                  <Typography variant="body2">Fuel: {car.fuelType}</Typography>
                  <Typography variant="body2">Price/day: ₹{car.pricePerDay}</Typography>
                  <Typography variant="body2">Available: {car.available ? "Yes" : "No"}</Typography>
                </CardContent>
                <CardActions>
                  {isAdmin && (
                    <>
                      <Button size="small" onClick={() => handleEdit(car.id)}>Edit</Button>
                      <Button size="small" color="error" onClick={() => setDelId(car.id)}>Delete</Button>
                    </>
                  )}
                  {!isAdmin && car.available && (
                    <Button size="small" color="primary" onClick={() => openBooking(car)}>Book</Button>
                  )}
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Delete Dialog */}
      <Dialog open={!!delId} onClose={() => setDelId(null)}>
        <DialogTitle>Confirm delete</DialogTitle>
        <DialogContent>Are you sure you want to delete this car?</DialogContent>
        <DialogActions>
          <Button onClick={() => setDelId(null)}>Cancel</Button>
          <Button color="error" onClick={() => handleDelete(delId)}>Delete</Button>
        </DialogActions>
      </Dialog>

      {/* Booking Dialog */}
      <Dialog open={bookingOpen} onClose={closeBooking}>
        <DialogTitle>Book: {selectedCar?.brand} {selectedCar?.model}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1, minWidth: 320 }}>
            <TextField
              label="Start date"
              type="date"
              InputLabelProps={{ shrink: true }}
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              inputProps={{ min: todayString }}
            />
            <TextField
              label="End date"
              type="date"
              InputLabelProps={{ shrink: true }}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              inputProps={{ min: startDate || todayString }}
            />
            {startDate && endDate && (
              <Typography variant="body2">
                Days: {calcDays(startDate, endDate)} — Estimated total: ₹{(calcDays(startDate, endDate) * (selectedCar?.pricePerDay || 0)).toFixed(2)}
              </Typography>
            )}
            {bookingError && <Typography color="error">{bookingError}</Typography>}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeBooking} disabled={bookingLoading}>Cancel</Button>
          <Button onClick={handleConfirmBooking} disabled={bookingLoading} variant="contained" color="primary">
            {bookingLoading ? <CircularProgress size={20} /> : "Confirm Booking"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snack.open} autoHideDuration={3000} onClose={() => setSnack({ ...snack, open: false })}>
        <Alert onClose={() => setSnack({ ...snack, open: false })} severity={snack.severity}>
          {snack.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default CarList;
