require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const profileRoutes = require("./routes/profileRoutes");
const jobApplicationRoutes = require("./routes/jobApplicationRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/applications", jobApplicationRoutes);
app.get("/api/health", async (req, res) => {
  try {
    const mongoose = require("mongoose");

    if (mongoose.connection.readyState !== 1 ||
        !mongoose.connection.db) {
      return res.status(503).json({
        status: "unhealthy",
        database: "disconnected"
      });
    }

    await mongoose.connection.db.admin().ping({
      maxTimeMS: 2000
    });

    res.status(200).json({
      status: "healthy",
      database: "connected",
      service: "careerpulse-backend"
    });
  } catch (error) {
    res.status(503).json({
      status: "unhealthy",
      database: "unavailable"
    });
  }
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  if (!process.env.JWT_SECRET) {
    console.error(
      "JWT_SECRET is required. Set it in the root .env file or the process environment."
    );
    process.exit(1);
  }

  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();