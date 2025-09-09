import React, { useContext, useMemo } from "react";
import {
  AppBar, Toolbar, IconButton, Typography, Drawer, List, ListItemButton,
  ListItemIcon, ListItemText, Box, CssBaseline, Divider, Tooltip, Avatar, Badge
} from "@mui/material";
import {
  Menu as MenuIcon,
  CarRental as CarIcon,
  ListAlt as BookingIcon,
  Dashboard as DashboardIcon,
  Logout as LogoutIcon,
  DarkMode as DarkIcon,
  LightMode as LightIcon,
  Build as ManageIcon
} from "@mui/icons-material";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { ThemeContext } from "../context/ThemeContext";

const drawerWidth = 240;

export default function DashboardLayout({ children }) {
  const [open, setOpen] = React.useState(true);
  const { user, logout } = useContext(AuthContext);
  const { dark, toggleDark } = useContext(ThemeContext);
  const navigate = useNavigate();
  const location = useLocation();

  const isAdmin = user?.roles?.includes("ROLE_ADMIN");

  const items = useMemo(() => {
    const common = [
      { label: "Cars", icon: <CarIcon />, to: "/cars" },
      { label: "Bookings", icon: <BookingIcon />, to: "/booking" },
    ];
    return isAdmin
      ? [{ label: "Dashboard", icon: <DashboardIcon />, to: "/admin" }, ...common, { label: "Manage Cars", icon: <ManageIcon />, to: "/cars" }]
      : common;
  }, [isAdmin]);

  return (
    <Box sx={{ display: "flex" }} className="transition">
      <CssBaseline />
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          backdropFilter: "saturate(180%) blur(10px)",
          backgroundColor: (theme) => dark
            ? "rgba(17, 24, 39, 0.6)"
            : "rgba(255, 255, 255, 0.6)",
          color: (theme) => dark ? "#fff" : "#111827",
          borderBottom: (theme) => dark ? "1px solid rgba(255,255,255,.08)" : "1px solid rgba(0,0,0,.06)"
        }}
      >
        <Toolbar>
          <IconButton edge="start" onClick={() => setOpen(!open)} sx={{ mr: 2 }} color="inherit">
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap sx={{ flexGrow: 1 }}>
            Car Rental Management
          </Typography>

          <Tooltip title={dark ? "Light mode" : "Dark mode"}>
            <IconButton onClick={toggleDark} color="inherit">
              {dark ? <LightIcon /> : <DarkIcon />}
            </IconButton>
          </Tooltip>

          <Tooltip title={user?.email || "Account"}>
            <Badge overlap="circular" variant="dot" color="success">
              <Avatar sx={{ ml: 1 }}>
                {user?.email?.[0]?.toUpperCase() || "U"}
              </Avatar>
            </Badge>
          </Tooltip>

          <Tooltip title="Logout">
            <IconButton onClick={() => { logout(); navigate("/"); }} color="inherit">
              <LogoutIcon />
            </IconButton>
          </Tooltip>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="persistent"
        open={open}
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: drawerWidth,
            boxSizing: "border-box",
            borderRight: dark ? "1px solid rgba(255,255,255,.08)" : "1px solid rgba(0,0,0,.06)",
            background: dark ? "linear-gradient(180deg,#0b1220,#111827)" : "linear-gradient(180deg,#ffffff,#f8fafc)",
            color: dark ? "#e5e7eb" : "#111827",
          },
        }}
      >
        <Toolbar />
        <Divider />
        <List>
          {items.map((item) => (
            <ListItemButton
              key={item.to}
              component={Link}
              to={item.to}
              selected={location.pathname.toLowerCase().startsWith(item.to.toLowerCase())}
            >
              <ListItemIcon sx={{ color: "inherit" }}>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItemButton>
          ))}
        </List>
      </Drawer>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          minHeight: "100vh",
          background: dark
            ? "radial-gradient(1200px 600px at 100% 0%, rgba(37,99,235,0.18) 0, rgba(17,24,39,0) 60%), radial-gradient(1200px 600px at 0% 100%, rgba(139,92,246,0.18) 0, rgba(17,24,39,0) 60%), #0b1020"
            : "radial-gradient(1200px 600px at 100% 0%, rgba(59,130,246,0.12) 0, rgba(255,255,255,0) 60%), radial-gradient(1200px 600px at 0% 100%, rgba(147,51,234,0.12) 0, rgba(255,255,255,0) 60%), #f8fafc",
          transition: "background 300ms ease",
        }}
      >
        <Toolbar />
        {children}
      </Box>
    </Box>
  );
}
