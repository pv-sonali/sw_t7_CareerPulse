const test = require("node:test");
const assert = require("node:assert/strict");
const {
  isValidEmail,
  isStrongPassword,
  validateProfile,
  validateApplication,
} = require("../utils/validation");

test("validates email and strong passwords", () => {
  assert.equal(isValidEmail("person@example.com"), true);
  assert.equal(isValidEmail("invalid-email"), false);
  assert.equal(isStrongPassword("Career1"), false);
  assert.equal(isStrongPassword("CareerPulse1!"), true);
});

test("rejects invalid profile fields", () => {
  const errors = validateProfile({
    phone: "123",
    graduationYear: 1800,
    skills: "JavaScript",
  });

  assert.equal(errors.length, 3);
});

test("validates application create fields", () => {
  const errors = validateApplication(
    {
      companyName: "Northstar",
      jobTitle: "Developer",
      jobLink: "ftp://example.com/job",
      notes: "details",
    },
    true
  );

  assert.equal(errors.length, 1);
  assert.match(errors[0], /HTTP or HTTPS/i);
});

test("accepts PRD application statuses and rejects the retired Interview status", () => {
  assert.deepEqual(validateApplication({ status: "Shortlisted" }), []);
  assert.deepEqual(validateApplication({ status: "Interview Scheduled" }), []);
  assert.match(
    validateApplication({ status: "Interview" })[0],
    /Status must be one of/
  );
});
