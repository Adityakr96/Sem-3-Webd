
const express = require('express');
const mongoose = require('mongoose');

const app = express();

app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected Successfully"))
.catch(err => console.log("MongoDB Error:", err));

// Student Schema
const studentSchema = new mongoose.Schema({
    name: String,
    age: Number,
    course: String
});

const Student = mongoose.model('Student', studentSchema, 'students');

// 1. POST - Add a new student
app.post('/students', async (req, res) => {
    try {
        const student = await Student.create(req.body);

        res.status(201).json({
            message: "Student added successfully",
            student: student
        });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// 2. GET - Retrieve all students
app.get('/students', async (req, res) => {
    try {
        const students = await Student.find();

        res.json(students);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// 3. PUT - Update student by ID
app.put('/students/:id', async (req, res) => {
    try {
        const student = await Student.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.json({
            message: "Student updated successfully",
            student: student
        });
    } catch (err) {
        res.status(400).json({ message: "Invalid ID or data" });
    }
});

// 4. DELETE - Delete student by ID
app.delete('/students/:id', async (req, res) => {
    try {
        const student = await Student.findByIdAndDelete(req.params.id);

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.json({
            message: "Student deleted successfully",
            student: student
        });
    } catch (err) {
        res.status(400).json({ message: "Invalid ID" });
    }
});

// Start server after MongoDB connects
mongoose.connection.once('open', () => {
    app.listen(5000, () => {
        console.log("Server running at http://localhost:5000");
    });
});
