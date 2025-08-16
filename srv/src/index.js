import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import pool from './db/pool.js';

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/', (req, res) => {
    res.send('Task Tracker API is running');
});

// Health check route
app.get('/health', (req, res) => {
    res.json({ status: 'UP' });     
});

// Task list route
app.get('/tasks', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM tasks ORDER BY created_at DESC');
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching tasks:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Create task route
app.post('/tasks', async (req, res) => {
    const { title, description = null, status, due_date, priority } = req.body;
    if(!title) {
        return res.status(400).json({ error: 'Title is required' });
    }   

    try {
        const result = await pool.query(
            'INSERT INTO tasks (title, description, status, due_date, priority) VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [title, description, status || 'Pending', due_date || null, priority || 'Medium']
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Error creating task:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Update task route
app.put('/tasks/:id', async (req, res) => {
    const { id } = req.params;
    const { title, description, status, due_date, priority } = req.body;

    try {
        const result = await pool.query(
            'UPDATE tasks SET title = $1, description = $2, status = $3, due_date = $4, priority = $5, updated_at = CURRENT_TIMESTAMP WHERE id = $6 RETURNING *',
            [title, description, status, due_date, priority, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Task not found' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error updating task:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Delete task route
app.delete('/tasks/:id', async (req, res) => {
    const { id } = req.params;

    try {
        const result = await pool.query('DELETE FROM tasks WHERE id = $1 RETURNING *', [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Task not found' });
        }

        res.json({ message: 'Task deleted successfully' });
    } catch (error) {
        console.error('Error deleting task:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});