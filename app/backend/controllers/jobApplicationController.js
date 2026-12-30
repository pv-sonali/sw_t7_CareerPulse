
const mongoose = require("mongoose");
const JobApplication = require("../models/JobApplication");
const { validateApplication } = require("../utils/validation");

const allowedStatuses = [
  "Applied",
  "Under Review",
  "Interview",
  "Selected",
  "Rejected"
];

const getAnalyticsForUser = async (userId, recentLimit = 5) => {
  const normalizedLimit = Math.min(Math.max(Number(recentLimit) || 5, 1), 20);
  const userObjectId = new mongoose.Types.ObjectId(userId);

  const [
    totalApplications,
    statusSummary,
    recentApplications,
    interviewApplications
  ] = await Promise.all([
    JobApplication.countDocuments({ user: userObjectId }),
    JobApplication.aggregate([
      { $match: { user: userObjectId } },
      { $group: { _id: "$status", count: { $sum: 1 } } }
    ]),
    JobApplication.find({ user: userObjectId })
      .sort({ createdAt: -1, _id: -1 })
      .limit(normalizedLimit)
      .select("companyName jobTitle jobLocation jobType status applicationDate createdAt")
      .lean(),
    JobApplication.find({
      user: userObjectId,
      status: "Interview"
    })
      .sort({ applicationDate: -1, createdAt: -1 })
      .select("companyName jobTitle jobLocation applicationDate status")
      .lean()
  ]);

  const statusCounts = allowedStatuses.reduce((acc, statusName) => {
    acc[statusName] = 0;
    return acc;
  }, {});

  statusSummary.forEach((entry) => {
    if (Object.prototype.hasOwnProperty.call(statusCounts, entry._id)) {
      statusCounts[entry._id] = entry.count;
    }
  });

  const interviewCount = statusCounts.Interview;
  const interviewPercentage = totalApplications === 0
    ? 0
    : Number(((interviewCount / totalApplications) * 100).toFixed(2));

  return {
    totalApplications,
    statusCounts,
    applicationsByStatus: statusCounts,
    recentApplications,
    interviewStatistics: {
      interviewCount,
      totalApplications,
      interviewPercentage,
      applications: interviewApplications
    },
    interviewStats: {
      interviewCount,
      interviewPercentage
    }
  };
};

// Get dashboard analytics
const getDashboardAnalytics = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const analytics = await getAnalyticsForUser(
      userId,
      req.query.limit
    );

    return res.status(200).json({
      success: true,
      message: "Dashboard analytics retrieved successfully",
      ...analytics
    });
  } catch (error) {
    console.error("Dashboard analytics error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve dashboard analytics",
      error: error.message
    });
  }
};

// Get total applications and status breakdown
const getApplicationStatusAnalytics = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const analytics = await getAnalyticsForUser(userId, 1);

    return res.status(200).json({
      success: true,
      totalApplications: analytics.totalApplications,
      statusCounts: analytics.statusCounts,
      applicationsByStatus: analytics.applicationsByStatus
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve application status analytics"
    });
  }
};

// Get recent applications
const getRecentApplications = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const analytics = await getAnalyticsForUser(userId, req.query.limit);

    return res.status(200).json({
      success: true,
      recentApplications: analytics.recentApplications
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve recent applications"
    });
  }
};

// Get interview statistics
const getInterviewStatistics = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const analytics = await getAnalyticsForUser(userId, 1);

    return res.status(200).json({
      success: true,
      interviewStatistics: analytics.interviewStatistics,
      interviewStats: analytics.interviewStats
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve interview statistics"
    });
  }
};

// Create application
const createApplication = async (req, res) => {
  try {
    const validationErrors = validateApplication(req.body, true);
    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid application data",
        errors: validationErrors,
      });
    }

    const {
      companyName,
      jobTitle,
      jobLocation,
      jobType,
      applicationDate,
      status,
      jobLink,
      notes
    } = req.body;

    if (!companyName || !companyName.trim() || !jobTitle || !jobTitle.trim()) {
      return res.status(400).json({
        success: false,
        message: "Company name and job title are required"
      });
    }

    const application = await JobApplication.create({
      user: req.user.id || req.user._id,
      companyName,
      jobTitle,
      jobLocation,
      jobType,
      applicationDate,
      status,
      jobLink,
      notes
    });

    return res.status(201).json({
      success: true,
      message: "Job application created successfully",
      application
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Failed to create application",
      error: error.message
    });
  }
};

