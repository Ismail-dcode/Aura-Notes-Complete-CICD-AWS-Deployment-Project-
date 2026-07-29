// src/routes.js
const express = require('express');
const router = express.Router();
const db = require('./database');

// Route to add a note
router.post('/add', async (req, res) => {
    const title = req.body.title ? String(req.body.title).trim() : '';
    const content = req.body.content ? String(req.body.content).trim() : '';

    if (!title || !content) {
        return res.status(400).json({ success: false, error: 'Title and content are required fields.' });
    }

    const query = 'INSERT INTO notes (title, content) VALUES (?, ?)';

    try {
        const [result] = await db.query(query, [title, content]);
        const insertId = result.insertId;
        const note = { id: insertId, title, content, created_at: new Date().toISOString() };
        
        if (req.xhr || (req.headers.accept && req.headers.accept.indexOf('json') > -1)) {
            res.json({ success: true, note });
        } else {
            res.redirect('/');
        }
    } catch (err) {
        console.error('Error inserting note:', err.message);
        res.status(500).json({ success: false, error: 'Database operation failed' });
    }
});

// Route to get all notes
router.get('/notes', async (req, res) => {
    const query = 'SELECT * FROM notes ORDER BY created_at DESC';

    try {
        const [results] = await db.query(query);
        res.json(results);
    } catch (err) {
        console.error('Error fetching notes:', err.message);
        res.status(500).json({ success: false, error: 'Database operation failed' });
    }
});

// Compatibility alias for contacts endpoint
router.get('/contacts', async (req, res) => {
    const query = 'SELECT id, title AS username, content, created_at FROM notes ORDER BY created_at DESC';

    try {
        const [results] = await db.query(query);
        res.json(results);
    } catch (err) {
        console.error('Error fetching compatibility data:', err.message);
        res.status(500).json({ success: false, error: 'Database operation failed' });
    }
});

// Route to delete a note by ID
router.delete('/delete/:id', async (req, res) => {
    const { id } = req.params;
    if (!id || isNaN(Number(id))) {
        return res.status(400).json({ success: false, error: 'Invalid note ID parameter.' });
    }

    const query = 'DELETE FROM notes WHERE id = ?';

    try {
        await db.query(query, [id]);
        res.json({ success: true });
    } catch (err) {
        console.error('Error deleting note:', err.message);
        res.status(500).json({ success: false, error: 'Database operation failed' });
    }
});

module.exports = router;

