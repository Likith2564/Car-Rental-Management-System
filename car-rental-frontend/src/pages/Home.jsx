import React from "react";
import { useNavigate } from "react-router-dom";
import { Box, Typography, Button } from "@mui/material";
import EmojiTransportationIcon from "@mui/icons-material/EmojiTransportation";
import CarRentalIcon from "@mui/icons-material/DriveEta";
import "../styles/Home.css";

export default function Home() {
  const navigate = useNavigate();

  const floatingCars = [
    "https://images.unsplash.com/photo-1549924231-f129b911e442?q=80&w=1600&auto=format&fit=crop", 
    "https://images.unsplash.com/photo-1519677100203-a0e668c92439?q=80&w=1600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1525609004556-c46c7d6cf023?q=80&w=1600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1600&auto=format&fit=crop"
  ];

  const emojis = ["🛣️", "🚗", "🌄", "🏞️", "🎒"];

  return (
    <Box className="home-bg">
      <Box className="bg-layer" />

      {/* floating cars */}
      {floatingCars.map((src, i) => (
        <Box key={i} className={`car-float car-float-${String.fromCharCode(97 + i)}`}>
          <img src={src} alt={`floating car ${i + 1}`} />
        </Box>
      ))}

      {/* floating emojis */}
      {emojis.map((emoji, i) => (
        <Typography
          key={i}
          className={`emoji-float emoji-float-${i}`}
          sx={{ fontSize: { xs: 28, sm: 36, md: 48 } }}
        >
          {emoji}
        </Typography>
      ))}

      <Box className="hero-container">
        <Box className="hero-card">
          <CarRentalIcon sx={{ fontSize: 80, mb: 2, color: "#ffeb3b" }} />
          <Typography variant="h2" className="hero-title">
            Road Trip Ready! 🚗
          </Typography>
          <Typography variant="h6" className="hero-subtitle">
            Quick bookings, epic adventures, unforgettable rides.
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate("/login")}
            className="hero-cta-btn"
          >
            Let's Ride!
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
