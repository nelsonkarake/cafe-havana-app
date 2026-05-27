import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../App';
import { calcNights, formatCurrency, formatDate, formatDateTime } from '../utils';

export default function GuestHistory() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isDirector = user?.role === 'director';

  const [guests, setGuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ search: '', phone: '', payment_method: '', date_from: '', date_to: '' });
  const [deleteId, setDeleteId] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    api.getGuests(filters)
      .then(setGuests)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const setFilter = (field) => (e) => setFilters(f => ({ ...f, [field]: e.target.value }));

  const clearFilters = () => setFilters({ search: '', phone: '', payment_method: '', date_from: '', date_to: '' });

  const startDelete = (id) => {
    setDeleteId(id);
    setDeleteConfirm(false);
  };

  const confirmDelete = async () => {
    if (!deleteConfirm) {
      setDeleteConfirm(true);
      return;
    }
    setDeleteLoading(true);
    try {
      await api.deleteGuest(deleteId);
      setDeleteId(null);
      setDeleteConfirm(false);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleExport = async () => {
    setExportLoading(true);
    try {
      await api.exportCsv();
    } catch (err) {
      setError(err.message);
    } finally {
      setExportLoading(false);
    }
  };

  const activeFilters = Object.values(filters).some(v => v !== '');

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Guest History</h1>
        {isDirector && (
          <button className="btn btn-outline" onClick={handleExport} disabled={exportLoading}>
            {exportLoading ? 'Exporting...' : 'Export CSV'}
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card filter-card">
        <div className="filter-grid">
          <div className="form-group">
            <label>Search by Name</label>
            <input type="text" value={filters.search} onChange={setFilter('search')} placeholder="Guest name..." />
          </div>
          <div className="form-group">
            <label>Phone</label>
            <input type="text" value={filters.phone} onChange={setFilter('phone')} placeholder="Phone number..." />
          </div>
          <div className="form-group">
            <label>Payment Method</label>
            <select value={filters.payment_method} onChange={setFilter('payment_method')}>
              <option value="">All</option>
              <option>CASH</option>
              <option>MTN MOMO</option>
              <option>AIRTELPAY</option>
              <option>VISA</option>
            </select>
          </div>
          <div className="form-group">
            <label>Check-in From</label>
            <input type="date" value={filters.date_from} onChange={setFilter('date_from')} />
          </div>
          <div className="form-group">
            <label>Check-in To</label>
            <input type="date" value={filters.date_to} onChange={setFilter('date_to')} />
          </div>
          {activeFilters && (
            <div className="form-group filter-clear">
              <button className="btn btn-outline btn-sm" onClick={clearFilters}>Clear Filters</button>
            </div>
          )}
        </div>
      </div>

      <div className="results-count">
        {loading ? 'Loading...' : `${guests.length} record${guests.length !== 1 ? 's' : ''} found`}
      </div>

      {!loading && guests.length === 0 ? (
        <p className="empty-state">No guest records found.</p>
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Guest Name</th>
                <th>Phone</th>
                <th>Check-in</th>
                <th>Check-out</th>
                <th>Nights</th>
                <th>Rate</th>
                <th>Total</th>
                <th>Paid</th>
                <th>Payment</th>
                <th>Staff</th>
                <th>Recorded</th>
                {isDirector && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {guests.map(g => {
                const nights = calcNights(g.checkin_date, g.checkout_date);
                const total = nights * g.rate_per_night;
                return (
                  <tr key={g.id} className={deleteId === g.id ? 'row-deleting' : ''}>
                    <td className="td-id">{g.id}</td>
                    <td><strong>{g.guest_name}</strong></td>
                    <td>{g.telephone}</td>
                    <td>{formatDate(g.checkin_date)}</td>
                    <td>{formatDate(g.checkout_date)}</td>
                    <td>{nights}</td>
                    <td>{formatCurrency(g.rate_per_night)}</td>
                    <td>{formatCurrency(total)}</td>
                    <td>{formatCurrency(g.amount_paid)}</td>
                    <td><span className="payment-badge">{g.payment_method}</span></td>
                    <td>{g.staff_name}</td>
                    <td className="td-small">{formatDateTime(g.created_at)}</td>
                    {isDirector && (
                      <td className="td-actions">
                        <button
                          className="btn btn-sm btn-outline"
                          onClick={() => navigate(`/guests/${g.id}/edit`)}
                        >
                          Edit
                        </button>
                        {deleteId === g.id ? (
                          <div className="delete-confirm">
                            {!deleteConfirm ? (
                              <>
                                <span className="delete-warning">Are you sure?</span>
                                <button className="btn btn-sm btn-danger" onClick={confirmDelete} disabled={deleteLoading}>Yes, Delete</button>
                                <button className="btn btn-sm btn-outline" onClick={() => setDeleteId(null)}>Cancel</button>
                              </>
                            ) : (
                              <>
                                <span className="delete-warning">This cannot be undone!</span>
                                <button className="btn btn-sm btn-danger" onClick={confirmDelete} disabled={deleteLoading}>
                                  {deleteLoading ? 'Deleting...' : 'Confirm Delete'}
                                </button>
                                <button className="btn btn-sm btn-outline" onClick={() => { setDeleteId(null); setDeleteConfirm(false); }}>Cancel</button>
                              </>
                            )}
                          </div>
                        ) : (
                          <button className="btn btn-sm btn-danger-outline" onClick={() => startDelete(g.id)}>
                            Delete
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
