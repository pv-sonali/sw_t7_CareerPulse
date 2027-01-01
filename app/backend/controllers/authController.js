
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { isValidEmail, isStrongPassword } = require("../utils/validation");
const { createPasswordResetMailer } = require("../services/emailService");

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
  );
};

const generateRefreshToken = () => crypto.randomBytes(48).toString("hex");

const hashToken = (token) => crypto
  .createHash("sha256")
  .update(token)
  .digest("hex");

const setRefreshCookie = (res, refreshToken) => {
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

const issueSession = async (res, user) => {
  const token = generateToken(user._id);
  const refreshToken = generateRefreshToken();
  user.refreshTokenHash = hashToken(refreshToken);
  await user.save();
  setRefreshCookie(res, refreshToken);
  return token;
};

// USER REGISTRATION
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "A valid email address is required",
      });
    }

    if (!isStrongPassword(password)) {
      return res.status(400).json({
        success: false,
        message:
          "Password must be at least 8 characters and contain at least one letter, number, and symbol.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check whether user already exists
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    const token = await issueSession(res, user);

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    console.error("Registration error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error during registration",
    });
  }
};

// USER LOGIN
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "A valid email address is required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Find user and include password for comparison
    const user = await User.findOne({
      email: normalizedEmail,
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Compare entered password with hashed password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = await issueSession(res, user);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error during login",
    });
  }
};

const refreshSession = async (req, res) => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: "Refresh session is missing",
      });
    }

    const refreshTokenHash = hashToken(refreshToken);
    const user = await User.findOne({ refreshTokenHash }).select("+refreshTokenHash");

    if (!user) {
      res.clearCookie("refreshToken");
      return res.status(401).json({
        success: false,
        message: "Refresh session is invalid or expired",
      });
    }

    const token = await issueSession(res, user);
    return res.status(200).json({ success: true, token });
  } catch (error) {
    console.error("Refresh session error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to refresh session",
    });
  }
};

const logoutUser = async (req, res) => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    if (refreshToken) {
      await User.updateOne(
        { refreshTokenHash: hashToken(refreshToken) },
        { $set: { refreshTokenHash: null } }
      );
    }

    res.clearCookie("refreshToken");
    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    console.error("Logout error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to log out",
    });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const email = typeof req.body.email === "string"
      ? req.body.email.trim().toLowerCase()
      : "";

    let mailer;
    if (process.env.NODE_ENV === "production") {
      mailer = createPasswordResetMailer();
      if (!mailer) {
        console.error("Password reset email is unavailable because SMTP settings are incomplete.");
        return res.status(503).json({
          success: false,
          message: "Password reset email is temporarily unavailable. Please try again later.",
        });
      }

      try {
        await mailer.verify();
      } catch (error) {
        console.error("Password reset SMTP verification failed:", error.message);
        return res.status(503).json({
          success: false,
          message: "Password reset email is temporarily unavailable. Please try again later.",
        });
      }
    }

    if (email) {
      const user = await User.findOne({ email }).select("+resetPasswordTokenHash +resetPasswordExpires");

      if (user) {
        const resetToken = crypto.randomBytes(32).toString("hex");
        user.resetPasswordTokenHash = hashToken(resetToken);
        user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000);
        await user.save();

        if (process.env.NODE_ENV !== "production") {
          return res.status(200).json({
            success: true,
            message: "If the email exists, password reset instructions will be sent.",
            resetToken,
          });
        }

        try {
          await mailer.sendResetEmail(user.email, resetToken);
        } catch (error) {
          console.error("Password reset email delivery failed:", error.message);
          return res.status(502).json({
            success: false,
            message: "Unable to send password reset email. Please try again later.",
          });
        }
      }
    }

    return res.status(200).json({
      success: true,
      message: "If the email exists, password reset instructions will be sent.",
    });
  } catch (error) {
    console.error("Forgot password error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to process password reset request",
    });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    if (typeof token !== "string" || !isStrongPassword(password)) {
      return res.status(400).json({
        success: false,
        message: "A valid reset token and strong password are required.",
      });
    }

    const user = await User.findOne({
      resetPasswordTokenHash: hashToken(token),
      resetPasswordExpires: { $gt: new Date() },
    }).select("+password +resetPasswordTokenHash +resetPasswordExpires");

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Reset token is invalid or expired",
      });
    }

    user.password = await bcrypt.hash(password, 12);
    user.resetPasswordTokenHash = null;
    user.resetPasswordExpires = null;
    user.refreshTokenHash = null;
    await user.save();

    res.clearCookie("refreshToken");
    return res.status(200).json({
      success: true,
      message: "Password reset successfully. Please log in again.",
    });
  } catch (error) {
    console.error("Reset password error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to reset password",
    });
  }
};

// GET LOGGED-IN USER
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Get profile error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve user profile",
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
  refreshSession,
  logoutUser,
  forgotPassword,
  resetPassword,
};
