const Complaint = require('../models/Complaint');
const ComplaintTimeline = require('../models/ComplaintTimeline');

const createComplaint = async (payload, userId) => {
  const complaint = await Complaint.create({
    ...payload,
    complainant: userId,
  });

  await ComplaintTimeline.create({
    complaintId: complaint._id,
    action: 'submitted',
    note: 'Complaint submitted',
    actorId: userId,
  });

  return complaint;
};

const getComplaints = async (filters = {}) => {
  return Complaint.find(filters)
    .populate('complainant', 'name email')
    .populate('assignedDepartment', 'name code')
    .sort({ createdAt: -1 });
};

const getComplaintById = async (id) => {
  const complaint = await Complaint.findById(id)
    .populate('complainant', 'name email')
    .populate('assignedDepartment', 'name code');

  if (!complaint) {
    throw new Error('Complaint not found');
  }

  const timeline = await ComplaintTimeline.find({ complaintId: id }).sort({ createdAt: 1 });

  return {
    complaint,
    timeline,
  };
};

const updateComplaintStatus = async (id, status, actorId, note = '') => {
  const complaint = await Complaint.findById(id);
  if (!complaint) {
    throw new Error('Complaint not found');
  }

  complaint.status = status;
  await complaint.save();

  await ComplaintTimeline.create({
    complaintId: complaint._id,
    action: `status_${status}`,
    note,
    actorId,
  });

  return complaint;
};

module.exports = {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaintStatus,
};
