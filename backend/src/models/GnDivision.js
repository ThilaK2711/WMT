const mongoose = require('mongoose');

const gnDivisionSchema = new mongoose.Schema(
  {
    dsDivisionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DsDivision',
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    code: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.models.GnDivision || mongoose.model('GnDivision', gnDivisionSchema);
