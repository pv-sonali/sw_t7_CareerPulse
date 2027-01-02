const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { test } = require("node:test");
const { readSecret } = require("../config/secrets");

test("reads and trims file-backed secrets before environment values", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "careerpulse-secret-"));
  const secretPath = path.join(directory, "secret.txt");
  const fileKey = "CAREERPULSE_TEST_SECRET_FILE";
  const valueKey = "CAREERPULSE_TEST_SECRET";
  const previousFile = process.env[fileKey];
  const previousValue = process.env[valueKey];

  try {
    fs.writeFileSync(secretPath, "  from-file\n");
    process.env[fileKey] = secretPath;
    process.env[valueKey] = "from-environment";
    assert.equal(readSecret(valueKey), "from-file");
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
    if (previousFile === undefined) delete process.env[fileKey];
    else process.env[fileKey] = previousFile;
    if (previousValue === undefined) delete process.env[valueKey];
    else process.env[valueKey] = previousValue;
  }
});

test("rejects empty file-backed secrets", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "careerpulse-secret-"));
  const secretPath = path.join(directory, "secret.txt");
  const fileKey = "CAREERPULSE_EMPTY_SECRET_FILE";
  const previousFile = process.env[fileKey];

  try {
    fs.writeFileSync(secretPath, " \n");
    process.env[fileKey] = secretPath;
    assert.throws(
      () => readSecret("CAREERPULSE_EMPTY_SECRET"),
      /CAREERPULSE_EMPTY_SECRET secret file is empty/
    );
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
    if (previousFile === undefined) delete process.env[fileKey];
    else process.env[fileKey] = previousFile;
  }
});
