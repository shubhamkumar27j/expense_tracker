const express = require('express');
const db = require('../db/db');
const router = express.Router();

// Get all transactions with filters
router.get('/', async (req, res) => {
  try {
    const { startDate, endDate, type, categoryId } = req.query;
    let sql = 'SELECT t.*, c.name as category_name FROM transactions t JOIN categories c ON t.category_id = c.id WHERE 1=1';
    let params = [];

    if (startDate) {
      sql += ' AND t.date >= ?';
      params.push(startDate);
    }
    if (endDate) {
      sql += ' AND t.date <= ?';
      params.push(endDate);
    }
    if (type) {
      sql += ' AND t.type = ?';
      params.push(type);
    }
    if (categoryId) {
      sql += ' AND t.category_id = ?';
      params.push(categoryId);
    }

    sql += ' ORDER BY t.date DESC';

    const transactions = await db.all(sql, params);
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single transaction
router.get('/:id', async (req, res) => {
  try {
    const transaction = await db.get(
      'SELECT t.*, c.name as category_name FROM transactions t JOIN categories c ON t.category_id = c.id WHERE t.id = ?',
      [req.params.id]
    );
    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }
    res.json(transaction);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create transaction
router.post('/', async (req, res) => {
  try {
    const { type, amount, categoryId, date, description } = req.body;

    if (!type || !amount || !categoryId || !date) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const result = await db.run(
      'INSERT INTO transactions (type, amount, category_id, date, description) VALUES (?, ?, ?, ?, ?)',
      [type, amount, categoryId, date, description || '']
    );

    res.status(201).json({ id: result.id, message: 'Transaction created' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update transaction
router.put('/:id', async (req, res) => {
  try {
    const { type, amount, categoryId, date, description } = req.body;
    const id = req.params.id;

    await db.run(
      'UPDATE transactions SET type = ?, amount = ?, category_id = ?, date = ?, description = ? WHERE id = ?',
      [type, amount, categoryId, date, description || '', id]
    );

    res.json({ message: 'Transaction updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete transaction
router.delete('/:id', async (req, res) => {
  try {
    await db.run('DELETE FROM transactions WHERE id = ?', [req.params.id]);
    res.json({ message: 'Transaction deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
