const test = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");
const protect = require("../middleware/authMiddleware");

test("protect rejects missing bearer token", () => {
  const req = { headers: {} };
  let statusCode;
  const res = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };

  protect(req, res, () => assert.fail("next should not be called"));
  assert.equal(statusCode, 401);
});

test("protect accepts a valid bearer token", () => {
  process.env.JWT_SECRET = "test-secret";
  const token = jwt.sign({ id: "user-123" }, process.env.JWT_SECRET);
  const req = { headers: { authorization: `Bearer ${token}` } };
  let nextCalled = false;
  const res = {
    status() {
      return this;
    },
    json() {
      return this;
    },
  };

  protect(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(req.user.id, "user-123");
});
