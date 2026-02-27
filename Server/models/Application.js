const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema({

  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Student",
    required: true
  },

  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Company",
    required: true
  },

  status: {
    type: String,
    enum: [
      "Applied",
      "Shortlisted",
      "Interview Round 1",
      "Interview Round 2",
      "Selected",
      "Rejected"
    ],
    default: "Applied"
  },

  offeredPackage: {
    type: Number
  },

  offerAccepted: {
    type: Boolean,
    default: false
  }

}, { timestamps: true });

module.exports = mongoose.model("Application", applicationSchema);