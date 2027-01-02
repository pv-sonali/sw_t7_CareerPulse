
const mongoose = require("mongoose");
const { readSecret } = require("./secrets");

const connectDB = async () => {
  try {
    const mongoURI = readSecret("MONGO_URI");

    if (!mongoURI) {
      throw new Error("MONGO_URI_FILE or MONGO_URI is required");
    }

    await mongoose.connect(mongoURI);

    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
