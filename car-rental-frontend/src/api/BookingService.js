const API_BASE = "http://localhost:8084/api/bookings";

export async function createBooking(payload, token) {
  const res = await fetch(`${API_BASE}/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    let errBody;
    try { errBody = await res.json(); } catch (e) { /* ignore */ }
    const msg = (errBody && (errBody.message || errBody.error)) || `Booking failed (${res.status})`;
    throw new Error(msg);
  }
  return res.json();
}

// Get bookings for a specific user
export async function getBookingsByUserId(userId, token) {
  const res = await fetch(`${API_BASE}/user/${userId}`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) {
    let errBody;
    try { errBody = await res.json(); } catch (e) { /* ignore */ }
    const msg = (errBody && (errBody.message || errBody.error)) || `Failed to fetch bookings (${res.status})`;
    throw new Error(msg);
  }
  return res.json();
}

// Cancel a booking by ID
export async function cancelBooking(id, token) {
  const res = await fetch(`${API_BASE}/cancel/${id}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    let errBody;
    try {
      errBody = await res.json();
    } catch {
      // ignore if response not JSON
    }
    const msg = (errBody && (errBody.message || errBody.error)) || `Cancel failed (${res.status})`;
    throw new Error(msg);
  }

  // Backend returns plain text, so read as text instead of json
  return await res.text();
}

// Fetch all bookings (admin)
export async function getAllBookings(token) {
  const res = await fetch(`${API_BASE}`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) {
    let errBody;
    try { errBody = await res.json(); } catch (e) { /* ignore */ }
    const msg = (errBody && (errBody.message || errBody.error)) || `Failed to fetch all bookings (${res.status})`;
    throw new Error(msg);
  }
  return res.json();
}

// Confirm a booking by ID (admin)
export async function confirmBooking(id, token) {
  const res = await fetch(`${API_BASE}/confirm/${id}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    let errBody;
    try { errBody = await res.json(); } catch { /* ignore */ }
    const msg = (errBody && (errBody.message || errBody.error)) || `Confirm failed (${res.status})`;
    throw new Error(msg);
  }

  return await res.text();
}
