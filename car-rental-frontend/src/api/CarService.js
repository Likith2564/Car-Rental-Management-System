// src/services/CarService.js

const BASE_URL = "http://localhost:8084/api/cars";

export const getAllCars = async () => {
  const response = await fetch(BASE_URL);
  if (!response.ok) {
    throw new Error("Failed to fetch cars");
  }
  return await response.json();
};

export const getCarById = async (id) => {
  const response = await fetch(`${BASE_URL}/${id}`);
  if (!response.ok) {
    throw new Error("Failed to fetch car details");
  }
  return await response.json();
};

export const createCar = async (carData) => {
  const token = localStorage.getItem("token");
  const response = await fetch(`${BASE_URL}/add`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(carData),
  });
  if (!response.ok) {
    throw new Error("Failed to create car");
  }
  return await response.json();
};

export const updateCar = async (id, carData) => {
  const token = localStorage.getItem("token");
  const response = await fetch(`${BASE_URL}/update/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(carData),
  });
  if (!response.ok) {
    throw new Error("Failed to update car");
  }
  return await response.json();
};

export const deleteCar = async (id) => {
  const token = localStorage.getItem("token");
  const response = await fetch(`${BASE_URL}/delete/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!response.ok) {
    throw new Error("Failed to delete car");
  }
  return await response.text();
};
