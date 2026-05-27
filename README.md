# Cafe Havana – Guest Check-In System

A full-stack guest check-in management system for Cafe Havana Furnished Apartments.

## Quick Start

```bash
npm install
npm start
```

Then open **http://localhost:3000** in your browser.

## Default Login Credentials

| Role     | Username   | Password     |
|----------|------------|--------------|
| Director | `director` | `director123` |
| Cashier  | `cashier`  | `cashier123`  |

## Features

### Roles
- **Director** – Full access: view, add, edit, delete, export CSV
- **Cashier** – Can add new check-ins and view records only

### Check-In Form
- Guest name, telephone, check-in / check-out dates (past dates allowed)
- Rate per night, amount paid, payment method
- Notes field
- Staff name auto-filled from logged-in user
- Nights and total amount calculated automatically

### Guest History
- Searchable table: by name, phone, date range, payment method
- Auto-calculated nights and total amount per stay
- Edit and delete (Director only) with two-step confirmation
- Export to CSV (Director only)

### Dashboard
- Live count of currently checked-in guests
- Total revenue, total nights sold, total bookings
- Revenue by month (bar chart, last 12 months)
- Recent check-ins list

## Tech Stack

| Layer    | Technology                 |
|----------|----------------------------|
| Frontend | React 18 + React Router 6  |
| Backend  | Node.js + Express          |
| Database | SQLite (via better-sqlite3)|
| Build    | Vite                       |

## Data Persistence

All data is stored in `server/data/cafe-havana.db` (SQLite file). Records persist permanently across restarts.

## Project Structure

```
cafe-havana-app/
├── package.json          # Root – runs both server and client
├── server/
│   ├── index.js          # Express app (port 3001)
│   ├── database.js       # SQLite setup + seed users
│   ├── middleware/
│   │   └── auth.js       # JWT authentication
│   └── routes/
│       ├── auth.js       # Login endpoint
│       ├── guests.js     # Guest CRUD + CSV export
│       └── dashboard.js  # Dashboard stats
└── client/
    ├── vite.config.js    # Vite + proxy to backend
    └── src/
        ├── App.jsx       # Routing + auth context
        ├── api.js        # API client
        ├── utils.js      # Date/currency helpers
        ├── components/
        │   ├── Login.jsx
        │   ├── Navbar.jsx
        │   ├── Dashboard.jsx
        │   ├── CheckIn.jsx
        │   ├── GuestHistory.jsx
        │   └── EditGuest.jsx
        └── styles/
            └── main.css
```

## Requirements

- Node.js 18 or later
- npm 8 or later

## Ports

- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
