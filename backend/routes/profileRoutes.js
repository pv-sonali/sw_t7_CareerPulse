const express = require("express");
const router = express.Router();

const {
  getProfile,
  createProfile,
  updateProfile
} = require("../controllers/profileController");

const authMiddleware = require("../middleware/authMiddleware");

router.get("/", authMiddleware, getProfile);
router.post("/", authMiddleware, createProfile);
router.put("/", authMiddleware, updateProfile);

module.exports = router;