const express = require('express');
const db = require('../db/db');
const router = express.Router();

// Get all categories
router.get('/', async (req, res) => {
  try {
    const categories = await db.all('SELECT * FROM categories ORDER BY type, name');
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get categories by type
router.get('/type/:type', async (req, res) => {
  try {
    const categories = await db.all(
      'SELECT * FROM categories WHERE type = ? ORDER BY name',
      [req.params.type]
    );
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create category
router.post('/', async (req, res) => {
  try {
    const { name, type } = req.body;

    if (!name || !type) {
      return res.status(400).json({ error: 'Name and type are required' });
    }

    const result = await db.run(
      'INSERT INTO categories (name, type) VALUES (?, ?)',
      [name, type]
    );

    res.status(201).json({ id: result.id, message: 'Category created' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
