const express = require('express');
const router = express.Router();
const paymentCtrl = require('../controllers/paymentController');

router.get('/daily-sheet', paymentCtrl.getDailyPaymentSheet);

module.exports = router;