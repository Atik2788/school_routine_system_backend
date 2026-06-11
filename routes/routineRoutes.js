const express = require('express');
const router = express.Router();
const routineCtrl = require('../controllers/routineController');

// ১. ডাইনামিক এবং ইউনিক ক্লাস লেভেল পাওয়ার রাউট
router.get('/class-levels', routineCtrl.getUniqueClassLevels);

// ২. রুটিন ক্রিয়েট বা আপডেট করার রাউট
router.post('/', routineCtrl.createRoutine); 

// ৩. টিচার কনফ্লিক্ট এবং অফ-ডে চেক করার রাউট
router.post('/check-availability', routineCtrl.checkTeacherAvailability);

// ৪. মিরর সোয়াপ করার রাউট
router.post('/mirror-swap', routineCtrl.swapBatchRoutine);

// ৫. ১৪ দিনের সাইকেল অটোমেশন/রিপিট করার রাউট (নতুন যুক্ত করা হলো)
router.post('/repeat-cycle', routineCtrl.repeatCycle);

router.get('/', routineCtrl.getRoutinesByDate);

module.exports = router;