const fs = require("fs");
const rootUsername = fs.readFileSync("/run/secrets/mongo_root_username", "utf8").trim();
const rootPassword = fs.readFileSync("/run/secrets/mongo_root_password", "utf8").trim();
const appUsername = fs.readFileSync("/run/secrets/mongo_app_username", "utf8").trim();
const appPassword = fs.readFileSync("/run/secrets/mongo_app_password", "utf8").trim();

const isAuthenticated = (database, username, password) => {
  try {
    const result = database.auth(username, password);
    return result === 1 || result === true || result?.ok === 1;
  } catch (error) {
    if (error.code === 18 || error.codeName === "AuthenticationFailed") {
      return false;
    }
    throw error;
  }
};

const adminDatabase = db.getSiblingDB("admin");
if (!isAuthenticated(adminDatabase, rootUsername, rootPassword)) {
  adminDatabase.createUser({
    user: rootUsername,
    pwd: rootPassword,
    roles: [{ role: "root", db: "admin" }],
  });
  if (!isAuthenticated(adminDatabase, rootUsername, rootPassword)) {
    throw new Error("Could not authenticate MongoDB root user after initialization");
  }
}

const appDatabase = db.getSiblingDB("careerpulse");
const existingAppUser = appDatabase.getUser(appUsername);
if (!existingAppUser) {
  appDatabase.createUser({
    user: appUsername,
    pwd: appPassword,
    roles: [{ role: "readWrite", db: "careerpulse" }],
  });
} else if (!isAuthenticated(appDatabase, appUsername, appPassword)) {
  throw new Error("Existing MongoDB application user credentials do not match the mounted secrets");
}
