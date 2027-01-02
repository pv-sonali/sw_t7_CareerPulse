const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");
const request = require("supertest");
const JobListing = require("../models/JobListing");
const jobListingRoutes = require("../routes/jobListingRoutes");
const {
  getJobListings,
  getJobListingById,
} = require("../controllers/jobListingController");

const createResponse = () => ({
  statusCode: 200,
  body: null,
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(body) {
    this.body = body;
    return this;
  },
});

test("lists active jobs using title/company search, filters, and pagination", async () => {
  const originalFind = JobListing.find;
  const originalCountDocuments = JobListing.countDocuments;
  let capturedQuery;

  JobListing.find = (query) => {
    capturedQuery = query;
    const chain = {
      sort() {
        return chain;
      },
      skip(value) {
        assert.equal(value, 10);
        return chain;
      },
      limit(value) {
        assert.equal(value, 5);
        return chain;
      },
      lean() {
        return Promise.resolve([{ slug: "northstar-frontend" }]);
      },
    };
    return chain;
  };
  JobListing.countDocuments = async (query) => {
    assert.equal(query, capturedQuery);
    return 11;
  };

  try {
    const res = createResponse();
    await getJobListings({
      query: {
        search: "Dev.*",
        company: "north",
        title: "engineer",
        location: "Bengaluru",
        jobType: "Full-time",
        page: "3",
        limit: "5",
      },
    }, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.totalJobs, 11);
    assert.equal(res.body.totalPages, 3);
    assert.equal(res.body.jobs.length, 1);
    assert.equal(capturedQuery.isActive, true);
    assert.equal(capturedQuery.location.$regex, "Bengaluru");
    assert.equal(capturedQuery.jobType, "Full-time");
    assert.equal(capturedQuery.$and[0].$or[0].title.$regex, "Dev\\.\\*");
    assert.equal(capturedQuery.$and[1].company.$regex, "north");
    assert.equal(capturedQuery.$and[2].title.$regex, "engineer");
  } finally {
    JobListing.find = originalFind;
    JobListing.countDocuments = originalCountDocuments;
  }
});

test("rejects unsupported job types before querying listings", async () => {
  const originalFind = JobListing.find;
  JobListing.find = () => {
    throw new Error("Should not query for an invalid type");
  };

  try {
    const res = createResponse();
    await getJobListings({ query: { jobType: "Volunteer" } }, res);
    assert.equal(res.statusCode, 400);
    assert.ok(res.body.allowedJobTypes.includes("Full-time"));
  } finally {
    JobListing.find = originalFind;
  }
});

test("retrieves a listing by its public slug", async () => {
  const originalFindOne = JobListing.findOne;
  let capturedQuery;
  JobListing.findOne = (query) => {
    capturedQuery = query;
    return {
      lean: async () => ({ slug: "northstar-frontend" }),
    };
  };

  try {
    const res = createResponse();
    await getJobListingById({ params: { id: "Northstar-Frontend" } }, res);
    assert.equal(res.statusCode, 200);
    assert.deepEqual(capturedQuery, {
      slug: "northstar-frontend",
      isActive: true,
    });
    assert.equal(res.body.job.slug, "northstar-frontend");
  } finally {
    JobListing.findOne = originalFindOne;
  }
});

test("mounts the job listing endpoints at the expected API paths", async () => {
  const originalFind = JobListing.find;
  const originalCountDocuments = JobListing.countDocuments;
  const originalFindOne = JobListing.findOne;
  JobListing.find = () => ({
    sort() {
      return this;
    },
    skip() {
      return this;
    },
    limit() {
      return this;
    },
    lean: async () => [{ slug: "northstar-frontend" }],
  });
  JobListing.countDocuments = async () => 1;
  JobListing.findOne = () => ({
    lean: async () => ({ slug: "northstar-frontend" }),
  });

  try {
    const app = express();
    app.use("/api/jobs", jobListingRoutes);
    const listResponse = await request(app).get("/api/jobs");
    const detailResponse = await request(app).get(
      "/api/jobs/northstar-frontend"
    );

    assert.equal(listResponse.status, 200);
    assert.equal(listResponse.body.jobs[0].slug, "northstar-frontend");
    assert.equal(detailResponse.status, 200);
    assert.equal(detailResponse.body.job.slug, "northstar-frontend");
  } finally {
    JobListing.find = originalFind;
    JobListing.countDocuments = originalCountDocuments;
    JobListing.findOne = originalFindOne;
  }
});
