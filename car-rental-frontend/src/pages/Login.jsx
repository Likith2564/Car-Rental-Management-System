// src/pages/Login.jsx
import React, { useState, useContext } from "react";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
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
import "../styles/Login.css";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const cars = [
    "https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1542362567-b07e54358753?q=80&w=1600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?q=80&w=1600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1502877338535-766e1452684a?q=80&w=1600&auto=format&fit=crop",
  ];

  const validateForm = () => {
    let temp = {};
    if (!email) temp.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(email)) temp.email = "Invalid email";
    if (!password) temp.password = "Password is required";
    else if (password.length < 6) temp.password = "Min 6 characters";
    setErrors(temp);
    return Object.keys(temp).length === 0;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setErrors({});

    try {
      const res = await fetch("http://localhost:8084/api/users/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.message || data.error || `Login failed (${res.status})`);
      }

      const token = data.token;
      if (!token) throw new Error("No token returned from server");

      login(token);

      setLoading(false);

      const decoded = JSON.parse(atob(token.split(".")[1]));
      const roles = Array.isArray(decoded.role) ? decoded.role : [decoded.role];
      if (roles.includes("ROLE_ADMIN")) navigate("/admin");
      else navigate("/dashboard");
    } catch (err) {
      setLoading(false);
      setErrors({ server: err.message || "Login failed" });
    }
  };

  return (
    <Box className="animated-bg" sx={{ minHeight: "100vh", width: "100%", position: "relative", overflow: "hidden" }}>
      <Box className="bg-layer" />

      {/* floating cars */}
      {cars.map((src, i) => (
        <Box key={i} className={`car-float car-float-${String.fromCharCode(97 + i)}`}>
          <img src={src} alt={`car visual ${i + 1}`} />
        </Box>
      ))}

      {/* Back to Home Button */}
      <Box sx={{ position: "absolute", top: 16, left: 16, zIndex: 10 }}>
        <IconButton
          onClick={() => navigate("/")}
          sx={{
            background: "rgba(255,255,255,0.1)",
            color: "#fff",
            "&:hover": { background: "rgba(255,255,255,0.25)", transform: "scale(1.1)" },
            transition: "0.3s",
          }}
        >
          <ArrowBackIcon fontSize="large" />
        </IconButton>
      </Box>

      {/* form */}
      <Box sx={{ position: "relative", zIndex: 5, minHeight: "100vh", display: "grid", placeItems: "center", px: 2 }}>
        <Paper
          elevation={0}
          className="glass-card"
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
              Book faster. Drive happier. Manage rentals with confidence.
            </Typography>
            <Box mt={3} sx={{ borderRadius: 2, overflow: "hidden" }}>
              <img
                alt="hero"
                src={cars[0]}
                style={{ width: "100%", height: 260, objectFit: "cover", opacity: 0.96, borderRadius: 12 }}
              />
            </Box>
          </Box>

          {/* right form */}
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700, color: "white", mb: 2 }}>Welcome back</Typography>

            <Box component="form" onSubmit={handleLogin}>
              <TextField
                label="Email"
                type="email"
                fullWidth
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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

              {errors.server && (
                <Typography variant="body2" color="error" sx={{ mt: 1 }}>{errors.server}</Typography>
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
                  Sign in
                </Button>
                {loading && (
                  <CircularProgress size={24} sx={{ position: "absolute", top: "50%", left: "50%", mt: "-12px", ml: "-12px" }} />
                )}
              </Box>

              <Typography variant="caption" sx={{ display: "block", textAlign: "center", mt: 2, color: "rgba(220,235,255,0.9)" }}>
                Your next ride starts here — <RouterLink to="/register" style={{ color: "#d7f3ff", textDecoration: "underline" }}>Create an account</RouterLink>
              </Typography>
            </Box>
          </Box>
        </Paper>
      </Box>
    </Box>
  );
}
