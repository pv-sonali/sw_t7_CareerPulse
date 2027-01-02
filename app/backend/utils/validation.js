const applicationStatuses = require("../constants/applicationStatuses");

const isValidEmail = (value) => {
  return typeof value === "string" &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
};

const isStrongPassword = (value) => {
  return typeof value === "string" &&
    value.length >= 8 &&
    /\p{L}/u.test(value) &&
    /\p{N}/u.test(value) &&
    /[^\p{L}\p{N}\s]/u.test(value);
};

const isValidUrl = (value) => {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

const validateProfile = (body) => {
  const errors = [];
  const phone = body.phone;
  const graduationYear = body.graduationYear;

  if (phone && !/^[0-9]{10}$/.test(phone)) {
    errors.push("Phone must contain exactly 10 digits");
  }
  if (
    graduationYear !== undefined &&
    graduationYear !== null &&
    graduationYear !== "" &&
    (!Number.isInteger(Number(graduationYear)) ||
      Number(graduationYear) < 1900 ||
      Number(graduationYear) > 2100)
  ) {
    errors.push("Graduation year must be between 1900 and 2100");
  }
  for (const field of ["skills", "careerInterests"]) {
    if (body[field] !== undefined && !Array.isArray(body[field])) {
      errors.push(`${field} must be an array`);
    }
  }
  for (const field of [
    "phone",
    "education",
    "college",
    "experience",
    "preferredJobRole",
    "preferredLocation",
  ]) {
    if (body[field] !== undefined && typeof body[field] !== "string") {
      errors.push(`${field} must be a string`);
    }
  }
  return errors;
};

const validateApplication = (body, requireRequiredFields = false) => {
  const errors = [];

  if (requireRequiredFields &&
    (!body.companyName || !body.companyName.trim() ||
      !body.jobTitle || !body.jobTitle.trim())) {
    errors.push("Company name and job title are required");
  }
  if (body.companyName !== undefined &&
    (typeof body.companyName !== "string" ||
      body.companyName.trim().length > 120)) {
    errors.push("Company name must be a string of at most 120 characters");
  }
  if (body.jobTitle !== undefined &&
    (typeof body.jobTitle !== "string" ||
      body.jobTitle.trim().length > 120)) {
    errors.push("Job title must be a string of at most 120 characters");
  }
  if (body.jobLocation !== undefined &&
    (typeof body.jobLocation !== "string" ||
      body.jobLocation.length > 120)) {
    errors.push("Job location must be a string of at most 120 characters");
  }
  if (body.jobLink !== undefined && !isValidUrl(body.jobLink)) {
    errors.push("Job link must be a valid HTTP or HTTPS URL");
  }
  if (body.status !== undefined && !applicationStatuses.includes(body.status)) {
    errors.push(`Status must be one of: ${applicationStatuses.join(", ")}`);
  }
  if (body.notes !== undefined &&
    (typeof body.notes !== "string" || body.notes.length > 2000)) {
    errors.push("Notes must be a string of at most 2000 characters");
  }
  if (body.applicationDate !== undefined &&
    body.applicationDate !== null &&
    body.applicationDate !== "" &&
    Number.isNaN(Date.parse(body.applicationDate))) {
    errors.push("Application date must be valid");
  }
  return errors;
};

module.exports = {
  isValidEmail,
  isStrongPassword,
  isValidUrl,
  validateProfile,
  validateApplication,
};
