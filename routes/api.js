const express = require('express');
const router = express.Router();

// আলাদা করা নতুন রাউট ফাইলগুলো ইমপোর্ট করা
const authRoutes = require('./authRoutes');
const teacherRoutes = require('./teacherRoutes');
const settingsRoutes = require('./settingsRoutes');
const routineRoutes = require('./routineRoutes');
const paymentRoutes = require('./paymentRoutes');
const subjectRoutes = require('./subjectRoute'); 

// --- ১. অথেনটিকেশন (Login) ---
router.use('/auth', authRoutes); 

// --- ২. টিচার ম্যানেজমেন্ট ---
router.use('/teachers', teacherRoutes);

// --- ৩. গ্লোবাল সেটিংস (Shift, UI, WhatsApp) ---
router.use('/settings', settingsRoutes);

// --- ৪. রুটিন রাউটস (কনফ্লিক্ট ফিক্সড) ---
router.use('/routine', routineRoutes);

// --- ৫. পেমেন্ট ও DAILY স্ট্যাটাস রাউটস ---
router.use('/payment', paymentRoutes);

// --- ৬. সাবজেক্ট রাউটস ---
router.use('/subjects', subjectRoutes); 

module.exports = router;