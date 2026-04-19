const attachmentService = require('../services/attachment.service');
const { successResponse } = require('../utils/response');

const uploadAttachment = async (req, res, next) => {
  try {
    const attachment = await attachmentService.createAttachment({
      complaintId: req.body.complaintId,
      userId: req.user && req.user._id,
      file: req.file,
    });

    return successResponse(res, { attachment }, 'Attachment uploaded', 201);
  } catch (error) {
    return next(error);
  }
};

const getComplaintAttachments = async (req, res, next) => {
  try {
    const attachments = await attachmentService.getAttachmentsByComplaint(req.params.complaintId);
    return successResponse(res, { attachments }, 'Attachments fetched');
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  uploadAttachment,
  getComplaintAttachments,
};
