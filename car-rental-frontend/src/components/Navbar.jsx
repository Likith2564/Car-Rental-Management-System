// src/components/Navbar.jsx
import React, { useContext } from "react";
import { AppBar, Toolbar, Typography, Button, Box } from "@mui/material";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  return (
    <AppBar position="static" color="primary">
      <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
        <Typography variant="h6" component={Link} to="/" sx={{ color: "white", textDecoration: "none" }}>
          CarRental
        </Typography>

        <Box sx={{ display: "flex", gap: 2 }}>
          <Button component={Link} to="/" color="inherit">Home</Button>
          {user && user.roles.includes("ROLE_USER") && (
            <Button component={Link} to="/booking" color="inherit">My Bookings</Button>
          )}
          {user && user.roles.includes("ROLE_ADMIN") && (
            <Button component={Link} to="/admin" color="inherit">Admin Panel</Button>
          )}

          {!user ? (
            <Button onClick={() => navigate("/login")} color="inherit" variant="outlined" sx={{ borderColor: "white" }}>
              Login
            </Button>
          ) : (
            <Button onClick={logout} color="inherit" variant="outlined" sx={{ borderColor: "white" }}>
              Logout
            </Button>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
