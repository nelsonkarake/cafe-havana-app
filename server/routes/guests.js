const express = require('express');
const db = require('../database');
const { authenticate, requireDirector } = require('../middleware/auth');

const router = express.Router();

router.get('/export/csv', authenticate, requireDirector, (req, res) => {
  const guests = db.prepare('SELECT * FROM guests ORDER BY created_at DESC').all();

  const headers = ['ID','Guest Name','Telephone','Check-in Date','Check-out Date','Nights','Rate/Night','Amount Paid','Total Amount','Payment Method','Notes','Staff','Created At'];
  const rows = guests.map(g => {
    const nights = Math.max(0, Math.round((new Date(g.checkout_date) - new Date(g.checkin_date)) / 86400000));
    const total = nights * g.rate_per_night;
    return [g.id, g.guest_name, g.telephone, g.checkin_date, g.checkout_date, nights, g.rate_per_night, g.amount_paid, total, g.payment_method, g.notes || '', g.staff_name, g.created_at];
  });

  const csv = [headers, ...rows]
    .map(row => row.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="guests-${new Date().toISOString().slice(0,10)}.csv"`);
  res.send(csv);
});

router.get('/', authenticate, (req, res) => {
  const { search, phone, payment_method, date_from, date_to } = req.query;
  let query = 'SELECT * FROM guests WHERE 1=1';
  const params = [];

  if (search) { query += ' AND guest_name LIKE ?'; params.push(`%${search}%`); }
  if (phone) { query += ' AND telephone LIKE ?'; params.push(`%${phone}%`); }
  if (payment_method) { query += ' AND payment_method = ?'; params.push(payment_method); }
  if (date_from) { query += ' AND checkin_date >= ?'; params.push(date_from); }
  if (date_to) { query += ' AND checkin_date <= ?'; params.push(date_to); }

  query += ' ORDER BY created_at DESC';
  res.json(db.prepare(query).all(...params));
});

router.get('/:id', authenticate, (req, res) => {
  const guest = db.prepare('SELECT * FROM guests WHERE id = ?').get(req.params.id);
  if (!guest) return res.status(404).json({ error: 'Guest not found' });
  res.json(guest);
});

router.post('/', authenticate, (req, res) => {
  const { guest_name, telephone, checkin_date, checkout_date, rate_per_night, amount_paid, payment_method, notes } = req.body;

  if (!guest_name || !telephone || !checkin_date || !checkout_date || !payment_method) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const now = new Date();
  const created_at = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')} ${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}:${String(now.getSeconds()).padStart(2,'0')}`;

  const result = db.prepare(`
    INSERT INTO guests (guest_name, telephone, checkin_date, checkout_date, rate_per_night, amount_paid, payment_method, notes, staff_name, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(guest_name, telephone, checkin_date, checkout_date, Number(rate_per_night) || 0, Number(amount_paid) || 0, payment_method, notes || '', req.user.name, created_at);

  res.status(201).json(db.prepare('SELECT * FROM guests WHERE id = ?').get(result.lastInsertRowid));
});

router.put('/:id', authenticate, requireDirector, (req, res) => {
  const existing = db.prepare('SELECT * FROM guests WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Guest not found' });

  const { guest_name, telephone, checkin_date, checkout_date, rate_per_night, amount_paid, payment_method, notes } = req.body;

  db.prepare(`
    UPDATE guests SET
      guest_name = ?, telephone = ?, checkin_date = ?, checkout_date = ?,
      rate_per_night = ?, amount_paid = ?, payment_method = ?, notes = ?
    WHERE id = ?
  `).run(
    guest_name ?? existing.guest_name,
    telephone ?? existing.telephone,
    checkin_date ?? existing.checkin_date,
    checkout_date ?? existing.checkout_date,
    rate_per_night !== undefined ? Number(rate_per_night) : existing.rate_per_night,
    amount_paid !== undefined ? Number(amount_paid) : existing.amount_paid,
    payment_method ?? existing.payment_method,
    notes !== undefined ? notes : existing.notes,
    req.params.id
  );

  res.json(db.prepare('SELECT * FROM guests WHERE id = ?').get(req.params.id));
});

router.delete('/:id', authenticate, requireDirector, (req, res) => {
  const existing = db.prepare('SELECT * FROM guests WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Guest not found' });
  db.prepare('DELETE FROM guests WHERE id = ?').run(req.params.id);
  res.json({ message: 'Record deleted' });
});

module.exports = router;
