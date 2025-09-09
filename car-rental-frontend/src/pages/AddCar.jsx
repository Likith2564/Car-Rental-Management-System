import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { createCar, getCarById, updateCar } from "../api/CarService";
import {
  Container,
  TextField,
  Button,
  Typography,
  Box,
  Snackbar,
  Alert,
  FormControlLabel,
  Switch,
  Grid
} from "@mui/material";

// Predefined details for each image
const carDetails = [
  { brand: "Audi", model: "A4 Sports Edition", registrationNumber: "KA05MG2861", fuelType: "Diesel", pricePerDay: 5500 },
  { brand: "Toyota", model: "Fortuner", registrationNumber: "KA41HF2342", fuelType: "Diesel", pricePerDay: 4200 },
  { brand: "Suzuki", model: "Swift", registrationNumber: "KA19FD3242", fuelType: "Petrol", pricePerDay: 1300 },
  { brand: "Hyundai", model: "Santro", registrationNumber: "KA02RG3884", fuelType: "Petrol", pricePerDay: 2350 },
  { brand: "Suzuki", model: "Wagoner", registrationNumber: "KA01DW2342", fuelType: "Diesel", pricePerDay: 900 },
  { brand: "Toyota", model: "Etios", registrationNumber: "KA51DE3234", fuelType: "Petrol", pricePerDay: 2320 },
  { brand: "Maruti", model: "Grand Vitara", registrationNumber: "KA18CO2938", fuelType: "Petrol", pricePerDay: 3370 },
  { brand: "Maruti", model: "Estilo", registrationNumber: "KA41ER3546", fuelType: "Petrol", pricePerDay: 2280 },
];

const carImages = [
  "https://i.ytimg.com/vi/iP0mtQn6u7c/maxresdefault.jpg",
  "https://cdni.autocarindia.com/Utils/ImageResizer.ashx?n=https:%2F%2Fcdni.autocarindia.com%2FExtraImages%2F20210218035907_Fortuner_off_road_tracking_.jpg&h=795&w=1200&c=1",
  "https://www.carmag.co.za/wp-content/uploads/2023/10/2024-Suzuki-Swift-1-1536x960-copy-jpg.webp",
  "https://tse4.mm.bing.net/th/id/OIP.G8VpLT_RWXYqq6o56aFGEwHaEK?r=0&rs=1&pid=ImgDetMain&o=7&rm=3",
  "https://stat.overdrive.in/wp-content/uploads/2022/02/51901480687_cfedfb7ecf_k.jpg",
  "https://tse3.mm.bing.net/th/id/OIP.Osl8SmFqEgOCe24bP9OTeAHaEv?r=0&w=1000&h=640&rs=1&pid=ImgDetMain&o=7&rm=3",
  "https://imgd-ct.aeplcdn.com/0x0/n/cw/ec/123185/grand-vitara-exterior-right-front-three-quarter-2.jpeg?isig=0&q=75",
  "https://tse4.mm.bing.net/th/id/OIP.fYz59ZmZEIdBxLHUJ8oDWgHaFL?r=0&pid=ImgDet&w=206&h=143&c=7&dpr=1.1&o=7&rm=3",
];

