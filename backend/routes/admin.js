const express = require('express');
const pool = require('../models/db');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// Get all service requests
router.get('/requests', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT sr.id, sr.subject, sr.description, sr.car_name, sr.car_number, sr.service_booking_date,
              sr.service_amount, sr.status, sr.created_at, sr.updated_at,
              c.name AS customer_name, c.email AS customer_email
       FROM service_requests sr
       JOIN customers c ON sr.customer_id = c.id
       ORDER BY sr.created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update request status
router.put('/requests/:id/status', authenticateToken, requireRole('admin'), async (req, res) => {
  const requestId = req.params.id;
  const { status } = req.body;
  const allowedStatuses = ['Open', 'In Progress', 'Resolved', 'Closed'];

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ message: 'Invalid status value' });
  }

  try {
    const [result] = await pool.query(
      'UPDATE service_requests SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [status, requestId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Request not found' });
    }

    res.json({ message: 'Status updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/requests/:id/amount', authenticateToken, requireRole('admin'), async (req, res) => {
  const requestId = req.params.id;
  const amount = Number(req.body.amount);

  if (Number.isNaN(amount) || amount < 0) {
    return res.status(400).json({ message: 'Amount must be a valid non-negative number' });
  }

  try {
    const [result] = await pool.query(
      'UPDATE service_requests SET service_amount = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [amount, requestId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Request not found' });
    }

    res.json({ message: 'Service amount updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

