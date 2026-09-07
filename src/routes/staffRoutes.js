const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Staff = require("../models/staffModel");

const router = express.Router();

// ✅ Register Staff
router.post("/register", async (req, res) => {
  try {
    console.log("Incoming staff registration data:", req.body);

    const { staffId, name, department, email, password, role, contact } = req.body;

    // Validate
    if (!staffId || !name || !email || !password || !role) {
      return res.status(400).json({ message: "All required fields must be filled." });
    }

    // Check duplicate
    const existing = await Staff.findOne({ staffId });
    if (existing) {
      return res.status(400).json({ message: "Staff ID already exists." });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Save new staff
    const staff = new Staff({
      staffId,
      name,
      department,
      email,
      password: hashedPassword,
      role,
      contact,
    });

    await staff.save();
    res.status(201).json({ message: "Staff registered successfully" });
  } catch (err) {
  console.error("Staff registration error:", err.message);
  res.status(500).json({ error: err.message || "Failed to register staff" });
}

});


// ✅ Staff Login (Fixed)
router.post("/login", async (req, res) => {
  try {
    const { staffID, password } = req.body; // fixed naming

    // Check if staff exists
    const staff = await Staff.findOne({ staffId: staffID }); // match schema field
    if (!staff) {
      return res.status(404).json({ message: "Invalid Staff ID" });
    }

    // Validate password
    const isMatch = await bcrypt.compare(password, staff.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Incorrect Password" });
    }

    // Generate JWT (optional)
    const token = jwt.sign(
      { id: staff._id, role: staff.role },
      process.env.JWT_SECRET,
      { expiresIn: "2h" }
    );

    // ✅ Unified, clean response
    res.status(200).json({
      message: "Login successful",
      token,
      staff: {
        staffID: staff.staffId, // consistent naming for frontend
        name: staff.name,
        email: staff.email,
        role: staff.role,
        department: staff.department,
      },
    });
  } catch (error) {
    console.error("Staff login error:", error);
    res.status(500).json({ message: "Server error during login" });
  }
});

router.get("/:staffId", async (req, res) => {
  try {
    const staff = await Staff.findOne({ staffId: req.params.staffId });
    if (!staff) return res.status(404).json({ message: "Staff not found" });
    res.json(staff);
  } catch (err) {
    console.error("Error fetching staff:", err);
    res.status(500).json({ message: "Server error" });
  }
});






// const Certificate = require("../models/certificateModel");

// const hierarchyMap = {
//   bonafide: ["Course Coordinator", "Department Office Registrar", "HOD"],
//   transfer: ["Course Coordinator", "Department Office Registrar", "HOD"],
//   conduct: ["Course Coordinator", "Department Office Registrar", "HOD"],
//   provisional: ["Controller of Examination", "Vice Chancellor", "Department Office Registrar"],
//   consolidated: ["Controller of Examination", "Vice Chancellor", "Department Office Registrar"],
//   convocation: ["Assistant Registrar (Convocation Dept)", "University Registrar", "Discharge Section"]
// };

// // 📥 Get pending certificates for logged-in staff
// exports.getPendingCertificates = async (req, res) => {
//   try {
//     const { role } = req.query; // e.g., from ?role=HOD
//     const certificates = await Certificate.find({ currentApproverRole: role });
//     res.json(certificates);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

// // ✅ Approve Certificate
// exports.approveCertificate = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const { role, remarks } = req.body;

//     const certificate = await Certificate.findById(id);
//     if (!certificate) return res.status(404).json({ message: "Certificate not found" });

//     const flow = hierarchyMap[certificate.certificateType.toLowerCase()];
//     const currentIndex = flow.indexOf(role);

//     certificate.history.push({ role, action: "Approved", remarks });

//     if (currentIndex < flow.length - 1) {
//       // Move to next role
//       certificate.currentApproverRole = flow[currentIndex + 1];
//     } else {
//       // All done
//       certificate.status = "Approved";
//       certificate.currentApproverRole = "Completed";
//     }

//     await certificate.save();
//     res.json({ message: "Approved successfully", certificate });
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

// // ❌ Reject Certificate
// exports.rejectCertificate = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const { role, remarks } = req.body;

//     const certificate = await Certificate.findById(id);
//     if (!certificate) return res.status(404).json({ message: "Certificate not found" });

//     certificate.history.push({ role, action: "Rejected", remarks });
//     certificate.status = "Rejected";
//     certificate.currentApproverRole = "Stopped";

//     await certificate.save();
//     res.json({ message: "Rejected successfully" });
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };



module.exports = router;
