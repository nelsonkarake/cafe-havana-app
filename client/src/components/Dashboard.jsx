import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { calcNights, formatCurrency, formatDate } from '../utils';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getDashboard()
      .then(setData)
      .catch(err => setError(err.message));
  }, []);

  if (error) return <div className="alert alert-error">{error}</div>;
  if (!data) return <div className="loading">Loading dashboard...</div>;

  const maxRevenue = Math.max(...data.revenueByMonth.map(m => m.revenue), 1);

  return (
    <div className="page">
      <h1 className="page-title">Dashboard</h1>

      <div className="stats-grid">
        <StatCard label="Currently Checked In" value={data.currentGuests.length} icon="🛏️" color="blue" />
        <StatCard label="Total Revenue" value={formatCurrency(data.totalRevenue)} icon="💰" color="green" />
        <StatCard label="Total Nights Sold" value={data.totalNights.toLocaleString()} icon="🌙" color="purple" />
        <StatCard label="Total Bookings" value={data.totalBookings.toLocaleString()} icon="📋" color="amber" />
      </div>

      <div className="section">
        <h2 className="section-title">Currently Checked In ({data.currentGuests.length})</h2>
        {data.currentGuests.length === 0 ? (
          <p className="empty-state">No guests currently checked in.</p>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Guest</th>
                  <th>Phone</th>
                  <th>Check-in</th>
                  <th>Check-out</th>
                  <th>Nights</th>
                  <th>Rate</th>
                  <th>Paid</th>
                </tr>
              </thead>
              <tbody>
                {data.currentGuests.map(g => (
                  <tr key={g.id}>
                    <td><strong>{g.guest_name}</strong></td>
                    <td>{g.telephone}</td>
                    <td>{formatDate(g.checkin_date)}</td>
                    <td>{formatDate(g.checkout_date)}</td>
                    <td>{calcNights(g.checkin_date, g.checkout_date)}</td>
                    <td>{formatCurrency(g.rate_per_night)}</td>
                    <td>{formatCurrency(g.amount_paid)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="two-col">
        <div className="section">
          <h2 className="section-title">Revenue by Month</h2>
          {data.revenueByMonth.length === 0 ? (
            <p className="empty-state">No data yet.</p>
          ) : (
            <div className="chart">
              {data.revenueByMonth.map(m => (
                <div key={m.month} className="chart-row">
                  <span className="chart-label">{m.month}</span>
                  <div className="chart-bar-wrap">
                    <div
                      className="chart-bar"
                      style={{ width: `${(m.revenue / maxRevenue) * 100}%` }}
                    />
                  </div>
                  <span className="chart-value">{formatCurrency(m.revenue)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="section">
          <h2 className="section-title">Recent Check-Ins</h2>
          {data.recentCheckIns.length === 0 ? (
            <p className="empty-state">No check-ins yet.</p>
          ) : (
            <div className="recent-list">
              {data.recentCheckIns.map(g => (
                <div key={g.id} className="recent-item">
                  <div className="recent-name">{g.guest_name}</div>
                  <div className="recent-meta">
                    {formatDate(g.checkin_date)} → {formatDate(g.checkout_date)} &nbsp;·&nbsp; {g.payment_method}
                  </div>
                  <div className="recent-amount">{formatCurrency(g.amount_paid)}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, color }) {
  return (
    <div className={`stat-card stat-${color}`}>
      <span className="stat-icon">{icon}</span>
      <div>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
}
