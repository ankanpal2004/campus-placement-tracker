const express = require("express");
const router = express.Router();

const { verifyToken, authorizeRoles } = require("../middleware/authMiddleware");
const adminController = require("../controllers/adminController");

// ================= COMPANY =================

// Create Company
router.post(
  "/company",
  verifyToken,
  authorizeRoles("admin"),
  adminController.createCompany
);

// ================= APPLICATION =================

// Update Application Status
router.put(
  "/application/:applicationId",
  verifyToken,
  authorizeRoles("admin"),
  adminController.updateApplicationStatus
);

// View All Applications
router.get(
  "/applications",
  verifyToken,
  authorizeRoles("admin"),
  adminController.getAllApplications
);

module.exports = router;

// Dashboard Analytics
router.get(
  "/dashboard",
  verifyToken,
  authorizeRoles("admin"),
  adminController.getDashboardStats
);

router.get(
  "/branch-analytics",
  verifyToken,
  authorizeRoles("admin"),
  adminController.getBranchAnalytics
);

router.get(
  "/company-analytics",
  verifyToken,
  authorizeRoles("admin"),
  adminController.getCompanyAnalytics
);

router.get(
  "/monthly-trends",
  verifyToken,
  authorizeRoles("admin"),
  adminController.getMonthlyTrends
);

router.get(
  "/package-distribution",
  verifyToken,
  authorizeRoles("admin"),
  adminController.getPackageDistribution
);