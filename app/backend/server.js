require("dotenv").config();

const { readSecret } = require("./config/secrets");
const jwtSecret = readSecret("JWT_SECRET");

if (jwtSecret) {
  process.env.JWT_SECRET = jwtSecret;
}

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const profileRoutes = require("./routes/profileRoutes");
const jobApplicationRoutes = require("./routes/jobApplicationRoutes");
const jobListingRoutes = require("./routes/jobListingRoutes");
const seedSampleJobs = require("./services/seedSampleJobs");
const migrateApplicationStatuses = require("./services/migrateApplicationStatuses");

const app = express();

const allowedOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin: allowedOrigins.length > 0
    ? allowedOrigins
    : ["http://localhost", "http://localhost:5173"],
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication attempts. Please try again later.",
  },
});

app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);
app.use("/api/auth/forgot-password", authLimiter);

app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/applications", jobApplicationRoutes);
app.use("/api/jobs", jobListingRoutes);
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
  if (!jwtSecret) {
    console.error(
      "JWT_SECRET is required. Set JWT_SECRET_FILE or JWT_SECRET in the environment."
    );
    process.exit(1);
  }

  await connectDB();
  await migrateApplicationStatuses();
  await seedSampleJobs();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();