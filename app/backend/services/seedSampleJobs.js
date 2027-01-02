const JobListing = require("../models/JobListing");
const sampleJobs = require("../data/sampleJobs");

const seedSampleJobs = async () => {
  await JobListing.bulkWrite(
    sampleJobs.map((job) => ({
      updateOne: {
        filter: { slug: job.slug },
        update: { $setOnInsert: job },
        upsert: true,
      },
    })),
    { ordered: true }
  );
};

module.exports = seedSampleJobs;
