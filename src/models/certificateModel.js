// backend/src/models/certificateModel.js
const mongoose = require("mongoose");

const certificateSchema = new mongoose.Schema({
  // Student info
  studentID: { type: String, required: true }, // keep as string to match form data
  fullName: { type: String, required: true },
  type: { type: String, required: true }, // e.g., "Bonafide Certificate"

  // contact & delivery
  address: String,
  contact: String,
  mail: String,
  delivery: String,

  // uploaded file (optional)
  uploadedFile: { type: String, default: null },

  // approval flow: array of role strings in order (e.g., ["Course Coordinator", "Department Office Registrar", "Head of Department"])
  approvalFlow: { type: [String], default: [] },
  currentStage: { type: Number, default: 0 }, // index into approvalFlow

  // approvals history
  approvals: [
    {
      role: String,
      staffId: String,
      name: String,
      decision: { type: String, enum: ["Approved", "Rejected", "Pending"], default: "Pending" },
      date: Date,
      remarks: String
    }
  ],

  // status & timestamps
  status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" },
  appliedDate: { type: Date, default: Date.now },
  updatedDate: Date,
  remarks: String,

  // requiredDocs if any
  requiredDocs: [
    {
      name: String,
      filename: String
    }
  ]
});

certificateSchema.index({ studentID: 1, type: 1 }, { unique: true, partialFilterExpression: { status: { $in: ["Pending", "Approved"] } } });


// Avoid OverwriteModelError if file reloaded by nodemon
const Certificate = mongoose.models.Certificate || mongoose.model("Certificate", certificateSchema);

module.exports = Certificate;
