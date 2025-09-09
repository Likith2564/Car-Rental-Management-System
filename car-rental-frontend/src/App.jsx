import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, AuthContext } from "./context/AuthContext";

// Pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";

// Admin Pages
import AdminDashboard from "./pages/AdminDashboard";
import CarList from "./pages/CarList";
import AddCar from "./pages/AddCar";
import Booking from "./pages/Booking";

// User Pages
import UserDashboard from "./pages/UserDashboard";

const RequireAuth = ({ children, roles }) => {
  const { user } = React.useContext(AuthContext);
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.some((role) => user.roles.includes(role)))
    return <Navigate to="/" replace />;
  return children;
};

// Redirect logged-in users away from Home/Login/Register
const PublicRoute = ({ children }) => {
  const { user } = React.useContext(AuthContext);
  if (user) {
    if (user.roles.includes("ROLE_ADMIN")) return <Navigate to="/admin" replace />;
    if (user.roles.includes("ROLE_USER")) return <Navigate to="/user" replace />;
  }
  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public routes */}
          <Route
            path="/"
            element={
              <PublicRoute>
                <Home />
              </PublicRoute>
            }
          />
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicRoute>
                <Register />
              </PublicRoute>
            }
          />

          {/* Admin routes */}
          <Route
            path="/admin/*"
            element={
              <RequireAuth roles={["ROLE_ADMIN"]}>
                <AdminDashboard />
              </RequireAuth>
            }
          >
            <Route index element={<Navigate to="cars" replace />} />
            <Route path="cars" element={<CarList />} />
            <Route path="cars/add" element={<AddCar />} />
            <Route path="cars/edit/:id" element={<AddCar />} />
            <Route path="bookings" element={<Booking />} />
          </Route>

          {/* Redirect old /dashboard to /user */}
          <Route path="/dashboard" element={<Navigate to="/user" replace />} />

          {/* User routes */}
          <Route
            path="/user/*"
            element={
              <RequireAuth roles={["ROLE_USER"]}>
                <UserDashboard />
              </RequireAuth>
            }
          >
            <Route index element={<Navigate to="cars" replace />} />
            <Route path="cars" element={<CarList />} />
            <Route path="bookings" element={<Booking />} />
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
