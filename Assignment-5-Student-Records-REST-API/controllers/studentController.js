const mongoose = require('mongoose');
const Student = require('../models/Student');

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

// POST /students - Add a new student record (201 Created)
async function createStudent(req, res) {
  try {
    const { name, email, age, course, enrollmentDate } = req.body;
    const student = await Student.create({
      name,
      email,
      age,
      course,
      enrollmentDate
    });
    return res.status(201).json(student);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        error: 'Duplicate email: a student with this email already exists.'
      });
    }
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ error: messages.join(', ') });
    }
    return res.status(500).json({ error: 'Failed to create student record.' });
  }
}

// GET /students - Get all students (with optional query ?minAge=20)
async function getAllStudents(req, res) {
  try {
    const filter = {};
    if (req.query.minAge !== undefined) {
      const minAge = Number(req.query.minAge);
      if (Number.isNaN(minAge)) {
        return res.status(400).json({ error: 'minAge query parameter must be a valid number.' });
      }
      filter.age = { $gte: minAge };
    }

    const students = await Student.find(filter).sort({ enrollmentDate: -1 });
    return res.status(200).json(students);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch students.' });
  }
}

// GET /students/:id - Fetch a student by ID (404 if not found)
async function getStudentById(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({ error: 'Invalid student ID format.' });
  }

  try {
    const student = await Student.findById(id);
    if (!student) {
      return res.status(404).json({ error: 'Student not found.' });
    }
    return res.status(200).json(student);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch student.' });
  }
}

// PUT /students/:id - Update a student's age or details (using $set)
async function updateStudent(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({ error: 'Invalid student ID format.' });
  }

  try {
    const updates = {};
    const allowedFields = ['name', 'email', 'age', 'course', 'enrollmentDate'];
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updatedStudent) {
      return res.status(404).json({ error: 'Student not found.' });
    }
    return res.status(200).json(updatedStudent);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        error: 'Duplicate email: another student already uses this email.'
      });
    }
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ error: messages.join(', ') });
    }
    return res.status(500).json({ error: 'Failed to update student.' });
  }
}

// DELETE /students/:id - Delete a student from the database
async function deleteStudent(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({ error: 'Invalid student ID format.' });
  }

  try {
    const deletedStudent = await Student.findByIdAndDelete(id);
    if (!deletedStudent) {
      return res.status(404).json({ error: 'Student not found.' });
    }
    return res.status(200).json({
      message: 'Student deleted successfully.',
      student: deletedStudent
    });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to delete student.' });
  }
}

module.exports = {
  createStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent
};
