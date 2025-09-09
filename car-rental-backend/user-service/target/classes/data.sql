-- Admin user insertion
-- Password: admin123
INSERT INTO users (name, email, password, phone, role, created_at)
VALUES (
  'Admin User',
  'admin@example.com',
  '$2a$10$AOWW0PlhM7V6cG4yFm23O.0UVNQ49R8v0IGjVZWh2px1/zTaW1tNq',  -- BCrypt hash of 'admin123'
  '9999999999',
  'ADMIN',
  NOW()
);
