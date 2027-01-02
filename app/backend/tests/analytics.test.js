const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const JobApplication = require("../models/JobApplication");
const {
  getDashboardAnalytics,
  getApplicationStatusAnalytics,
  getRecentApplications,
  getInterviewStatistics,
} = require("../controllers/jobApplicationController");

const createQuery = (result) => {
  const query = {
    sort() {
      return query;
    },
    limit() {
      return query;
    },
    select() {
      return query;
    },
    lean() {
      return Promise.resolve(result);
    },
  };
  return query;
};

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

test("dashboard analytics returns totals, status counts, recent items, and interview stats", async () => {
  const originalCount = JobApplication.countDocuments;
  const originalAggregate = JobApplication.aggregate;
  const originalFind = JobApplication.find;

  JobApplication.countDocuments = async () => 4;
  JobApplication.aggregate = async () => [
    { _id: "Applied", count: 1 },
    { _id: "Under Review", count: 1 },
    { _id: "Interview Scheduled", count: 1 },
    { _id: "Selected", count: 1 },
  ];
  JobApplication.find = (query) => {
    if (query.status === "Interview Scheduled") {
      return createQuery([
        {
          companyName: "Northstar",
          jobTitle: "Developer",
          status: "Interview Scheduled",
        },
      ]);
    }
    return createQuery([
      {
        companyName: "Northstar",
        jobTitle: "Developer",
        status: "Interview Scheduled",
      },
    ]);
  };

  try {
    const req = {
      user: { id: new mongoose.Types.ObjectId().toString() },
      query: { limit: "5" },
    };
    const res = createResponse();

    await getDashboardAnalytics(req, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.totalApplications, 4);
    assert.equal(res.body.statusCounts["Interview Scheduled"], 1);
    assert.equal(res.body.interviewStatistics.interviewCount, 1);
    assert.equal(res.body.interviewStatistics.interviewPercentage, 25);
    assert.equal(res.body.recentApplications.length, 1);
  } finally {
    JobApplication.countDocuments = originalCount;
    JobApplication.aggregate = originalAggregate;
    JobApplication.find = originalFind;
  }
});

test("analytics status, recent, and interview handlers return success responses", async () => {
  const originalCount = JobApplication.countDocuments;
  const originalAggregate = JobApplication.aggregate;
  const originalFind = JobApplication.find;

  JobApplication.countDocuments = async () => 0;
  JobApplication.aggregate = async () => [];
  JobApplication.find = () => createQuery([]);

  try {
    const req = {
      user: { id: new mongoose.Types.ObjectId().toString() },
      query: { limit: "5" },
    };

    const statusRes = createResponse();
    await getApplicationStatusAnalytics(req, statusRes);
    assert.equal(statusRes.statusCode, 200);
    assert.equal(statusRes.body.totalApplications, 0);

    const recentRes = createResponse();
    await getRecentApplications(req, recentRes);
    assert.equal(recentRes.statusCode, 200);
    assert.deepEqual(recentRes.body.recentApplications, []);

    const interviewRes = createResponse();
    await getInterviewStatistics(req, interviewRes);
    assert.equal(interviewRes.statusCode, 200);
    assert.equal(interviewRes.body.interviewStats.interviewCount, 0);
  } finally {
    JobApplication.countDocuments = originalCount;
    JobApplication.aggregate = originalAggregate;
    JobApplication.find = originalFind;
  }
});
