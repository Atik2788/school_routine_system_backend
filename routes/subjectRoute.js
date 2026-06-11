const express = require('express');
const router = express.Router();
const subjectCtrl = require('../controllers/subjecController');

// Route to get all subjects for dropdown
router.get('/', subjectCtrl.getAllSubjects);

// Route to create a new subject (Quick Add feature)
router.post('/', subjectCtrl.createSubject);
router.delete('/:id', subjectCtrl.deleteSubject);

module.exports = router;