// backend/src/app.js
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const connectDB = require("./db");
const studentRoutes = require("./routes/studentRoutes");
const staffRoutes = require("./routes/staffRoutes");
const certificateRoutes = require("./routes/certificateRoutes");

const app = express();

// Serve the React production build when it exists, with the legacy frontend as fallback.
const REACT_FRONTEND_DIR = path.join(__dirname, "../frontend-react/dist");
const FRONTEND_DIR = fs.existsSync(REACT_FRONTEND_DIR)
  ? REACT_FRONTEND_DIR
  : path.join(__dirname, "../frontend");

// Connect DB
connectDB();

// Middleware
// For simplicity, allow all origins (works for local + Render)
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// API routes
app.use("/api/students", studentRoutes);
app.use("/api/staff", staffRoutes);
app.use("/api/certificates", certificateRoutes);

// Serve frontend static files (html, css, js, images)
app.use(express.static(FRONTEND_DIR));

// Root route - main page
app.get("/", (req, res) => {
  res.sendFile(path.join(FRONTEND_DIR, "index.html"));
});

// (Optional) Fallback: any unknown route also returns index.html
// Useful if you later add client-side routing
// app.get("*", (req, res) => {
//   res.sendFile(path.join(FRONTEND_DIR, "index.html"));
// });

// Start server
// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;
