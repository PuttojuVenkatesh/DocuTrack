const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
  studentID: { type: String, required: true, unique: true },
  name: String,
  email: String,
  department: String,
  password: { type: String, required: true },
  dateJoined: { type: Date, default: Date.now },
  contact:{ type: String, required: true },
  course: { type: String, required: true },
  photo: String  // filename
});

module.exports = mongoose.model("Student", studentSchema);
