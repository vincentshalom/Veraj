import mongoose from "mongoose";

export async function healthCheck(req, res, next) {
  try {
    const dbState = mongoose.connection.readyState;
    const isDbConnected = dbState === 1;

    if (!isDbConnected) {
      return res.status(503).json({
        status: "failed",
        message: "Server running, but database is disconnected",
        database: "disconnected",
        uptime: `${Math.floor(process.uptime())}s`,
      });
    }

    return res.status(200).json({
      status: "success",
      message: "Server running smoothly",
      database: "connected",
      uptime: `${Math.floor(process.uptime())}s`,
    });
  } catch (error) {
    return res.status(500).json({
      status: "failed",
      message: "Internal server error",
      error: error.message,
    });
  }
}
