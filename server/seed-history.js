const db = require('./database');

// Records 1–14 were inserted in the first run (2026-05-26).
// Records 15–26 inserted in the second run (2026-05-26). Add future batches below.
const records = [
  { checkin_date: '2026-04-03', checkout_date: '2026-04-05', guest_name: 'Gilbert Odeke',       telephone: 'N/A', rate_per_night:  82645, amount_paid: 165290, payment_method: 'VISA'      },
  { checkin_date: '2026-03-30', checkout_date: '2026-03-31', guest_name: 'Idris Uddin Abdulnabi', telephone: 'N/A', rate_per_night:  70000, amount_paid:  70000, payment_method: 'CASH'      },
  { checkin_date: '2026-03-27', checkout_date: '2026-03-29', guest_name: 'Not recorded',      telephone: 'N/A', rate_per_night:  70000, amount_paid: 140000, payment_method: 'CASH'      },
  { checkin_date: '2026-03-24', checkout_date: '2026-03-25', guest_name: 'Not recorded',      telephone: 'N/A', rate_per_night:  70000, amount_paid:  70000, payment_method: 'MTN MOMO'  },
  { checkin_date: '2026-03-22', checkout_date: '2026-03-23', guest_name: 'Not recorded',      telephone: 'N/A', rate_per_night:  70000, amount_paid:  70000, payment_method: 'MTN MOMO'  },
  { checkin_date: '2026-03-21', checkout_date: '2026-03-22', guest_name: 'Not recorded',      telephone: 'N/A', rate_per_night:  80000, amount_paid:  80000, payment_method: 'CASH'      },
  { checkin_date: '2026-03-18', checkout_date: '2026-03-19', guest_name: 'Not recorded',      telephone: 'N/A', rate_per_night:  90000, amount_paid:  90000, payment_method: 'CASH'      },
  { checkin_date: '2026-03-14', checkout_date: '2026-03-16', guest_name: 'Julius Mwesigwa',   telephone: 'N/A', rate_per_night:  70000, amount_paid: 140000, payment_method: 'CASH'      },
  { checkin_date: '2026-03-08', checkout_date: '2026-03-14', guest_name: 'Adrian',            telephone: 'N/A', rate_per_night: 107500, amount_paid: 645000, payment_method: 'VISA'      },
  { checkin_date: '2026-03-07', checkout_date: '2026-03-08', guest_name: 'Abdual',            telephone: 'N/A', rate_per_night: 100000, amount_paid: 100000, payment_method: 'CASH'      },
  { checkin_date: '2026-02-27', checkout_date: '2026-02-28', guest_name: 'Nashim Kaija',      telephone: 'N/A', rate_per_night: 150000, amount_paid: 150000, payment_method: 'CASH'      },
  { checkin_date: '2026-02-21', checkout_date: '2026-02-22', guest_name: 'Not recorded',      telephone: 'N/A', rate_per_night: 150000, amount_paid: 150000, payment_method: 'CASH'      },
  { checkin_date: '2026-02-14', checkout_date: '2026-02-15', guest_name: 'Not recorded',      telephone: 'N/A', rate_per_night: 150000, amount_paid: 150000, payment_method: 'CASH', staff: 'Management' },
];

async function seed() {
  await db.init();

  const stmt = db.prepare(`
    INSERT INTO guests (guest_name, telephone, checkin_date, checkout_date, rate_per_night, amount_paid, payment_method, notes, staff_name, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const r of records) {
    stmt.run(
      r.guest_name,
      r.telephone,
      r.checkin_date,
      r.checkout_date,
      r.rate_per_night,
      r.amount_paid,
      r.payment_method,
      '',
      r.staff || 'Historical Import',
      r.checkin_date + ' 00:00:00'
    );
  }

  console.log(`Inserted ${records.length} historical records.`);
}

seed().catch(err => { console.error(err); process.exit(1); });
