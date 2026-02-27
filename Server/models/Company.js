const mongoose = require("mongoose");

const companySchema = new mongoose.Schema({

  name: {
    type: String,
    required: true,
    trim: true
  },

  roleOffered: {
    type: String,
    required: true,
    trim: true
  },

  package: {
    type: Number, // in LPA
    required: true
  },

  location: {
    type: String,
    trim: true
  },

  driveDate: {
    type: Date
  },

  eligibilityCGPA: {
    type: Number,
    default: 0
  },

  eligibleBranches: [
    {
      type: String
    }
  ],

  totalRounds: {
    type: Number,
    default: 1
  },

  description: {
    type: String
  },

  isActive: {
    type: Boolean,
    default: true
  }

}, { timestamps: true });

module.exports = mongoose.model("Company", companySchema);