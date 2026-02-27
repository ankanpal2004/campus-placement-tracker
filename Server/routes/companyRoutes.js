const express = require("express");
const router = express.Router();

const { verifyToken, authorizeRoles } = require("../middleware/authMiddleware");
const Company = require("../models/Company");

// Admin Only Route
router.post(
  "/create",
  verifyToken,
  authorizeRoles("admin"),
  async (req, res) => {
    try {
      const company = new Company(req.body);
      await company.save();

      res.status(201).json(company);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

module.exports = router;