const AddCar = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [carData, setCarData] = useState({
    brand: "",
    model: "",
    registrationNumber: "",
    fuelType: "",
    pricePerDay: "",
    available: true,
    imageUrl: ""
  });

  const [selectedCar, setSelectedCar] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [snack, setSnack] = useState({ open: false, message: "", severity: "success" });

  useEffect(() => {
    if (id) {
      (async () => {
        try {
          const data = await getCarById(id);
          setCarData(data);
          setSelectedCar(data.imageUrl || "");
        } catch (err) {
          setSnack({ open: true, message: "Failed to load car data", severity: "error" });
        }
      })();
    }
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setCarData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const validate = () => {
    let newErrors = {};
    if (!selectedCar) newErrors.imageUrl = "Please select a car image";
    if (!carData.brand.trim()) newErrors.brand = "Brand required";
    if (!carData.model.trim()) newErrors.model = "Model required";
    if (!carData.registrationNumber.trim()) newErrors.registrationNumber = "Registration number required";
    if (!carData.fuelType.trim()) newErrors.fuelType = "Fuel type required";
    if (!carData.pricePerDay || Number(carData.pricePerDay) < 100) newErrors.pricePerDay = "Price must be ≥100";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      if (id) {
        await updateCar(id, { ...carData, imageUrl: selectedCar, pricePerDay: Number(carData.pricePerDay) });
        setSnack({ open: true, message: "Car updated successfully!", severity: "success" });
      } else {
        await createCar({ ...carData, imageUrl: selectedCar, pricePerDay: Number(carData.pricePerDay) });
        setSnack({ open: true, message: "Car added successfully!", severity: "success" });
      }
      setTimeout(() => navigate("/admin/cars"), 1200);
    } catch (err) {
      setSnack({ open: true, message: err.message, severity: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Box textAlign="center" mb={2}>
        <Typography variant="h4" gutterBottom>
          {id ? "Edit Car" : "Add New Car"}
        </Typography>
      </Box>

      {/* Step 1: Image Selection */}
      {errors.imageUrl && <Typography color="error">{errors.imageUrl}</Typography>}
      <Grid container spacing={2}>
  {carImages.map((img, idx) => (
    <Grid item xs={6} sm={4} md={3} key={idx}>
      <Box
        component="img"
        src={img}
        alt={`Car ${idx + 1}`}
        onClick={() => {
          setSelectedCar(img);

          if (id) {
            // Edit mode: only change image, keep form data
            setCarData((prev) => ({ ...prev, imageUrl: img }));
          } else {
            // Add mode: auto-fill all details
            const details = carDetails[idx];
            setCarData({
              ...details,
              available: true,
              imageUrl: img,
            });
          }
        }}
        sx={{
          width: "100%",
          height: 120,
          objectFit: "cover",
          borderRadius: 2,
          border: selectedCar === img ? "3px solid blue" : "2px solid transparent",
          cursor: "pointer",
          transition: "0.2s",
          "&:hover": { border: "3px solid lightblue" }
        }}
      />
    </Grid>
  ))}
</Grid>


      {/* Step 2: Form appears only after image selected */}
      {selectedCar && (
        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 3 }}
        >
          <TextField label="Brand" name="brand" value={carData.brand} onChange={handleChange} error={!!errors.brand} helperText={errors.brand} required InputProps={{ style: { backgroundColor: 'white' } }} />
          <TextField label="Model" name="model" value={carData.model} onChange={handleChange} error={!!errors.model} helperText={errors.model} required InputProps={{ style: { backgroundColor: 'white' } }} />
          <TextField label="Registration Number" name="registrationNumber" value={carData.registrationNumber} onChange={handleChange} error={!!errors.registrationNumber} helperText={errors.registrationNumber} required InputProps={{ style: { backgroundColor: 'white' } }} />
          <TextField label="Fuel Type" name="fuelType" value={carData.fuelType} onChange={handleChange} error={!!errors.fuelType} helperText={errors.fuelType} required InputProps={{ style: { backgroundColor: 'white' } }} />
          <TextField label="Price Per Day" type="number" name="pricePerDay" value={carData.pricePerDay} onChange={handleChange} error={!!errors.pricePerDay} helperText={errors.pricePerDay} required InputProps={{ style: { backgroundColor: 'white' } }} />
          <FormControlLabel control={<Switch checked={carData.available} onChange={(e) => setCarData({ ...carData, available: e.target.checked })} />} label={carData.available ? "Available" : "Unavailable"} />
          <Button type="submit" variant="contained" color="primary" disabled={loading}>
            {loading ? (id ? "Updating..." : "Adding...") : (id ? "Update Car" : "Add Car")}
          </Button>
        </Box>
      )}

      <Snackbar open={snack.open} autoHideDuration={3000} onClose={() => setSnack({ ...snack, open: false })}>
        <Alert severity={snack.severity} onClose={() => setSnack({ ...snack, open: false })}>
          {snack.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default AddCar;
