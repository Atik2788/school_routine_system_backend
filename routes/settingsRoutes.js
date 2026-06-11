const express = require('express');
const router = express.Router();
const settingsCtrl = require('../controllers/settingsController');

router.get('/:category', settingsCtrl.getSettings); 
router.post('/update-shifts', settingsCtrl.updateShiftTiming);
router.post('/update-ui', settingsCtrl.updateUIConfig);

module.exports = router;