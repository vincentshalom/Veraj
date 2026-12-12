import nodemailer from "nodemailer";

// Create a transporter using SMTP
export const transporter = nodemailer.createTransport({
  host: process.env.FAKE_HOST,
  port: Number(process.env.FAKE_PORT),
  secure: false,
  auth: {
    user: process.env.FAKE_SMTP_USER,
    pass: process.env.FAKE_SMTP_PASS,
  },
});

export const sendEmail = async function (message) {
  try {
    const info = await transporter.sendMail(message);

    if (info.rejected.length > 0) {
      console.warn("Some recipients were rejected:", info.rejected);
    }
    return info;
  } catch (error) {
    switch (error.code) {
      case "ECONNECTION":
      case "ETIMEDOUT":
        console.error("Network error - retry later:", error.message);
        break;
      case "EAUTH":
        console.error("Authentication failed:", error.message);
        break;
      case "EENVELOPE":
        // error.rejected is only present when every recipient was refused
        console.error("Invalid envelope:", error.message, error.rejected || []);
        break;
      default:
        console.error("Send failed:", error.message);
    }
    throw error;
  }
};
