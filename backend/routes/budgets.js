const express = require('express');
const db = require('../db/db');
const router = express.Router();

// Get all budgets
router.get('/', async (req, res) => {
  try {
    const budgets = await db.all(
      `SELECT b.*, c.name as category_name, c.type FROM budgets b
       JOIN categories c ON b.category_id = c.id
       ORDER BY b.month DESC`
    );
    res.json(budgets);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get budget for a specific month
router.get('/:month', async (req, res) => {
  try {
    const budgets = await db.all(
      `SELECT b.*, c.name as category_name FROM budgets b
       JOIN categories c ON b.category_id = c.id
       WHERE b.month = ?`,
      [req.params.month]
    );
    res.json(budgets);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create or update budget
router.post('/', async (req, res) => {
  try {
    const { categoryId, limitAmount, month } = req.body;

    if (!categoryId || !limitAmount || !month) {
      return res.status(400).json({ error: 'categoryId, limitAmount, and month are required' });
    }

    const existing = await db.get(
      'SELECT id FROM budgets WHERE category_id = ? AND month = ?',
      [categoryId, month]
    );

    let result;
    if (existing) {
      await db.run(
        'UPDATE budgets SET limit_amount = ? WHERE category_id = ? AND month = ?',
        [limitAmount, categoryId, month]
      );
      result = { id: existing.id, message: 'Budget updated' };
    } else {
      const insertResult = await db.run(
        'INSERT INTO budgets (category_id, limit_amount, month) VALUES (?, ?, ?)',
        [categoryId, limitAmount, month]
      );
      result = { id: insertResult.id, message: 'Budget created' };
    }

    res.status(201).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete budget
router.delete('/:id', async (req, res) => {
  try {
    await db.run('DELETE FROM budgets WHERE id = ?', [req.params.id]);
    res.json({ message: 'Budget deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
