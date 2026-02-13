const express = require('express');
const db = require('../db/db');
const router = express.Router();

// Get summary for a date range
router.get('/', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ error: 'startDate and endDate are required' });
    }

    // Get totals by type
    const totals = await db.all(
      `SELECT type, SUM(amount) as total FROM transactions 
       WHERE date >= ? AND date <= ? 
       GROUP BY type`,
      [startDate, endDate]
    );

    // Get breakdown by category
    const byCategory = await db.all(
      `SELECT c.id, c.name, c.type, SUM(t.amount) as total FROM transactions t
       JOIN categories c ON t.category_id = c.id
       WHERE t.date >= ? AND t.date <= ?
       GROUP BY c.id, c.name, c.type
       ORDER BY c.type, total DESC`,
      [startDate, endDate]
    );

    // Calculate net income/savings/investment
    const typeMap = {};
    totals.forEach((row) => {
      typeMap[row.type] = row.total || 0;
    });

    const netWorth =
      (typeMap.income || 0) - (typeMap.expense || 0) + (typeMap.savings || 0) + (typeMap.investment || 0);

    res.json({
      period: { startDate, endDate },
      totals: typeMap,
      byCategory,
      netWorth
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get current month summary
router.get('/month/:month', async (req, res) => {
  try {
    const { month } = req.params; // Format: YYYY-MM
    const startDate = `${month}-01`;
    const endDate = new Date(year, parseInt(month.split('-')[1]), 0).toISOString().split('T')[0];

    const totals = await db.all(
      `SELECT type, SUM(amount) as total FROM transactions 
       WHERE date BETWEEN ? AND ? 
       GROUP BY type`,
      [startDate, endDate]
    );

    const typeMap = {};
    totals.forEach((row) => {
      typeMap[row.type] = row.total || 0;
    });

    res.json({
      month,
      income: typeMap.income || 0,
      expense: typeMap.expense || 0,
      savings: typeMap.savings || 0,
      investment: typeMap.investment || 0,
      netCash: (typeMap.income || 0) - (typeMap.expense || 0)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
