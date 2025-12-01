// backend/src/db.js
const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    // Use Render env var if present, else fall back to local Mongo
    const uri =
      process.env.MONGO_URI || "mongodb://127.0.0.1:27017/university_portal";

    await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log("✅ MongoDB Connected");
  } catch (err) {
    console.error("❌ MongoDB Connection Failed:", err.message);
    // Stop the app if DB is not connected (important for Render)
    process.exit(1);
  }
};

module.exports = connectDB;
