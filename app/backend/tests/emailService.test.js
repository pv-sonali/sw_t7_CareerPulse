const assert = require("node:assert/strict");
const { test } = require("node:test");
const { createPasswordResetMailer } = require("../services/emailService");

test("password reset mailer is unavailable without SMTP settings", () => {
  const keys = [
    "SMTP_HOST",
    "SMTP_PORT",
    "SMTP_SECURE",
    "SMTP_USER",
    "SMTP_PASSWORD",
    "SMTP_PASSWORD_FILE",
    "SMTP_FROM",
    "PUBLIC_APP_URL",
    "NODE_ENV",
  ];
  const originalValues = Object.fromEntries(
    keys.map((key) => [key, process.env[key]])
  );

  try {
    keys.forEach((key) => delete process.env[key]);
    assert.equal(createPasswordResetMailer(), null);
  } finally {
    keys.forEach((key) => {
      if (originalValues[key] === undefined) delete process.env[key];
      else process.env[key] = originalValues[key];
    });
  }
});
