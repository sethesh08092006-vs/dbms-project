USE aathis;

INSERT INTO admins (username, password_hash)
VALUES (
  'admin',
  -- bcrypt hash for password: admin123
  '$2a$10$6YPKfUxDHCXuAGWn5Ybx9eWXaV0CPG3sSPrBRD1k7ncJZe39ZxqVC'
);

