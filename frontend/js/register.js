// Toggle Student/Staff Forms
const studentBtn = document.getElementById('studentBtn');
const staffBtn = document.getElementById('staffBtn');
const studentForm = document.getElementById('studentForm');
const staffForm = document.getElementById('staffForm');

studentBtn.addEventListener('click', () => {
  studentForm.classList.remove('hidden');
  staffForm.classList.add('hidden');
  studentBtn.classList.add('active');
  staffBtn.classList.remove('active');
});

staffBtn.addEventListener('click', () => {
  staffForm.classList.remove('hidden');
  studentForm.classList.add('hidden');
  staffBtn.classList.add('active');
  studentBtn.classList.remove('active');
});

// Password Toggle
function togglePassword(id, btn) {
  const field = document.getElementById(id);
  field.type = field.type === 'password' ? 'text' : 'password';
  btn.textContent = field.type === 'password' ? '👁️' : '🙈';
}

// Department & Courses
const deptCourses = {
  "School of Management": ["MBA", "Ph.D. in Management"],
  "Department of Computer Science": ["M.Sc. Computer Science", "MCA", "Ph.D. Computer Science"],
  "Department of Physics": ["M.Sc. Physics", "Ph.D. Physics"],
  "Department of Chemistry": ["M.Sc. Chemistry", "Ph.D. Chemistry"],
  "Department of Mathematics": ["M.Sc. Mathematics", "Ph.D. Mathematics"],
  "Department of English": ["MA English", "Ph.D. English"],
  "Department of Electronics": ["M.Sc. Electronics", "Ph.D. Electronics"],
  "Department of Biotechnology": ["M.Sc. Biotechnology", "Ph.D. Biotechnology"]
};

const departmentSelect = document.getElementById('department');
const courseSelect = document.getElementById('course');
for (let dept in deptCourses) {
  const option = document.createElement('option');
  option.value = dept;
  option.textContent = dept;
  departmentSelect.appendChild(option);
}
departmentSelect.addEventListener('change', function () {
  const selectedDept = this.value;
  courseSelect.innerHTML = '<option value="">-- Select Course / Program --</option>';
  if (deptCourses[selectedDept]) {
    deptCourses[selectedDept].forEach(course => {
      const option = document.createElement('option');
      option.value = course;
      option.textContent = course;
      courseSelect.appendChild(option);
    });
  }
});

// Image Preview
const photoInput = document.getElementById('photo');
const preview = document.getElementById('preview');
photoInput.addEventListener('change', function () {
  const file = this.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = e => {
      preview.src = e.target.result;
      preview.style.display = 'block';
    };
    reader.readAsDataURL(file);
  }
});
