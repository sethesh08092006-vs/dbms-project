const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function initDb() {
  const host = process.env.DB_HOST || 'localhost';
  const user = process.env.DB_USER || 'root';
  const password = process.env.DB_PASSWORD || '';
  const database = process.env.DB_NAME || 'customer_service_portal';

  // 1) Ensure database exists
  const bootstrapConn = await mysql.createConnection({ host, user, password });
  await bootstrapConn.query(`CREATE DATABASE IF NOT EXISTS \`${database}\``);
  await bootstrapConn.end();

  // 2) Ensure tables exist
  const conn = await mysql.createConnection({ host, user, password, database });

  async function ensureColumn(columnName, definitionSql) {
    const [rows] = await conn.query(
      `SELECT COLUMN_NAME
       FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'service_requests' AND COLUMN_NAME = ?`,
      [database, columnName]
    );

    if (rows.length === 0) {
      await conn.query(`ALTER TABLE service_requests ADD COLUMN ${definitionSql}`);
    }
  }

  await conn.query(`
    CREATE TABLE IF NOT EXISTS customers (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS admins (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(100) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS service_requests (
      id INT AUTO_INCREMENT PRIMARY KEY,
      customer_id INT NOT NULL,
      subject VARCHAR(255) NOT NULL,
      description TEXT NOT NULL,
      car_name VARCHAR(255) NULL,
      car_number VARCHAR(100) NULL,
      service_booking_date DATE NULL,
      service_amount DECIMAL(10,2) NULL,
      status ENUM('Open','In Progress','Resolved','Closed') DEFAULT 'Open',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
    )
  `);

  await ensureColumn('car_name', 'car_name VARCHAR(255) NULL');
  await ensureColumn('car_number', 'car_number VARCHAR(100) NULL');
  await ensureColumn('service_booking_date', 'service_booking_date DATE NULL');
  await ensureColumn('service_amount', 'service_amount DECIMAL(10,2) NULL');

  // 3) Seed default admin if missing
  const [admins] = await conn.query('SELECT id FROM admins WHERE username = ? LIMIT 1', ['admin']);
  if (!admins.length) {
    const hash = await bcrypt.hash('admin123', 10);
    await conn.query('INSERT INTO admins (username, password_hash) VALUES (?, ?)', ['admin', hash]);
  }

  await conn.end();
}

module.exports = initDb;

