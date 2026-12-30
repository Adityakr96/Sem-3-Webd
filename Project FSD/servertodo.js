require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
app.use(cors());
app.use(express.json());

// Task kaisa dikhega (schema)
const todoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    status: { type: String, enum: ['pending', 'done'], default: 'pending' },
    // task kis din ka hai (YYYY-MM-DD)
    date: {
      type: String,
      match: /^\d{4}-\d{2}-\d{2}$/,
      default: () => new Date().toLocaleDateString('en-CA'),
    },
    // kab done kiya gaya (pending karne par null)
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);
const Todo = mongoose.model('Todo', todoSchema);

// CREATE
app.post('/todos', async (req, res) => {
  try {
    const todo = await Todo.create({
      title: req.body.title,
      date: req.body.date,
    });
    res.status(201).json(todo);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// READ ALL (naya din pehle)
app.get('/todos', async (req, res) => {
  try {
    const todos = await Todo.find().sort({ date: -1, createdAt: -1 });
    res.json(todos);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// READ ONE
app.get('/todos/:id', async (req, res) => {
  try {
    const todo = await Todo.findById(req.params.id);
    if (!todo) return res.status(404).json({ error: 'Task nahi mila' });
    res.json(todo);
  } catch (err) {
    res.status(400).json({ error: 'Galat id' });
  }
});

// UPDATE (sirf allowed fields badalte hain)
app.put('/todos/:id', async (req, res) => {
  try {
    const update = {};
    if (req.body.title !== undefined) update.title = req.body.title;
    if (req.body.date) update.date = req.body.date;
    if (req.body.status) {
      update.status = req.body.status;
      update.completedAt = req.body.status === 'done' ? new Date() : null;
    }
    const todo = await Todo.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    });
    if (!todo) return res.status(404).json({ error: 'Task nahi mila' });
    res.json(todo);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE
app.delete('/todos/:id', async (req, res) => {
  try {
    const todo = await Todo.findByIdAndDelete(req.params.id);
    if (!todo) return res.status(404).json({ error: 'Task nahi mila' });
    res.json({ message: 'Task delete ho gaya' });
  } catch (err) {
    res.status(400).json({ error: 'Galat id' });
  }
});

// Pehle database se connect, phir server chalu
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(3000, () => console.log('Server port 3000 par chal raha hai'));
  })
  .catch((err) => console.error('DB connection fail:', err.message));
