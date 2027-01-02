const fs = require("fs");

const readSecret = (name) => {
  const filePath = process.env[`${name}_FILE`];

  if (filePath) {
    const secret = fs.readFileSync(filePath, "utf8").trim();

    if (!secret) {
      throw new Error(`${name} secret file is empty`);
    }

    return secret;
  }

  return process.env[name];
};

const readOptionalSecret = (name) => {
  const filePath = process.env[`${name}_FILE`];

  if (filePath) {
    const secret = fs.readFileSync(filePath, "utf8").trim();
    return secret || undefined;
  }

  return process.env[name] || undefined;
};

module.exports = { readSecret, readOptionalSecret };
