const Student = require("../models/Student");
const Company = require("../models/Company");
const Application = require("../models/Application");

// ================== CREATE OR UPDATE PROFILE ==================
exports.createOrUpdateProfile = async (req, res) => {
  try {
    const { branch, cgpa, skills, resumeUrl } = req.body;

    let student = await Student.findOne({ user: req.user._id });

    if (student) {
      // Update existing profile
      student.branch = branch || student.branch;
      student.cgpa = cgpa || student.cgpa;
      student.skills = skills || student.skills;
      student.resumeUrl = resumeUrl || student.resumeUrl;

      await student.save();
      return res.json(student);
    }

    // Create new profile
    student = new Student({
      user: req.user._id,
      branch,
      cgpa,
      skills,
      resumeUrl
    });

    await student.save();
    res.status(201).json(student);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================== GET MY PROFILE ==================
exports.getMyProfile = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id })
      .populate("user", "-password");

    if (!student) {
      return res.status(404).json({ message: "Profile not found" });
    }

    res.json(student);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================== GET ELIGIBLE COMPANIES ==================
exports.getEligibleCompanies = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });

    if (!student) {
      return res.status(404).json({ message: "Profile not found" });
    }

    const companies = await Company.find({
      isActive: true,
      eligibilityCGPA: { $lte: student.cgpa },
      eligibleBranches: student.branch
    });

    res.json(companies);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================== APPLY FOR COMPANY ==================
exports.applyForCompany = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });

    if (!student) {
      return res.status(404).json({ message: "Profile not found" });
    }

    const existing = await Application.findOne({
      student: student._id,
      company: req.params.companyId
    });

    if (existing) {
      return res.status(400).json({ message: "Already applied" });
    }

    const application = new Application({
      student: student._id,
      company: req.params.companyId
    });

    await application.save();

    res.status(201).json({ message: "Application submitted successfully" });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================== GET MY APPLICATIONS ==================
exports.getMyApplications = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });

    if (!student) {
      return res.status(404).json({ message: "Profile not found" });
    }

    const applications = await Application.find({
      student: student._id
    })
    .populate("company")
    .sort({ createdAt: -1 });

    res.json(applications);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};