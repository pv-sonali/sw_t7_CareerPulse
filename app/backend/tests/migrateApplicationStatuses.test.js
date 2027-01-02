const test = require("node:test");
const assert = require("node:assert/strict");
const JobApplication = require("../models/JobApplication");
const migrateApplicationStatuses = require("../services/migrateApplicationStatuses");

test("maps the old Interview status to the PRD Interview Scheduled status", async () => {
  const originalUpdateMany = JobApplication.updateMany;
  let capturedArguments;
  JobApplication.updateMany = async (...args) => {
    capturedArguments = args;
    return { modifiedCount: 2 };
  };

  try {
    await migrateApplicationStatuses();
    assert.deepEqual(capturedArguments, [
      { status: "Interview" },
      { $set: { status: "Interview Scheduled" } },
    ]);
  } finally {
    JobApplication.updateMany = originalUpdateMany;
  }
});
