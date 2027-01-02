const mongoose = require("mongoose");
const JobListing = require("../models/JobListing");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getJobListings = async (req, res) => {
  const {
    search = "",
    company = "",
    title = "",
    location = "",
    jobType = "",
    page = "1",
    limit = "10",
  } = req.query;

  if ([search, company, title, location, jobType, page, limit]
    .some((value) => typeof value !== "string")) {
    return res.status(400).json({
      success: false,
      message: "Search, filter, and pagination values must be strings",
    });
  }

  const pageNumber = Number(page);
  const limitNumber = Number(limit);
  const allowedJobTypes = JobListing.schema.path("jobType").enumValues;

  if (!Number.isInteger(pageNumber) || pageNumber < 1 ||
    !Number.isInteger(limitNumber) || limitNumber < 1 || limitNumber > 100) {
    return res.status(400).json({
      success: false,
      message: "Page must be a positive integer and limit must be between 1 and 100",
    });
  }

  if (jobType && !allowedJobTypes.includes(jobType)) {
    return res.status(400).json({
      success: false,
      message: "Invalid job type",
      allowedJobTypes,
    });
  }

  const query = { isActive: true };
  const clauses = [];

  if (search.trim()) {
    const escapedSearch = escapeRegex(search.trim());
    clauses.push({
      $or: [
        { title: { $regex: escapedSearch, $options: "i" } },
        { company: { $regex: escapedSearch, $options: "i" } },
      ],
    });
  }

  for (const [field, value] of [["company", company], ["title", title]]) {
    if (value.trim()) {
      clauses.push({
        [field]: { $regex: escapeRegex(value.trim()), $options: "i" },
      });
    }
  }

  if (location.trim()) {
    query.location = {
      $regex: escapeRegex(location.trim()),
      $options: "i",
    };
  }
  if (jobType) query.jobType = jobType;
  if (clauses.length > 0) query.$and = clauses;

  try {
    const skip = (pageNumber - 1) * limitNumber;
    const [jobs, totalJobs] = await Promise.all([
      JobListing.find(query)
        .sort({ postedDate: -1, _id: 1 })
        .skip(skip)
        .limit(limitNumber)
        .lean(),
      JobListing.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      message: "Job listings retrieved successfully",
      count: jobs.length,
      totalJobs,
      totalPages: Math.ceil(totalJobs / limitNumber),
      currentPage: pageNumber,
      limit: limitNumber,
      jobs,
    });
  } catch (error) {
    console.error("Get job listings error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve job listings",
    });
  }
};

const getJobListingById = async (req, res) => {
  try {
    const lookup = mongoose.isValidObjectId(req.params.id)
      ? { _id: req.params.id, isActive: true }
      : { slug: req.params.id.toLowerCase(), isActive: true };
    const job = await JobListing.findOne(lookup).lean();

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job listing not found",
      });
    }

    return res.status(200).json({
      success: true,
      job,
    });
  } catch (error) {
    console.error("Get job listing error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve job listing",
    });
  }
};

module.exports = {
  getJobListings,
  getJobListingById,
};
