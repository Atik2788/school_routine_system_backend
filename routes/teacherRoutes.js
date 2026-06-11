const express = require('express');
const router = express.Router();
const teacherCtrl = require('../controllers/teacherController');

router.post('/', teacherCtrl.addTeacher); 
router.get('/archive', teacherCtrl.getDeletedTeachers); 
router.put('/restore/:id', teacherCtrl.restoreTeacher); 

router.get('/', teacherCtrl.getAllTeachers); 
router.get('/:id', teacherCtrl.getTeacherById); 
router.put('/:id', teacherCtrl.updateTeacher); 
router.put('/soft-delete/:id', teacherCtrl.deleteTeacher); 
router.put('/:id/add-leave', teacherCtrl.addCustomLeave);
router.put('/:id/remove-leave', teacherCtrl.removeCustomLeave);

module.exports = router;