// src/routes.js
const express = require('express');
const router = express.Router();
const db = require('./database');  // Import the pool

// Route to add a note
router.post('/add', async (req, res) => {
    const { title, content, category } = req.body;
    const noteCategory = category || 'General';
    const query = 'INSERT INTO notes (title, content, category) VALUES (?, ?, ?)';

    try {
        const [result] = await db.query(query, [title || '', content || '', noteCategory]);
        const insertId = result.insertId;
        
        if (req.xhr || (req.headers.accept && req.headers.accept.indexOf('json') > -1)) {
            res.json({ success: true, note: { id: insertId, title, content, category: noteCategory, created_at: new Date() } });
        } else {
            res.redirect('/');
        }
    } catch (err) {
        console.error('Error inserting data:', err.message);
        res.status(500).send('Database error');
    }
});

// Route to edit / update a note by ID
async function handleUpdateNote(req, res) {
    const { id } = req.params;
    const { title, content, category } = req.body;
    const noteCategory = category || 'General';
    const query = 'UPDATE notes SET title = ?, content = ?, category = ? WHERE id = ?';

    try {
        await db.query(query, [title || '', content || '', noteCategory, id]);
        res.json({ success: true, note: { id: Number(id), title, content, category: noteCategory } });
    } catch (err) {
        console.error('Error updating note:', err.message);
        res.status(500).send('Database error');
    }
}

router.put('/update/:id', handleUpdateNote);
router.post('/update/:id', handleUpdateNote);

// Route to get all notes
router.get('/notes', async (req, res) => {
    const query = 'SELECT * FROM notes ORDER BY created_at DESC';

    try {
        const [results] = await db.query(query);
        res.json(results);
    } catch (err) {
        console.error('Error fetching data:', err.message);
        res.status(500).send('Database error');
    }
});

// Compatibility alias for contacts endpoint
router.get('/contacts', async (req, res) => {
    const query = 'SELECT id, title AS username, content, category, created_at FROM notes ORDER BY created_at DESC';

    try {
        const [results] = await db.query(query);
        res.json(results);
    } catch (err) {
        console.error('Error fetching compatibility data:', err.message);
        res.status(500).send('Database error');
    }
});

// Route to delete a note by ID
router.delete('/delete/:id', async (req, res) => {
    const { id } = req.params;
    const query = 'DELETE FROM notes WHERE id = ?';

    try {
        await db.query(query, [id]);
        res.json({ success: true });
    } catch (err) {
        console.error('Error deleting data:', err.message);
        res.status(500).send('Database error');
    }
});

module.exports = router;
