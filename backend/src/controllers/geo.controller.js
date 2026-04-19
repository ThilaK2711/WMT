const geoService = require('../services/geo.service');
const { successResponse } = require('../utils/response');

const getProvinces = async (req, res, next) => {
  try {
    const provinces = await geoService.getProvinces();
    return successResponse(res, { provinces }, 'Provinces fetched');
  } catch (error) {
    return next(error);
  }
};

const getDistricts = async (req, res, next) => {
  try {
    const districts = await geoService.getDistricts(req.query.provinceId);
    return successResponse(res, { districts }, 'Districts fetched');
  } catch (error) {
    return next(error);
  }
};

const getDsDivisions = async (req, res, next) => {
  try {
    const dsDivisions = await geoService.getDsDivisions(req.query.districtId);
    return successResponse(res, { dsDivisions }, 'DS divisions fetched');
  } catch (error) {
    return next(error);
  }
};

const getGnDivisions = async (req, res, next) => {
  try {
    const gnDivisions = await geoService.getGnDivisions(req.query.dsDivisionId);
    return successResponse(res, { gnDivisions }, 'GN divisions fetched');
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getProvinces,
  getDistricts,
  getDsDivisions,
  getGnDivisions,
};
