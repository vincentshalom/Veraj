import "./dns-test.js";

import dotenv from "dotenv";
import path from "path";

// import crypto from "crypto";
// console.log(crypto.randomBytes(32).toString("hex"));

const dir = import.meta.dirname;

dotenv.config({ path: path.join(dir, "config.env") });

import app from "./src/app.js";
import { dbConnect } from "./src/config/dbConnection.js";

const conStr = process.env.DB_URL.replace(
  "<db_password>",
  process.env.DB_PASSWORD,
);

async function startServer() {
  try {
    await dbConnect(conStr);
    app.listen(process.env.PORT || 300, () =>
      console.log(`Server connection successful`),
    );
  } catch (error) {
    console.log(`Server connection failed: ${error.message}`);
  }
}

startServer();
