const Subject = require('../models/Subject');

// @desc    Get all subjects
// @route   GET /api/subjects
exports.getAllSubjects = async (req, res) => {
  try {
    const subjects = await Subject.find().sort({ name: 1 });
    res.status(200).json({
      success: true,
      count: subjects.length,
      subjects
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Server Error fetching subjects',
      error: err.message
    });
  }
};

// @desc    Create new subject
// @route   POST /api/subjects
exports.createSubject = async (req, res) => {
  const { name } = req.body;

  if (!name) {
    return res.status(400).json({ success: false, message: 'Subject name is required' });
  }

  try {
    let subject = await Subject.findOne({ name: name.trim() });
    if (subject) {
      return res.status(400).json({ success: false, message: 'Subject already exists' });
    }

    subject = new Subject({ name: name.trim() });
    await subject.save();

    res.status(201).json({
      success: true,
      message: 'Subject added successfully!',
      subject
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Server Error adding subject',
      error: err.message
    });
  }
};

// @desc    Delete a subject
// @route   DELETE /api/subjects/:id
exports.deleteSubject = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedSubject = await Subject.findByIdAndDelete(id);

    if (!deletedSubject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found in database!'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Subject deleted successfully from database.'
    });
  } catch (err) {
    console.error('Backend Delete Error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal Server Error. Could not delete subject.',
      error: err.message
    });
  }
};