// Get applications with search, filters, pagination and sorting
const getApplications = async (req, res) => {
  try {
    const {
      search = "",
      status,
      location,
      page = "1",
      limit = "10",
      sortBy = "createdAt",
      sortOrder = "desc"
    } = req.query;

    // Validate search and location
    if (
      typeof search !== "string" ||
      typeof location !== "undefined" && typeof location !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Search and location must be strings"
      });
    }

    // Validate pagination
    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (
      !Number.isInteger(pageNumber) ||
      !Number.isInteger(limitNumber) ||
      pageNumber < 1 ||
      limitNumber < 1 ||
      limitNumber > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Page must be positive and limit must be between 1 and 100"
      });
    }

    // Validate sort field
    const allowedSortFields = [
      "createdAt",
      "applicationDate",
      "companyName",
      "jobTitle",
      "status"
    ];

    if (!allowedSortFields.includes(sortBy)) {
      return res.status(400).json({
        success: false,
        message: "Invalid sort field",
        allowedSortFields
      });
    }

    // Validate sort order
    if (!["asc", "desc"].includes(sortOrder)) {
      return res.status(400).json({
        success: false,
        message: "Sort order must be asc or desc"
      });
    }

    // Validate application status
    const allowedStatuses = [
      "Applied",
      "Under Review",
      "Interview",
      "Selected",
      "Rejected"
    ];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status",
        allowedStatuses
      });
    }

    // Only retrieve applications belonging to logged-in user
    const userId = req.user.id || req.user._id;
    const query = {
      user: userId
    };

    // Search company name and job title
    if (search.trim()) {
      const escapedSearch = search.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      query.$or = [
        {
          companyName: {
            $regex: escapedSearch,
            $options: "i"
          }
        },
        {
          jobTitle: {
            $regex: escapedSearch,
            $options: "i"
          }
        }
      ];
    }

    // Filter by application status
    if (status) {
      query.status = status;
    }

    // Filter by job location
    if (location && location.trim()) {
      const escapedLocation = location.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      query.jobLocation = {
        $regex: escapedLocation,
        $options: "i"
      };
    }

    // Calculate pagination
    const skip = (pageNumber - 1) * limitNumber;

    // Sorting configuration
    const sort = {
      [sortBy]: sortOrder === "asc" ? 1 : -1,
      _id: 1
    };

    // Retrieve applications, filtered total count, and overall status breakdown simultaneously
    const [applications, totalApplications, statusSummary] = await Promise.all([
      JobApplication.find(query)
        .sort(sort)
        .skip(skip)
        .limit(limitNumber)
        .lean(),

      JobApplication.countDocuments(query),

      JobApplication.aggregate([
        { $match: { user: new mongoose.Types.ObjectId(userId) } },
        { $group: { _id: "$status", count: { $sum: 1 } } }
      ])
    ]);

    const statusCounts = allowedStatuses.reduce((acc, statusName) => {
      acc[statusName] = 0;
      return acc;
    }, {});

    statusSummary.forEach((entry) => {
      if (Object.prototype.hasOwnProperty.call(statusCounts, entry._id)) {
        statusCounts[entry._id] = entry.count;
      }
    });

    const totalAllApplications = Object.values(statusCounts).reduce(
      (sum, count) => sum + count,
      0
    );

    return res.status(200).json({
      success: true,
      message: "Applications retrieved successfully",
      count: applications.length,
      totalApplications,
      totalAllApplications,
      statusCounts,
      totalPages: Math.ceil(totalApplications / limitNumber),
      currentPage: pageNumber,
      limit: limitNumber,
      hasNextPage: pageNumber * limitNumber < totalApplications,
      hasPreviousPage: pageNumber > 1,
      applications
    });

  } catch (error) {
    console.error("Get applications error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve applications",
      error: error.message
    });
  }
};

// Get one application
const getApplicationById = async (req, res) => {
  try {
    const application = await JobApplication.findOne({
      _id: req.params.id,
      user: req.user.id || req.user._id
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found"
      });
    }

    return res.status(200).json({
      success: true,
      application
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Invalid application ID",
      error: error.message
    });
  }
};

// Update application
const updateApplication = async (req, res) => {
  try {
    const validationErrors = validateApplication(req.body);
    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid application data",
        errors: validationErrors,
      });
    }
    const allowedFields = [
      "companyName",
      "jobTitle",
      "jobLocation",
      "jobType",
      "applicationDate",
      "status",
      "jobLink",
      "notes"
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update"
      });
    }

    const application = await JobApplication.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id || req.user._id
      },
      { $set: updates },
      {
        new: true,
        runValidators: true
      }
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Application updated successfully",
      application
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Failed to update application",
      error: error.message
    });
  }
};

// Delete application
const deleteApplication = async (req, res) => {
  try {
    const application = await JobApplication.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id || req.user._id
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Job application deleted successfully"
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Failed to delete application",
      error: error.message
    });
  }
};

module.exports = {
  createApplication,
  getApplications,
  getApplicationById,
  updateApplication,
  deleteApplication,
  getDashboardAnalytics,
  getApplicationStatusAnalytics,
  getRecentApplications,
  getInterviewStatistics
};
