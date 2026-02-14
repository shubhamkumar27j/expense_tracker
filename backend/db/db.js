const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, 'expense_tracker.db');

let db = null;

function getDB() {
  if (!db) {
    db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('Error opening database:', err);
      } else {
        console.log('Connected to SQLite database');
      }
    });
  }
  return db;
}

function initialize() {
  const database = getDB();

  database.serialize(() => {
    // Categories table
    database.run(`
      CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        type TEXT NOT NULL CHECK(type IN ('income', 'expense', 'savings', 'investment', 'transfer')),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Transactions table
    database.run(`
      CREATE TABLE IF NOT EXISTS transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        type TEXT NOT NULL CHECK(type IN ('income', 'expense', 'savings', 'investment', 'transfer')),
        amount REAL NOT NULL,
        category_id INTEGER NOT NULL,
        date DATE NOT NULL,
        description TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (category_id) REFERENCES categories (id)
      )
    `);

    // Budgets table
    database.run(`
      CREATE TABLE IF NOT EXISTS budgets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        category_id INTEGER NOT NULL,
        limit_amount REAL NOT NULL,
        month TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (category_id) REFERENCES categories (id),
        UNIQUE(category_id, month)
      )
    `);

    // Seed default categories
    const categories = [
      { name: 'Salary', type: 'income' },
      { name: 'Bonus', type: 'income' },
      { name: 'Freelance', type: 'income' },
      { name: 'Food & Dining', type: 'expense' },
      { name: 'Transportation', type: 'expense' },
      { name: 'Utilities', type: 'expense' },
      { name: 'Entertainment', type: 'expense' },
      { name: 'Shopping', type: 'expense' },
      { name: 'Healthcare', type: 'expense' },
      { name: 'Education', type: 'expense' },
      { name: 'Emergency Fund', type: 'savings' },
      { name: 'Vacation Fund', type: 'savings' },
      { name: 'NPS', type: 'investment' },
      { name: 'EPF', type: 'investment' },
      { name: 'Mutual Fund', type: 'investment' },
      { name: 'AMD Stock', type: 'investment' },
      { name: 'To NPS', type: 'transfer' },
      { name: 'To EPF', type: 'transfer' },
      { name: 'To Mutual Fund', type: 'transfer' },
      { name: 'To Savings Account', type: 'transfer' },
      { name: 'To Investment Account', type: 'transfer' }
    ];

    categories.forEach((cat) => {
      database.run(
        'INSERT OR IGNORE INTO categories (name, type) VALUES (?, ?)',
        [cat.name, cat.type],
        (err) => {
          if (err) {
            console.error('Error seeding category:', cat.name);
          } else {
            console.log(`Category '${cat.name}' seeded`);
          }
        }
      );
    });
  });
}

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    getDB().run(sql, params, function (err) {
      if (err) {
        reject(err);
      } else {
        resolve({ id: this.lastID, changes: this.changes });
      }
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    getDB().get(sql, params, (err, row) => {
      if (err) {
        reject(err);
      } else {
        resolve(row);
      }
    });
  });
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    getDB().all(sql, params, (err, rows) => {
      if (err) {
        reject(err);
      } else {
        resolve(rows || []);
      }
    });
  });
}

module.exports = {
  initialize,
  run,
  get,
  all,
  getDB
};
