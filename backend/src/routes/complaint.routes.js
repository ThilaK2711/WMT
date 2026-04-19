const express = require('express');
const complaintController = require('../controllers/complaint.controller');
const { protect } = require('../middlewares/auth.middleware');
const { allowRoles } = require('../middlewares/role.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { validateComplaintCreate } = require('../validators/complaint.validator');

const router = express.Router();

router.route('/')
  .get(protect, complaintController.getComplaints)
  .post(protect, validate(validateComplaintCreate), complaintController.createComplaint);

router.get('/:id', protect, complaintController.getComplaintById);
router.patch('/:id/status', protect, allowRoles('officer', 'admin'), complaintController.updateComplaintStatus);

module.exports = router;
