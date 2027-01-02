const mongoose = require("mongoose");

const jobTypes = ["Full-time", "Part-time", "Internship", "Contract", "Remote"];

const jobListingSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    company: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    location: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    jobType: {
      type: String,
      enum: jobTypes,
      required: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    eligibilityRequirements: {
      type: [String],
      default: [],
    },
    jobLink: {
      type: String,
      trim: true,
      default: "",
    },
    postedDate: {
      type: Date,
      default: Date.now,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

jobListingSchema.index({ isActive: 1, postedDate: -1 });

module.exports = mongoose.model("JobListing", jobListingSchema);
