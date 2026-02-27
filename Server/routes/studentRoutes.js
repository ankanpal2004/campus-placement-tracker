// const express = require("express");
// const router = express.Router();
// const { verifyToken, authorizeRoles } = require("../middleware/authMiddleware");
// const studentController = require("../controllers/studentController");

// // Only students can access
// router.post(
//   "/student/profile",
//   verifyToken,
//   authorizeRoles("student"),
//   studentController.createOrUpdateProfile
// );

// router.get(
//   "/student/profile",
//   verifyToken,
//   authorizeRoles("student"),
//   studentController.getMyProfile
// );

// module.exports = router;

const express = require("express");
const router = express.Router();

const { verifyToken, authorizeRoles } = require("../middleware/authMiddleware");
const studentController = require("../controllers/studentController");

// ================= PROFILE =================

// Create / Update Profile
router.post(
  "/profile",
  verifyToken,
  authorizeRoles("student"),
  studentController.createOrUpdateProfile
);

// Get My Profile
router.get(
  "/profile",
  verifyToken,
  authorizeRoles("student"),
  studentController.getMyProfile
);

// ================= DASHBOARD =================

// Get Eligible Companies
router.get(
  "/companies",
  verifyToken,
  authorizeRoles("student"),
  studentController.getEligibleCompanies
);

// Apply for Company
router.post(
  "/apply/:companyId",
  verifyToken,
  authorizeRoles("student"),
  studentController.applyForCompany
);

// Get My Applications
router.get(
  "/applications",
  verifyToken,
  authorizeRoles("student"),
  studentController.getMyApplications
);

module.exports = router;