// backend/config/db.js

import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

const mongoURI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/rolextaskdb";

mongoose
  .connect(mongoURI, {  })
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err);
    process.exit(1);
  });

export default mongoose;
