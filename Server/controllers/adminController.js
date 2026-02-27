const Company = require("../models/Company");
const Application = require("../models/Application");
const Student = require("../models/Student");

// ================= CREATE COMPANY =================
exports.createCompany = async (req, res) => {
  try {
    const company = new Company(req.body);
    await company.save();

    res.status(201).json(company);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= UPDATE APPLICATION STATUS =================
exports.updateApplicationStatus = async (req, res) => {
  try {
    const { status, offeredPackage, offerAccepted } = req.body;

    const application = await Application.findById(req.params.applicationId)
      .populate("student");

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    // Update status
    if (status) application.status = status;
    if (offeredPackage) application.offeredPackage = offeredPackage;
    if (offerAccepted !== undefined) application.offerAccepted = offerAccepted;

    await application.save();

    // 🔥 Auto mark student as Placed
    if (status === "Selected" && offerAccepted === true) {
      await Student.findByIdAndUpdate(
        application.student._id,
        { placementStatus: "Placed" }
      );
    }

    res.json(application);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= GET ALL APPLICATIONS =================
exports.getAllApplications = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const { status, search, branch } = req.query;

    // Build filter object
    let filter = {};

    if (status) {
      filter.status = status;
    }

    // Find applications with filters
    let applicationsQuery = Application.find(filter)
      .populate({
        path: "student",
        populate: { path: "user", select: "name email" }
      })
      .populate("company")
      .sort({ createdAt: -1 });

    let applications = await applicationsQuery;

    // Filter by company name (search)
    if (search) {
      applications = applications.filter(app =>
        app.company.name.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Filter by branch
    if (branch) {
      applications = applications.filter(app =>
        app.student.branch === branch
      );
    }

    const total = applications.length;

    // Apply pagination AFTER filtering
    const paginatedData = applications.slice(skip, skip + limit);

    res.json({
      page,
      totalPages: Math.ceil(total / limit),
      totalRecords: total,
      data: paginatedData
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= DASHBOARD STATS =================
exports.getDashboardStats = async (req, res) => {
  try {

    const totalStudents = await Student.countDocuments();
    const totalCompanies = await Company.countDocuments();
    const totalApplications = await Application.countDocuments();

    const placedStudents = await Student.countDocuments({
      placementStatus: "Placed"
    });

    const placementPercentage =
      totalStudents === 0
        ? 0
        : ((placedStudents / totalStudents) * 100).toFixed(2);

    const selectedApplications = await Application.find({
      status: "Selected",
      offerAccepted: true
    });

    let totalPackage = 0;
    let highestPackage = 0;

    selectedApplications.forEach(app => {
      totalPackage += app.offeredPackage || 0;
      if (app.offeredPackage > highestPackage) {
        highestPackage = app.offeredPackage;
      }
    });

    const averagePackage =
      selectedApplications.length === 0
        ? 0
        : (totalPackage / selectedApplications.length).toFixed(2);

    res.json({
      totalStudents,
      totalCompanies,
      totalApplications,
      placedStudents,
      placementPercentage,
      averagePackage,
      highestPackage
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= BRANCH-WISE ANALYTICS =================
exports.getBranchAnalytics = async (req, res) => {
  try {
    const branchStats = await Student.aggregate([
      {
        $group: {
          _id: "$branch",
          totalStudents: { $sum: 1 },
          placedStudents: {
            $sum: {
              $cond: [
                { $eq: ["$placementStatus", "Placed"] },
                1,
                0
              ]
            }
          }
        }
      }
    ]);

    const formatted = branchStats.map(branch => ({
      branch: branch._id,
      totalStudents: branch.totalStudents,
      placedStudents: branch.placedStudents,
      placementPercentage:
        branch.totalStudents === 0
          ? 0
          : ((branch.placedStudents / branch.totalStudents) * 100).toFixed(2)
    }));

    res.json(formatted);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= COMPANY-WISE ANALYTICS =================
exports.getCompanyAnalytics = async (req, res) => {
  try {

    const companyStats = await Application.aggregate([
      {
        $match: {
          status: "Selected",
          offerAccepted: true
        }
      },
      {
        $group: {
          _id: "$company",
          totalHired: { $sum: 1 },
          averagePackage: { $avg: "$offeredPackage" },
          highestPackage: { $max: "$offeredPackage" }
        }
      },
      {
        $lookup: {
          from: "companies",
          localField: "_id",
          foreignField: "_id",
          as: "companyDetails"
        }
      },
      { $unwind: "$companyDetails" },
      {
        $project: {
          companyName: "$companyDetails.name",
          totalHired: 1,
          averagePackage: { $round: ["$averagePackage", 2] },
          highestPackage: 1
        }
      },
      { $sort: { totalHired: -1 } }
    ]);

    res.json(companyStats);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= MONTHLY PLACEMENT TRENDS =================
exports.getMonthlyTrends = async (req, res) => {
  try {

    const monthlyStats = await Application.aggregate([
      {
        $match: {
          status: "Selected",
          offerAccepted: true
        }
      },
      {
        $group: {
          _id: {
            year: { $year: "$updatedAt" },
            month: { $month: "$updatedAt" }
          },
          totalPlaced: { $sum: 1 },
          averagePackage: { $avg: "$offeredPackage" }
        }
      },
      {
        $project: {
          year: "$_id.year",
          month: "$_id.month",
          totalPlaced: 1,
          averagePackage: { $round: ["$averagePackage", 2] }
        }
      },
      { $sort: { year: 1, month: 1 } }
    ]);

    res.json(monthlyStats);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= PACKAGE DISTRIBUTION =================
exports.getPackageDistribution = async (req, res) => {
  try {

    const distribution = await Application.aggregate([
      {
        $match: {
          status: "Selected",
          offerAccepted: true
        }
      },
      {
        $bucket: {
          groupBy: "$offeredPackage",
          boundaries: [0, 5, 10, 20, 50],
          default: "Other",
          output: {
            count: { $sum: 1 }
          }
        }
      }
    ]);

    // Format response cleanly
    const formatted = distribution.map(item => ({
      range:
        item._id === 0 ? "0-5 LPA" :
        item._id === 5 ? "5-10 LPA" :
        item._id === 10 ? "10-20 LPA" :
        item._id === 20 ? "20-50 LPA" :
        "Other",
      count: item.count
    }));

    res.json(formatted);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};