const express = require('express');
const router = express.Router();
const { getProviders, getStatus, updateSettings } = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/providers', getProviders);
router.get('/status', getStatus);
router.put('/settings', updateSettings);

module.exports = router;
