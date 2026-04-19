const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema(
  {
    complainant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      default: 'general',
    },
    status: {
      type: String,
      enum: ['submitted', 'in_review', 'resolved', 'rejected'],
      default: 'submitted',
    },
    provinceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Province',
      required: false,
    },
    districtId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'District',
      required: false,
    },
    dsDivisionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DsDivision',
      required: false,
    },
    gnDivisionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'GnDivision',
      required: false,
    },
    assignedDepartment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.models.Complaint || mongoose.model('Complaint', complaintSchema);
