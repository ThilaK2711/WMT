const express = require('express');
const attachmentController = require('../controllers/attachment.controller');
const { protect } = require('../middlewares/auth.middleware');
const { uploadSingle } = require('../middlewares/upload.middleware');

const router = express.Router();

router.post('/', protect, uploadSingle('file'), attachmentController.uploadAttachment);
router.get('/complaint/:complaintId', protect, attachmentController.getComplaintAttachments);

module.exports = router;
