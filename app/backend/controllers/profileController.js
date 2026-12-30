const User = require("../models/User");
const { validateProfile } = require("../utils/validation");

// Get logged-in user's profile
const getProfile = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;

    const user = await User.findById(userId).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.status(200).json({
      message: "Profile retrieved successfully",
      profile: user
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to retrieve profile",
      error: error.message
    });
  }
};

// Create or complete logged-in user's profile
const createProfile = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const profileErrors = validateProfile(req.body);

    if (profileErrors.length > 0) {
      return res.status(400).json({
        message: "Invalid profile data",
        errors: profileErrors,
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    const fields = [
      "phone",
      "education",
      "college",
      "graduationYear",
      "skills",
      "experience",
      "careerInterests",
      "preferredJobRole",
      "preferredLocation"
    ];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        user[field] = req.body[field];
      }
    });

    await user.save();

    res.status(201).json({
      message: "Profile created successfully",
      profile: user
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create profile",
      error: error.message
    });
  }
};

// Update logged-in user's profile
const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const profileErrors = validateProfile(req.body);

    if (profileErrors.length > 0) {
      return res.status(400).json({
        message: "Invalid profile data",
        errors: profileErrors,
      });
    }

    const fields = [
      "phone",
      "education",
      "college",
      "graduationYear",
      "skills",
      "experience",
      "careerInterests",
      "preferredJobRole",
      "preferredLocation"
    ];

    const updates = {};

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: updates },
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.status(200).json({
      message: "Profile updated successfully",
      profile: user
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update profile",
      error: error.message
    });
  }
};

module.exports = {
  getProfile,
  createProfile,
  updateProfile
};