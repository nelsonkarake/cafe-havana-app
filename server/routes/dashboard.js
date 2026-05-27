const express = require('express');
const db = require('../database');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, (req, res) => {
  const today = new Date().toISOString().slice(0, 10);

  const currentGuests = db.prepare(
    'SELECT * FROM guests WHERE checkout_date >= ? ORDER BY checkin_date DESC'
  ).all(today);

  const recentCheckIns = db.prepare(
    'SELECT * FROM guests ORDER BY created_at DESC LIMIT 10'
  ).all();

  const totalRevenue = db.prepare(
    'SELECT COALESCE(SUM(amount_paid), 0) as total FROM guests'
  ).get().total;

  const totalBookings = db.prepare(
    'SELECT COUNT(*) as count FROM guests'
  ).get().count;

  const allGuests = db.prepare('SELECT checkin_date, checkout_date FROM guests').all();
  let totalNights = 0;
  allGuests.forEach(g => {
    const n = Math.max(0, Math.round((new Date(g.checkout_date) - new Date(g.checkin_date)) / 86400000));
    totalNights += n;
  });

  const revenueByMonth = db.prepare(`
    SELECT
      strftime('%Y-%m', checkin_date) as month,
      SUM(amount_paid) as revenue,
      COUNT(*) as bookings,
      SUM(CAST(julianday(checkout_date) - julianday(checkin_date) AS INTEGER)) as nights
    FROM guests
    WHERE checkin_date >= date('now', '-12 months')
    GROUP BY strftime('%Y-%m', checkin_date)
    ORDER BY month ASC
  `).all();

  res.json({ currentGuests, recentCheckIns, totalRevenue, totalNights, totalBookings, revenueByMonth });
});

module.exports = router;
