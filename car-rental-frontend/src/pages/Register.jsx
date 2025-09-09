// src/pages/Register.jsx
import React, { useState, useContext } from "react";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import {
  Box,
  Typography,
  TextField,
  Button,
  CircularProgress,
  Paper,
  IconButton,
  InputAdornment,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { AuthContext } from "../context/AuthContext";
import "../styles/Register.css"; // reuse the same background/float CSS

export default function Register() {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [okMsg, setOkMsg] = useState("");

  const cars = [
    "https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1542362567-b07e54358753?q=80&w=1600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?q=80&w=1600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1502877338535-766e1452684a?q=80&w=1600&auto=format&fit=crop",
  ];

  const validateField = (name, value) => {
    switch (name) {
      case "name":
        if (!value.trim()) return "Name is required";
        if (value.length < 2) return "Min 2 characters";
        return "";
      case "email":
        return !/\S+@\S+\.\S+/.test(value) ? "Invalid email" : "";
      case "password":
        return value.length < 6 ? "Min 6 characters" : "";
      case "phone":
        return !/^\d{10}$/.test(value) ? "10 digits required" : "";
      default:
        return "";
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: name === "phone" ? value.replace(/\D/g, "") : value }));
    setErrors((p) => ({ ...p, [name]: validateField(name, value) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const allErrors = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, validateField(k, v)]));
    setErrors(allErrors);
    if (Object.values(allErrors).some(Boolean)) return;

    setLoading(true);
    setErrors({});
    setOkMsg("");

    try {
      const res = await fetch("http://localhost:8084/api/users/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) throw new Error(data.message || "Registration failed");

      setOkMsg("Registration successful! Redirecting…");

      // auto-login if token returned
      if (data.token) {
        login(data.token);
        const decoded = JSON.parse(atob(data.token.split(".")[1]));
        const roles = Array.isArray(decoded.role) ? decoded.role : [decoded.role];
        setTimeout(() => {
          if (roles.includes("ROLE_ADMIN")) navigate("/admin");
          else navigate("/dashboard");
        }, 1200);
      } else {
        // fallback: redirect to login
        setTimeout(() => navigate("/login"), 1600);
      }
    } catch (err) {
      setErrors({ server: err.message || "Registration failed" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box className="register-bg" sx={{ minHeight: "100vh", width: "100%", position: "relative", overflow: "hidden" }}>
      <Box className="bg-layer" />

      {/* floating cars */}
      {cars.map((src, i) => (
        <Box key={i} className={`car-float car-float-${String.fromCharCode(97 + i)}`}>
          <img src={src} alt={`car visual ${i + 1}`} />
        </Box>
      ))}

      {/* form */}
      <Box sx={{ position: "relative", zIndex: 5, minHeight: "100vh", display: "grid", placeItems: "center", px: 2 }}>
        <Paper
          elevation={0}
          className="register-form-card"
          sx={{
            width: "100%",
            maxWidth: 680,
            p: { xs: 3, sm: 5 },
            borderRadius: 4,
            border: "1px solid rgba(255,255,255,0.12)",
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1fr 420px" },
            gap: 3,
            alignItems: "center",
            background: "linear-gradient(135deg, rgba(8,16,28,0.55), rgba(6,10,20,0.45))",
          }}
        >
          {/* left block */}
          <Box sx={{ display: { xs: "none", md: "block" } }}>
            <Typography variant="h4" sx={{ fontFamily: "'Orbitron', sans-serif", fontWeight: 700, mb: 1, color: "white" }}>
              🚗 Ride Manager
            </Typography>
            <Typography variant="body1" sx={{ color: "rgba(230,240,255,0.9)" }}>
              Join us today. Book your first ride and manage rentals with ease.
            </Typography>
            <Box mt={3} sx={{ borderRadius: 2, overflow: "hidden" }}>
              <img
                alt="hero"
                src={cars[1]}
                style={{ width: "100%", height: 260, objectFit: "cover", opacity: 0.96, borderRadius: 12 }}
              />
            </Box>
          </Box>

          {/* right form */}
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700, color: "white", mb: 2 }}>Create account</Typography>

            <Box component="form" onSubmit={handleSubmit}>
              <TextField
                label="Name"
                fullWidth
                required
                name="name"
                value={form.name}
                onChange={handleChange}
                margin="normal"
                error={!!errors.name}
                helperText={errors.name}
                InputProps={{ sx: { color: "#eaf6ff" } }}
                InputLabelProps={{ sx: { color: "rgba(230,240,255,0.85)" } }}
              />

              <TextField
                label="Email"
                type="email"
                fullWidth
                required
                name="email"
                value={form.email}
                onChange={handleChange}
                margin="normal"
                error={!!errors.email}
                helperText={errors.email}
                InputProps={{ sx: { color: "#eaf6ff" } }}
                InputLabelProps={{ sx: { color: "rgba(230,240,255,0.85)" } }}
              />

              <TextField
                label="Password"
                type={showPassword ? "text" : "password"}
                fullWidth
                required
                name="password"
                value={form.password}
                onChange={handleChange}
                margin="normal"
                error={!!errors.password}
                helperText={errors.password}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" sx={{ color: "#eaf6ff" }}>
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                  sx: { color: "#eaf6ff" },
                }}
                InputLabelProps={{ sx: { color: "rgba(230,240,255,0.85)" } }}
              />

              <TextField
                label="Phone"
                fullWidth
                required
                name="phone"
                value={form.phone}
                onChange={handleChange}
                margin="normal"
                error={!!errors.phone}
                helperText={errors.phone}
                inputProps={{ maxLength: 10 }}
                InputProps={{ sx: { color: "#eaf6ff" } }}
                InputLabelProps={{ sx: { color: "rgba(230,240,255,0.85)" } }}
              />

              {errors.server && (
                <Typography variant="body2" color="error" sx={{ mt: 1 }}>{errors.server}</Typography>
              )}

              {okMsg && (
                <Typography variant="body2" color="success.main" sx={{ mt: 1 }}>{okMsg}</Typography>
              )}

              <Box sx={{ mt: 3, position: "relative" }}>
                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  disabled={loading}
                  sx={{
                    py: 1.2,
                    fontWeight: 700,
                    borderRadius: 3,
                    textTransform: "none",
                    letterSpacing: "0.3px",
                    background: "linear-gradient(135deg, rgba(0,110,190,0.95), rgba(0,160,200,0.95))",
                    boxShadow: "0 12px 30px rgba(0,140,255,0.18)",
                    color: "#fff",
                  }}
                >
                  Sign up
                </Button>
                {loading && (
                  <CircularProgress size={24} sx={{ position: "absolute", top: "50%", left: "50%", mt: "-12px", ml: "-12px" }} />
                )}
              </Box>

              <Typography variant="caption" sx={{ display: "block", textAlign: "center", mt: 2, color: "rgba(220,235,255,0.9)" }}>
                Already have an account? <RouterLink to="/login" style={{ color: "#d7f3ff", textDecoration: "underline" }}>Sign in</RouterLink>
              </Typography>
            </Box>
          </Box>
        </Paper>
      </Box>
    </Box>
  );
}
