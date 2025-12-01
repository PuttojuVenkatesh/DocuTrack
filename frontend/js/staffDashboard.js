// Sidebar navigation switching
const sidebarLinks = document.querySelectorAll('.sidebar-link');
const sections = document.querySelectorAll('.content-section');

sidebarLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();

    sidebarLinks.forEach(l => l.classList.remove('active'));
    sections.forEach(s => s.classList.remove('active'));

    link.classList.add('active');
    const target = document.getElementById(link.dataset.section);
    if (target) target.classList.add('active');
  });
});

// Logout
document.getElementById('logoutBtn').addEventListener('click', () => {
  alert('You have logged out successfully!');
  window.location.href = 'login.html';
});

(async function(){
 // ==============================
// STAFF DASHBOARD SESSION CHECK
// ==============================

const staffID = localStorage.getItem("staffID");
const staffRole = localStorage.getItem("staffRole");
const staffName = localStorage.getItem("staffName") || "";
const staffDept = localStorage.getItem("staffDept") || "";

// If nothing in storage -> force login
if (!staffID || !staffRole) {
  alert("Please login as staff first.");
  window.location.href = "login.html";
  throw new Error("No staff session found");
}


// ✅ Only redirect if absolutely nothing is stored
if (!staffID || !staffRole) {
  alert("Please login as staff first.");
  window.location.href = "login.html";
  throw new Error("No staff session found");
}

// Debug log (you can remove later)
console.log("Staff Session =>", { staffID, staffName, staffRole, staffDept });


  const container = document.getElementById('mainContent') || document.body;

  async function loadPending() {
  try {
    const res = await fetch(`https://docutrack-9l82.onrender.com/api/certificates/pending?role=${encodeURIComponent(staffRole)}`);
    if (!res.ok) throw new Error('Failed to fetch');
    const certs = await res.json();

    const pendingSection = document.querySelector('#pending tbody');
    if (!pendingSection) return;
    pendingSection.innerHTML = "";

    if (certs.length === 0) {
      pendingSection.innerHTML = `<tr><td colspan="6">No pending applications for your role.</td></tr>`;
      return;
    }

    pendingSection.innerHTML = certs.map(c => `
      <tr data-id="${c._id}">
        <td>${c.fullName} (${c.studentID})</td>
        <td>${new Date(c.appliedDate).toLocaleString()}</td>
        <td>${c.type}</td>
        <td>${c.status}</td>
        <td><input type="text" placeholder="remarks" class="remark-input"></td>
        <td>
          <button class="approve-btn">Approve</button>
          <button class="reject-btn">Reject</button>
          ${c.uploadedFile ? `<a href="https://docutrack-9l82.onrender.com/uploads/${c.uploadedFile}" target="_blank">View File</a>` : ''}
        </td>
      </tr>
    `).join('');
  } catch (err) {
    console.error(err);
    alert("Error loading pending applications");
  }
}


  // delegate clicks
  document.addEventListener('click', async (e) => {
    if (e.target.matches('.approve-btn') || e.target.matches('.reject-btn')) {
      const tr = e.target.closest('tr');
      const id = tr.dataset.id;
      const remark = tr.querySelector('.remark-input').value || '';
      const decision = e.target.matches('.approve-btn') ? 'Approved' : 'Rejected';
      try {
        const res = await fetch(`https://docutrack-9l82.onrender.com/api/certificates/approve/${id}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ staffID, staffName, role: staffRole, decision, remarks: remark })
        });
        const data = await res.json();
       if (res.ok && data.message) {
  alert("✅ " + data.message);
  loadPending();
  await loadApproved();
} else {
  alert("❌ " + (data.message || 'Action failed'));
}

      } catch (err) {
        console.error(err);
        alert('Server error');
      }
    }
  });

  document.getElementById('roleDisplay').textContent = staffRole;


  // initial load
  loadPending();
  // optionally: poll every 20s
  setInterval(loadPending, 20000);
})();




const role = localStorage.getItem("staffRole");

fetch(`/api/certificates/pending?role=${role}`)
  .then(res => res.json())
  .then(data => {
    // display all pending certs for this staff
  });

function approveCertificate(id) {
  fetch(`/api/certificates/approve/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ role, remarks: "All okay" }),
  }).then(() => location.reload());
}


async function loadApproved() {
          try {
    const response = await fetch(`/api/certificates/approved?role=${encodeURIComponent(role)}`);
    const approved = await response.json();
    const tbody = document.getElementById("approvedTableBody");
    tbody.innerHTML = "";

    approved.forEach(cert => {
      // find the approval entry that matches the staff's role
      const myApproval = cert.approvals.find(
        a => a.role.toLowerCase().replace(/\s+/g, "") === role.toLowerCase().replace(/\s+/g, "")
      );

      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${cert.fullName} (${cert.studentID})</td>
        <td>${cert.type}</td>
        <td>${myApproval?.name || role}</td>
        <td>${myApproval?.date ? new Date(myApproval.date).toLocaleString() : "—"}</td>
        <td>${myApproval?.remarks || "—"}</td>
      `;
      tbody.appendChild(row);
    });
  } catch (err) {
    console.error("Error loading approved applications:", err);
  }
  

}

loadApproved();
setInterval(loadApproved, 20000); // optional periodic refresh



