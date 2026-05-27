import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { calcNights, formatCurrency } from '../utils';

export default function EditGuest() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState('');

  useEffect(() => {
    api.getGuest(id)
      .then(g => setForm({
        guest_name: g.guest_name,
        telephone: g.telephone,
        checkin_date: g.checkin_date,
        checkout_date: g.checkout_date,
        rate_per_night: String(g.rate_per_night),
        amount_paid: String(g.amount_paid),
        payment_method: g.payment_method,
        notes: g.notes || '',
        staff_name: g.staff_name,
      }))
      .catch(err => setFetchError(err.message));
  }, [id]);

  if (fetchError) return <div className="page"><div className="alert alert-error">{fetchError}</div></div>;
  if (!form) return <div className="loading">Loading...</div>;

  const nights = calcNights(form.checkin_date, form.checkout_date);
  const totalAmount = nights * (parseFloat(form.rate_per_night) || 0);

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (nights <= 0) { setError('Check-out must be after check-in.'); return; }
    setLoading(true);
    try {
      await api.updateGuest(id, form);
      navigate('/history');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page page-narrow">
      <div className="page-header">
        <h1 className="page-title">Edit Guest Record #{id}</h1>
        <button className="btn btn-outline" onClick={() => navigate('/history')}>Back</button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Guest Name *</label>
              <input type="text" value={form.guest_name} onChange={set('guest_name')} required />
            </div>
            <div className="form-group">
              <label>Telephone *</label>
              <input type="tel" value={form.telephone} onChange={set('telephone')} required />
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
              <input type="number" value={form.rate_per_night} onChange={set('rate_per_night')} min="0" step="0.01" />
            </div>
            <div className="form-group">
              <label>Amount Paid</label>
              <input type="number" value={form.amount_paid} onChange={set('amount_paid')} min="0" step="0.01" />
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
              <input type="text" value={form.staff_name} disabled className="input-disabled" />
            </div>
            <div className="form-group form-group-full">
              <label>Notes</label>
              <textarea value={form.notes} onChange={set('notes')} rows={3} />
            </div>
          </div>

          {nights > 0 && (
            <div className="summary-box">
              <div className="summary-row">
                <span>Nights:</span><strong>{nights}</strong>
              </div>
              <div className="summary-row summary-total">
                <span>Total amount:</span><strong>{formatCurrency(totalAmount)}</strong>
              </div>
            </div>
          )}

          <div className="form-actions">
            <button type="button" className="btn btn-outline" onClick={() => navigate('/history')}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
