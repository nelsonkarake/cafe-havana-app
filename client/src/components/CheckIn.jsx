import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../App';
import { calcNights, formatCurrency } from '../utils';

const today = () => new Date().toISOString().slice(0, 10);

const emptyForm = {
  guest_name: '',
  telephone: '',
  checkin_date: today(),
  checkout_date: '',
  rate_per_night: '',
  amount_paid: '',
  payment_method: 'CASH',
  notes: '',
};

export default function CheckIn() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const nights = form.checkin_date && form.checkout_date
    ? calcNights(form.checkin_date, form.checkout_date)
    : 0;

  const totalAmount = nights * (parseFloat(form.rate_per_night) || 0);

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (nights <= 0) {
      setError('Check-out date must be after check-in date.');
      return;
    }

    setLoading(true);
    try {
      const guest = await api.createGuest(form);
      setSuccess(`Check-in recorded for ${guest.guest_name}. Record ID: #${guest.id}`);
      setForm({ ...emptyForm, checkin_date: today() });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page page-narrow">
      <h1 className="page-title">New Guest Check-In</h1>

      {error && <div className="alert alert-error">{error}</div>}
      {success && (
        <div className="alert alert-success">
          {success}
          <div style={{ marginTop: '8px' }}>
            <button className="btn btn-sm btn-outline" onClick={() => navigate('/history')}>View History</button>
          </div>
        </div>
      )}

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Guest Name *</label>
              <input type="text" value={form.guest_name} onChange={set('guest_name')} placeholder="Full name" required />
            </div>

            <div className="form-group">
              <label>Telephone *</label>
              <input type="tel" value={form.telephone} onChange={set('telephone')} placeholder="Phone number" required />
            </div>

            <div className="form-group">
              <label>Check-in Date *</label>
              <input type="date" value={form.checkin_date} onChange={set('checkin_date')} required />
            </div>

            <div className="form-group">
              <label>Check-out Date *</label>
              <input type="date" value={form.checkout_date} onChange={set('checkout_date')} required />
            </div>

            <div className="form-group">
              <label>Rate per Night</label>
              <input type="number" value={form.rate_per_night} onChange={set('rate_per_night')} placeholder="0.00" min="0" step="0.01" />
            </div>

            <div className="form-group">
              <label>Amount Paid</label>
              <input type="number" value={form.amount_paid} onChange={set('amount_paid')} placeholder="0.00" min="0" step="0.01" />
            </div>

            <div className="form-group">
              <label>Payment Method *</label>
              <select value={form.payment_method} onChange={set('payment_method')} required>
                <option>CASH</option>
                <option>MTN MOMO</option>
                <option>AIRTELPAY</option>
                <option>VISA</option>
              </select>
            </div>

            <div className="form-group">
              <label>Staff Name</label>
              <input type="text" value={user?.name || ''} disabled className="input-disabled" />
            </div>

            <div className="form-group form-group-full">
              <label>Notes</label>
              <textarea value={form.notes} onChange={set('notes')} placeholder="Any additional notes..." rows={3} />
            </div>
          </div>

          {nights > 0 && (
            <div className="summary-box">
              <div className="summary-row">
                <span>Nights:</span><strong>{nights}</strong>
              </div>
              <div className="summary-row">
                <span>Rate per night:</span><strong>{formatCurrency(parseFloat(form.rate_per_night) || 0)}</strong>
              </div>
              <div className="summary-row summary-total">
                <span>Total amount:</span><strong>{formatCurrency(totalAmount)}</strong>
              </div>
            </div>
          )}

          <div className="form-actions">
            <button type="button" className="btn btn-outline" onClick={() => setForm({ ...emptyForm, checkin_date: today() })}>
              Clear
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : 'Save Check-In'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
