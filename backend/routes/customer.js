const express = require('express');
const pool = require('../models/db');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// Create new service request
router.post('/requests', authenticateToken, requireRole('customer'), async (req, res) => {
  const { subject, description, carName, carNumber, bookingDate } = req.body;
  if (!subject || !description || !carName || !carNumber || !bookingDate) {
    return res.status(400).json({ message: 'Subject, description, car name, car number, and booking date are required' });
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO service_requests
        (customer_id, subject, description, car_name, car_number, service_booking_date, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, subject, description, carName, carNumber, bookingDate, 'Open']
    );
    res.status(201).json({ id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all requests for logged-in customer
router.get('/requests', authenticateToken, requireRole('customer'), async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, subject, description, car_name, car_number, service_booking_date, service_amount,
              status, created_at, updated_at
       FROM service_requests
       WHERE customer_id = ?
       ORDER BY created_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single request status
router.get('/requests/:id', authenticateToken, requireRole('customer'), async (req, res) => {
  const requestId = req.params.id;
  try {
    const [rows] = await pool.query(
      `SELECT id, subject, description, car_name, car_number, service_booking_date, service_amount,
              status, created_at, updated_at
       FROM service_requests
       WHERE id = ? AND customer_id = ?`,
      [requestId, req.user.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Request not found' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

