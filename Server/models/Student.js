const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  branch: {
    type: String,
    required: true
  },
  cgpa: {
    type: Number,
    required: true
  },
  skills: [
    {
      type: String
    }
  ],
  resumeUrl: {
    type: String
  },
  placementStatus: {
    type: String,
    enum: ["Not Placed", "Placed"],
    default: "Not Placed"
  }
}, { timestamps: true });

module.exports = mongoose.model("Student", studentSchema);