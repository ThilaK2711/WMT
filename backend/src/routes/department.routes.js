const express = require('express');
const departmentController = require('../controllers/department.controller');

const router = express.Router();

router.get('/', departmentController.getDepartments);
router.get('/boards', departmentController.getStatutoryBoards);

module.exports = router;
