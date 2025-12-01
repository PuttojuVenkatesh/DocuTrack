// ==============================
// SWITCH BETWEEN STUDENT / STAFF
// ==============================
const studentBtn = document.getElementById("studentBtn");
const staffBtn = document.getElementById("staffBtn");
const studentForm = document.getElementById("studentForm");
const staffForm = document.getElementById("staffForm");

studentBtn.addEventListener("click", () => {
  studentForm.classList.remove("hidden");
  staffForm.classList.add("hidden");
  studentBtn.classList.add("active");
  staffBtn.classList.remove("active");
  studentBtn.setAttribute("aria-pressed", "true");
  staffBtn.setAttribute("aria-pressed", "false");
});

staffBtn.addEventListener("click", () => {
  staffForm.classList.remove("hidden");
  studentForm.classList.add("hidden");
  staffBtn.classList.add("active");
  studentBtn.classList.remove("active");
  staffBtn.setAttribute("aria-pressed", "true");
  studentBtn.setAttribute("aria-pressed", "false");
});

// ==============================
// PASSWORD EYE TOGGLE
// ==============================
document.querySelectorAll(".eye-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const targetId = btn.getAttribute("data-target");
    const input = document.getElementById(targetId);
    const eye = btn.querySelector(".eye");
    const eyeSlash = btn.querySelector(".eye-slash");

    if (input.type === "password") {
      input.type = "text";
      eye.style.display = "inline";
      eyeSlash.style.display = "none";
    } else {
      input.type = "password";
      eye.style.display = "none";
      eyeSlash.style.display = "inline";
    }
  });
});

// ==============================
// AUTO-FILL LAST ENTERED IDs
// ==============================
window.addEventListener("DOMContentLoaded", () => {
  const savedStudentID = localStorage.getItem("lastStudentID") || "";
  const savedStaffID = localStorage.getItem("lastStaffID") || "";
  if (savedStudentID) document.getElementById("studentID").value = savedStudentID;
  if (savedStaffID) document.getElementById("staffID").value = savedStaffID;
});

// ==============================
// STUDENT LOGIN HANDLER
// ==============================
document.getElementById("studentForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const studentID = document.getElementById("studentID").value;
  const password = document.getElementById("studentPass").value;

  localStorage.setItem("lastStudentID", studentID);

  try {
    const res = await fetch("https://docutrack-9l82.onrender.com/api/students/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentID, password }),
    });

    const data = await res.json();

    if (res.ok) {
      // ✅ Save student info for dashboard
      localStorage.setItem("studentID", data.student.studentID);
      localStorage.setItem("studentName", data.student.name);
      localStorage.setItem("studentDept", data.student.department);

      alert("Login successful!");
      window.location.href = "studentDashboard.html";
    } else {
      alert(data.message || "Invalid Student ID or Password");
    }
  } catch (err) {
    console.error(err);
    alert("Server error. Please try again later.");
  }
});



 // ==============================
// STAFF LOGIN HANDLER (Fixed)
// ==============================
// ==============================
// STAFF LOGIN HANDLER (FINAL FIXED)
// ==============================
