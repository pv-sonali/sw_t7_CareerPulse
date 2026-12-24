const JobApplication = require("../models/JobApplication");

// Create application
const createApplication = async (req, res) => {
  try {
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

    if (!companyName || !jobTitle) {
      return res.status(400).json({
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

    res.status(201).json({
      message: "Job application created successfully",
      application
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create application",
      error: error.message
    });
  }
};

// Get all applications belonging to logged-in user
const getApplications = async (req, res) => {
  try {
    const applications = await JobApplication.find({
      user: req.user.id || req.user._id
    }).sort({ createdAt: -1 });

    res.status(200).json({
      count: applications.length,
      applications
    });
  } catch (error) {
    res.status(500).json({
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
        message: "Application not found"
      });
    }

    res.status(200).json({ application });
  } catch (error) {
    res.status(400).json({
      message: "Invalid application ID",
      error: error.message
    });
  }
};

// Update application
const updateApplication = async (req, res) => {
  try {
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

    const application = await JobApplication.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id || req.user._id
      },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!application) {
      return res.status(404).json({
        message: "Application not found"
      });
    }

    res.status(200).json({
      message: "Application updated successfully",
      application
    });
  } catch (error) {
    res.status(400).json({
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
        message: "Application not found"
      });
    }

    res.status(200).json({
      message: "Job application deleted successfully"
    });
  } catch (error) {
    res.status(400).json({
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
  deleteApplication
};