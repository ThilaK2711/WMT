const express = require('express');
const aiController = require('../controllers/ai.controller');
const { protect } = require('../middlewares/auth.middleware');

const router = express.Router();

router.post('/categorize', protect, aiController.categorizeComplaint);

module.exports = router;
