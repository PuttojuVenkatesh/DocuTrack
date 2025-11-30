const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const upload = require("../middleware/upload");
const Student = require("../models/studentModel");

const router = express.Router();

// Register
router.post("/register", upload.single("photo"), async (req, res) => {
  try {
    // req.body contains text fields, req.file contains uploaded file
    const { studentID, name, email, department, password, contact, course} = req.body;
    // basic validation:
    if (!studentID || !password) return res.status(400).json({ message: "studentID and password required" });

    // check duplicate
    const existing = await Student.findOne({ studentID });
    if (existing) return res.status(409).json({ message: "Student ID already registered" });

    // hash password
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

    const photoFilename = req.file ? req.file.filename : null;

    const student = new Student({
      studentID,
      name,
      email,
      department,
      password: hashed,
      photo: photoFilename,
      contact, 
      course
    });

    await student.save();
    return res.status(201).json({ message: "Student registered successfully" });
  } catch (err) {
    console.error("Student register error:", err);
    // Multer file-filter errors arrive here as Error, send readable message
    return res.status(500).json({ message: err.message || "Server error" });
  }
});

// Login
// ✅ Student Login API (fixed)
// ✅ Corrected Student Login Route
router.post("/login", async (req, res) => {
  try {
    const { studentID, password } = req.body;
    console.log("🟢 Login API hit with:", studentID);

    // find student by ID only
    const student = await Student.findOne({ studentID });
    if (!student) {
      return res.status(400).json({ message: "Invalid ID or password" });
    }

    // compare hashed password
    const isMatch = await bcrypt.compare(password, student.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid ID or password" });
    }

    // login success
    res.status(200).json({
      message: "Login successful",
      student: {
        studentID: student.studentID,
        name: student.name,
        email: student.email,
        department: student.department,
        contact: student.contact,
        course: student.course,
        photo: student.photo
      }
    });
  } catch (err) {
    console.error("❌ Login server error:", err);
    res.status(500).json({ message: "Server error. Please try again later." });
  }
});





// Fetch all students (for staff dashboard)
router.get("/all", async (req, res) => {
  const students = await Student.find();
  res.json(students);
});

// Fetch single student by ID (for dashboard)
router.get("/:studentID", async (req, res) => {
  try {
    const student = await Student.findOne({ studentID: req.params.studentID });
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json(student);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});


module.exports = router;
