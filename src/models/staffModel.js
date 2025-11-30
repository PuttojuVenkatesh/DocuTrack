const mongoose = require("mongoose");

const staffSchema = new mongoose.Schema({
  staffId: { type: String, required: [true, 'Staff ID is required'], trim:true, unique: true },
  name: { type: String, required: true },
  department: { type: String, required: true },
  email: { type: String, required: true },
  password: { type: String, required: true },
  dateJoined: { type: Date, default: Date.now },
    role: {
    type: String,
    enum: [
      "Course Coordinator",
      "Department Office Registrar",
      "Head of Department",
      "Vice-Chancellor",
      "Assistant Registrar of Convocation Department",
      "University Registrar",
      "Discharge Section",
      "Controller of Examination"
    ],
    required: true
  },        // ✅ new field (default Staff)
  contact: { type: String, required: true }
});

module.exports = mongoose.model("Staff", staffSchema);
