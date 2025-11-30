// backend/src/routes/certificateRoutes.js
const express = require("express");
const router = express.Router();
const upload = require("../middleware/certUpload");

const {
  applyCertificate,
  getStudentCertificates,
  getPendingCertificates,
  approveCertificate,
  getApprovedCertificates
} = require("../controllers/certificateController");

// Apply (supports file upload if required)
router.post("/apply", upload.single("noDueFile"), applyCertificate);

// Get certificates for student
router.get("/student/:studentID", getStudentCertificates);

// Get pending for role (?role=Department+Office+Registrar)
router.get("/pending", getPendingCertificates);

// Approve or reject
router.post("/approve/:id", approveCertificate);
router.put("/approve/:id", approveCertificate);

// Get approved for role
router.get("/approved", getApprovedCertificates);

// ===== Certificate Analysis =====
router.get("/analysis", async (req, res) => {
  try {
    const Certificate = require("../models/certificateModel");
    const { role } = req.query;

    const approved = await Certificate.countDocuments({ status: "Approved", "approvals.role": role });
    const pending = await Certificate.countDocuments({ status: "Pending", "approvals.role": role });
    const rejected = await Certificate.countDocuments({ status: "Rejected", "approvals.role": role });

    res.json({ approved, pending, rejected });
  } catch (err) {
    console.error("Error fetching analysis data:", err);
    res.status(500).json({ message: "Server error fetching analysis data" });
  }
});


module.exports = router;
