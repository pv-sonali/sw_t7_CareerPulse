const nodemailer = require("nodemailer");
const { readOptionalSecret } = require("../config/secrets");

const createPasswordResetMailer = () => {
  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT);
  const user = process.env.SMTP_USER?.trim();
  const password = readOptionalSecret("SMTP_PASSWORD");
  const publicAppUrl = process.env.PUBLIC_APP_URL?.trim();

  if (!host || !Number.isInteger(port) || port < 1 || port > 65535 ||
      !user || !password || !publicAppUrl) {
    return null;
  }

  let appUrl;
  try {
    appUrl = new URL(publicAppUrl);
  } catch {
    return null;
  }

  if (!["http:", "https:"].includes(appUrl.protocol)) {
    return null;
  }

  if (process.env.NODE_ENV === "production" &&
      appUrl.protocol !== "https:" &&
      !["localhost", "127.0.0.1", "::1"].includes(appUrl.hostname)) {
    return null;
  }

  const secureSetting = process.env.SMTP_SECURE?.trim().toLowerCase();
  const secure = secureSetting ? secureSetting === "true" : port === 465;
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    requireTLS: !secure,
    auth: { user, pass: password },
  });

  return {
    verify: () => transporter.verify(),
    sendResetEmail: async (recipient, token) => {
      const resetUrl = new URL("/reset-password", appUrl);
      resetUrl.searchParams.set("token", token);
      const safeUrl = resetUrl.href.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
      const from = process.env.SMTP_FROM?.trim() || user;

      await transporter.sendMail({
        from,
        to: recipient,
        subject: "Reset your CareerPulse password",
        text: [
          "We received a request to reset your CareerPulse password.",
          `Use this link within 30 minutes: ${resetUrl.href}`,
          "If you did not request this, you can ignore this email.",
        ].join("\n\n"),
        html: [
          "<p>We received a request to reset your CareerPulse password.</p>",
          `<p><a href="${safeUrl}">Choose a new password</a></p>`,
          "<p>This link expires in 30 minutes. If you did not request this, you can ignore this email.</p>",
        ].join(""),
      });
    },
  };
};

module.exports = { createPasswordResetMailer };
