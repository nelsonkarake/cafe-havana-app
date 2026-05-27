const initSqlJs = require('sql.js');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'cafe-havana.db');
let realDb = null;

function saveDb(sqlDb) {
  const data = sqlDb.export();
  fs.writeFileSync(dbPath, Buffer.from(data));
}

function wrapDb(sqlDb) {
  return {
    prepare(sql) {
      return {
        all(...args) {
          const stmt = sqlDb.prepare(sql);
          if (args.length > 0) stmt.bind(args);
          const rows = [];
          while (stmt.step()) rows.push(stmt.getAsObject());
          stmt.free();
          return rows;
        },
        get(...args) {
          const stmt = sqlDb.prepare(sql);
          if (args.length > 0) stmt.bind(args);
          let row = undefined;
          if (stmt.step()) row = stmt.getAsObject();
          stmt.free();
          return row;
        },
        run(...args) {
          const stmt = sqlDb.prepare(sql);
          stmt.run(args.length > 0 ? args : []);
          stmt.free();
          const res = sqlDb.exec('SELECT last_insert_rowid()');
          const lastInsertRowid = res[0].values[0][0];
          saveDb(sqlDb);
          return { lastInsertRowid };
        }
      };
    },
    exec(sql) {
      sqlDb.exec(sql);
      saveDb(sqlDb);
    },
    pragma() {}
  };
}

async function init() {
  const SQL = await initSqlJs();
  let sqlDb;

  if (fs.existsSync(dbPath)) {
    const fileBuffer = fs.readFileSync(dbPath);
    sqlDb = new SQL.Database(fileBuffer);
  } else {
    sqlDb = new SQL.Database();
  }

  sqlDb.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('director', 'cashier'))
    );

    CREATE TABLE IF NOT EXISTS guests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guest_name TEXT NOT NULL,
      telephone TEXT NOT NULL,
      checkin_date TEXT NOT NULL,
      checkout_date TEXT NOT NULL,
      rate_per_night REAL NOT NULL DEFAULT 0,
      amount_paid REAL NOT NULL DEFAULT 0,
      payment_method TEXT NOT NULL,
      notes TEXT DEFAULT '',
      staff_name TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  const directorCheck = sqlDb.exec("SELECT id FROM users WHERE username = 'director'");
  if (!directorCheck.length || !directorCheck[0].values.length) {
    const s1 = sqlDb.prepare('INSERT INTO users (username, password, name, role) VALUES (?, ?, ?, ?)');
    s1.run(['director', bcrypt.hashSync('director123', 10), 'Director Admin', 'director']);
    s1.free();
    const s2 = sqlDb.prepare('INSERT INTO users (username, password, name, role) VALUES (?, ?, ?, ?)');
    s2.run(['cashier', bcrypt.hashSync('cashier123', 10), 'Front Desk Cashier', 'cashier']);
    s2.free();
    console.log('Default users seeded: director / cashier');
  }

  saveDb(sqlDb);
  realDb = wrapDb(sqlDb);
  return realDb;
}

// Proxy so routes can import `db` without changes — realDb is set before any request arrives
const db = new Proxy({}, {
  get(target, prop) {
    if (prop === 'init') return init;
    const val = realDb[prop];
    return typeof val === 'function' ? val.bind(realDb) : val;
  }
});

module.exports = db;
