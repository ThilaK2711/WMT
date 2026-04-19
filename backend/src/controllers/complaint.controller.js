const complaintService = require('../services/complaint.service');
const { successResponse } = require('../utils/response');

const createComplaint = async (req, res, next) => {
  try {
    const complaint = await complaintService.createComplaint(req.body, req.user && req.user._id);
    return successResponse(res, { complaint }, 'Complaint submitted', 201);
  } catch (error) {
    return next(error);
  }
};

const getComplaints = async (req, res, next) => {
  try {
    const complaints = await complaintService.getComplaints();
    return successResponse(res, { count: complaints.length, complaints }, 'Complaints fetched');
  } catch (error) {
    return next(error);
  }
};

const getComplaintById = async (req, res, next) => {
  try {
    const data = await complaintService.getComplaintById(req.params.id);
    return successResponse(res, data, 'Complaint fetched');
  } catch (error) {
    return next(error);
  }
};

const updateComplaintStatus = async (req, res, next) => {
  try {
    const { status, note = '' } = req.body;
    const complaint = await complaintService.updateComplaintStatus(
      req.params.id,
      status,
      req.user && req.user._id,
      note
    );

    return successResponse(res, { complaint }, 'Complaint status updated');
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaintStatus,
};
