const Province = require('../models/Province');
const District = require('../models/District');
const DsDivision = require('../models/DsDivision');
const GnDivision = require('../models/GnDivision');

const getProvinces = async () => Province.find().sort({ name: 1 });
const getDistricts = async (provinceId) =>
  District.find(provinceId ? { provinceId } : {}).sort({ name: 1 });
const getDsDivisions = async (districtId) =>
  DsDivision.find(districtId ? { districtId } : {}).sort({ name: 1 });
const getGnDivisions = async (dsDivisionId) =>
  GnDivision.find(dsDivisionId ? { dsDivisionId } : {}).sort({ name: 1 });

module.exports = {
  getProvinces,
  getDistricts,
  getDsDivisions,
  getGnDivisions,
};
