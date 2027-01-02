const express = require("express");
const {
  getJobListings,
  getJobListingById,
} = require("../controllers/jobListingController");

const router = express.Router();

router.get("/", getJobListings);
router.get("/:id", getJobListingById);

module.exports = router;
