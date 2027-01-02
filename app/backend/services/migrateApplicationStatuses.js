const JobApplication = require("../models/JobApplication");

const migrateApplicationStatuses = async () => {
  const result = await JobApplication.updateMany(
    { status: "Interview" },
    { $set: { status: "Interview Scheduled" } }
  );

  if (result.modifiedCount > 0) {
    console.log(
      `Migrated ${result.modifiedCount} application status value(s) to Interview Scheduled`
    );
  }
};

module.exports = migrateApplicationStatuses;
