const path = require('path');
const Attachment = require('../models/Attachment');

const createAttachment = async ({ complaintId, userId, file }) => {
  if (!file) {
    throw new Error('No file data provided');
  }

  return Attachment.create({
    complaintId,
    uploadedBy: userId,
    fileName: file.originalname || file.fileName || 'unknown',
    fileUrl: file.path
      ? file.path.replace(/\\/g, '/')
      : `/uploads/${file.filename || path.basename(file.originalname || 'file')}`,
    mimeType: file.mimetype || '',
    size: file.size || 0,
  });
};

const getAttachmentsByComplaint = async (complaintId) => {
  return Attachment.find({ complaintId }).sort({ createdAt: -1 });
};

module.exports = {
  createAttachment,
  getAttachmentsByComplaint,
};
