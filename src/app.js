// backend/src/app.js
const express = require("express");
const cors = require("cors");
const path = require("path");

const connectDB = require("./db");
const studentRoutes = require("./routes/studentRoutes");
const staffRoutes = require("./routes/staffRoutes");


const app = express();

// Connect DB
connectDB();

// Middleware
app.use(cors({
  origin: ["http://127.0.0.1:5501", "http://localhost:5501"],
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// API routes
app.use("/api/students", studentRoutes);
app.use("/api/staff", staffRoutes);
const certificateRoutes = require("./routes/certificateRoutes");
app.use("/api/certificates", certificateRoutes);

// Serve frontend
app.use(express.static(path.join(__dirname, "../../frontend")));
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../../frontend/index.html"));
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));

module.exports = app;
