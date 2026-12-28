
const mongoose = require("mongoose");
const JobApplication = require("../models/JobApplication");

// Helper: get authenticated user's ID
const getUserId = (req) => req.user.id || req.user._id;

// CREATE a job application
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
      notes,
    } = req.body;

    if (!companyName || !jobTitle) {
      return res.status(400).json({
        message: "Company name and job title are required",
      });
    }

    const application = await JobApplication.create({
      user: getUserId(req),
      companyName,
      jobTitle,
      jobLocation,
      jobType,
      applicationDate,
      status,
      jobLink,
      notes,
    });

    return res.status(201).json({
      message: "Job application created successfully",
      application,
    });
  } catch (error) {
    return res.status(400).json({
      message: "Failed to create job application",
      error: error.message,
    });
  }
};

// READ all applications of logged-in user
const getApplications = async (req, res) => {
  try {
    const applications = await JobApplication.find({
      user: getUserId(req),
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      count: applications.length,
      applications,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to retrieve applications",
      error: error.message,
    });
  }
};

// READ one application by ID
const getApplicationById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid application ID",
      });
    }

    const application = await JobApplication.findOne({
      _id: id,
      user: getUserId(req),
    });

    if (!application) {
      return res.status(404).json({
        message: "Job application not found",
      });
    }

    return res.status(200).json({ application });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to retrieve application",
      error: error.message,
    });
  }
};

// UPDATE an application
const updateApplication = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid application ID",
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
      "notes",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "No valid fields provided for update",
      });
    }

    const application = await JobApplication.findOneAndUpdate(
      {
        _id: id,
        user: getUserId(req),
      },
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!application) {
      return res.status(404).json({
        message: "Job application not found",
      });
    }

    return res.status(200).json({
      message: "Job application updated successfully",
      application,
    });
  } catch (error) {
    return res.status(400).json({
      message: "Failed to update job application",
      error: error.message,
    });
  }
};

// DELETE an application
const deleteApplication = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid application ID",
      });
    }

    const application = await JobApplication.findOneAndDelete({
      _id: id,
      user: getUserId(req),
    });

    if (!application) {
      return res.status(404).json({
        message: "Job application not found",
      });
    }

    return res.status(200).json({
      message: "Job application deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to delete job application",
      error: error.message,
    });
  }
};

module.exports = {
  createApplication,
  getApplications,
  getApplicationById,
  updateApplication,
  deleteApplication,
};
