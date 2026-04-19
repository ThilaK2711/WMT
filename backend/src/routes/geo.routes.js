const express = require('express');
const geoController = require('../controllers/geo.controller');

const router = express.Router();

router.get('/provinces', geoController.getProvinces);
router.get('/districts', geoController.getDistricts);
router.get('/ds-divisions', geoController.getDsDivisions);
router.get('/gn-divisions', geoController.getGnDivisions);

module.exports = router;
