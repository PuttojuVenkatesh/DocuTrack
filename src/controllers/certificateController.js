// backend/src/controllers/certificateController.js
const Certificate = require("../models/certificateModel");
const Student = require("../models/studentModel");

// ------------------ Helper: Map certificate types ------------------
function getFlowForType(type) {
  const t = (type || "").toLowerCase();
  if (t.includes("transfer") || t.includes("bonafide") || t.includes("conduct")) {
    return ["Course Coordinator", "Department Office Registrar", "Head of Department"];
  }
  if (t.includes("provisional") || t.includes("consolidated")) {
    return ["Controller of Examination", "Vice-Chancellor", "Department Office Registrar"];
  }
  if (t.includes("convocation")) {
    return ["Assistant Registrar of Convocation Department", "University Registrar", "Discharge Section"];
  }
  return ["Course Coordinator", "Department Office Registrar", "Head of Department"];
}

// ------------------ APPLY ------------------
const applyCertificate = async (req, res) => {
  try {
    const body = req.body || {};
    const studentID = body.studentID || body.studentId;
    const fullName = body.fullName;
    const type = body.type || body.certificateType || body.certificate;
    const address = body.address;
    const contact = body.contact;
    const mail = body.mail;
    const delivery = body.delivery;

    if (!studentID || !fullName || !type) {
      return res.status(400).json({ message: "Missing required fields (studentID, fullName, type)" });
    }

    // ✅ Prevent duplicate applications for same certificate type by same student
const existing = await Certificate.findOne({
  studentID,
  type,
  status: { $in: ["Pending", "Approved"] } // Already applied or approved
});

if (existing) {
  return res.status(400).json({
    message: "You have already applied or got this certificate approved. Duplicate applications are not allowed."
  });
}


    const flow = getFlowForType(type);
    const requiredDocs = [];

    if (["transfer", "bonafide", "conduct"].some(x => type.toLowerCase().includes(x))) {
      if (!req.file) {
        return res.status(400).json({ message: "No Due file is required for this certificate type." });
      }
      requiredDocs.push({ name: "no_due_certificate", filename: req.file.filename });
    }

    const cert = new Certificate({
      studentID,
      fullName,
      type,
      address,
      contact,
      mail,
      delivery,
      uploadedFile: req.file ? req.file.filename : null,
      approvalFlow: flow,
      currentStage: 0,
      requiredDocs,
      status: "Pending",
      appliedDate: new Date(),
      updatedDate: new Date()
    });

    await cert.save();
    res.status(201).json({ message: "Certificate applied successfully", cert });
  } catch (err) {
    console.error("Error applying certificate:", err);
    res.status(500).json({ message: "Server error while applying certificate." });
  }
};

// ------------------ GET student certificates ------------------
const getStudentCertificates = async (req, res) => {
  try {
    const studentID = req.params.studentID || req.params.studentId;
    if (!studentID) return res.status(400).json({ message: "studentID required" });
    const certs = await Certificate.find({ studentID }).sort({ appliedDate: -1 });
    res.json(certs);
  } catch (err) {
    console.error("Error fetching student certificates:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ------------------ GET pending for role ------------------
const getPendingCertificates = async (req, res) => {
  try {
    const { role } = req.query;
    if (!role) return res.status(400).json({ message: "role query param required" });

    const cleanRole = role.trim().toLowerCase();
    const allPending = await Certificate.find({ status: { $nin: ["Approved", "Rejected"] } }).sort({ appliedDate: -1 });

    const pendingForRole = allPending.filter(cert => {
      const idx = typeof cert.currentStage === "number" ? cert.currentStage : 0;
      const currentApprover = (cert.approvalFlow && cert.approvalFlow[idx]) || null;
      if (!currentApprover) return false;
      return currentApprover.trim().toLowerCase().replace(/\s+/g, "") === cleanRole.replace(/\s+/g, "");
    });

    res.json(pendingForRole);
  } catch (err) {
    console.error("Error fetching pending:", err);
    res.status(500).json({ message: "Server error" });
  }
};


  // ------------------ APPROVE / REJECT ------------------
const approveCertificate = async (req, res) => {
  try {
    const id = req.params.id;
    const { decision, staffName, role, remarks, staffId } = req.body;

    if (!decision || !role) {
      return res.status(400).json({ message: "decision and role are required" });
    }

    const cert = await Certificate.findById(id);
    if (!cert) return res.status(404).json({ message: "Certificate not found" });

    // ✅ Find existing approval for same staff role (this was missing earlier!)
    const existingApproval = cert.approvals.find(
      a => a.role.toLowerCase().replace(/\s+/g, "") === role.toLowerCase().replace(/\s+/g, "")
    );

    if (existingApproval) {
      // update the same approval instead of pushing duplicate
      existingApproval.decision = decision;
      existingApproval.date = new Date();
      existingApproval.remarks = remarks || "";
      existingApproval.name = staffName || existingApproval.name;
      existingApproval.staffId = staffId || existingApproval.staffId;
    } else {
      // create new approval entry
      cert.approvals.push({
        role,
        staffId: staffId || null,
        name: staffName || null,
        decision: decision === "Approved" ? "Approved" : "Rejected",
        date: new Date(),
        remarks: remarks || ""
      });
    }

    // handle next stage or final decision
    if (decision === "Approved") {
      const nextStage = (cert.currentStage || 0) + 1;
      if (nextStage < cert.approvalFlow.length) {
        cert.currentStage = nextStage;
        cert.status = "Pending";
      } else {
        cert.status = "Approved";
      }
    } else if (decision === "Rejected") {
      cert.status = "Rejected";
    }

    cert.updatedDate = new Date();
    await cert.save();

    // ✅ Update student model tracker if final approval or rejection
if (Student) {
  try {
    const updateFields = {
      trackerStatus: cert.status,
      trackerUpdatedAt: new Date(),
    };

    // Optionally store last processed certificate info
    if (cert.status === "Approved" || cert.status === "Rejected") {
      updateFields.lastCertificateType = cert.type;
      updateFields.lastCertificateDecision = cert.status;
    }

    await Student.updateOne(
      { studentID: cert.studentID },
      { $set: updateFields }
    );

    console.log(`Student tracker updated for ${cert.studentID}: ${cert.status}`);
  } catch (err) {
    console.warn("⚠️ Could not update student tracker:", err.message);
  }
}


    res.json({ message: "Status updated successfully", cert });
  } catch (err) {
    console.error("Error approving/rejecting:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
};


// ------------------ GET approved certificates (for staff role) ------------------
const getApprovedCertificates = async (req, res) => {
  try {
    const { role } = req.query;
    if (!role) return res.status(400).json({ message: "Role query parameter required" });

    const approved = await Certificate.find({
      "approvals": {
        $elemMatch: {
          role: { $regex: new RegExp(role, "i") },
          decision: "Approved"
        }
      }
    }).sort({ updatedDate: -1 });

    res.json(approved);
  } catch (err) {
    console.error("Error fetching approved certificates:", err);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  applyCertificate,
  getStudentCertificates,
  getPendingCertificates,
  approveCertificate,
  getApprovedCertificates
};
