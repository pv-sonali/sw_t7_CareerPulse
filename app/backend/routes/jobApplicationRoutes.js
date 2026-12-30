const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  createApplication,
  getApplications,
  getApplicationById,
  updateApplication,
  deleteApplication,
  getDashboardAnalytics,
  getApplicationStatusAnalytics,
  getRecentApplications,
  getInterviewStatistics
} = require("../controllers/jobApplicationController");

router.get("/analytics", authMiddleware, getDashboardAnalytics);
router.get("/analytics/status", authMiddleware, getApplicationStatusAnalytics);
router.get("/analytics/recent", authMiddleware, getRecentApplications);
router.get("/analytics/interviews", authMiddleware, getInterviewStatistics);
router.post("/", authMiddleware, createApplication);
router.get("/", authMiddleware, getApplications);
router.get("/:id", authMiddleware, getApplicationById);
router.put("/:id", authMiddleware, updateApplication);
router.delete("/:id", authMiddleware, deleteApplication);

module.exports = router;