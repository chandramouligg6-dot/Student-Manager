/**
 * Student Manager
 * Uses arrays & objects to store student marks and calculate averages.
 * All data is stored in `students` array.
 */

// ---------- Data Store (array of objects) ----------
let students = []; // each object: { id, name, marks (array of numbers) }

// Helper: generate unique ID
let nextId = 1;
function generateId() {
  return nextId++;
}

// ---------- Core Functions (exposed globally for console) ----------

// Add a new student (name: string, marksArray: array of numbers)
function addStudentObject(name, marksArray) {
  if (!name || name.trim() === "") {
    console.error("❌ Student name cannot be empty.");
    return null;
  }
  if (!Array.isArray(marksArray)) {
    console.error("❌ Marks must be an array of numbers.");
    return null;
  }
  const validMarks = marksArray.filter(m => typeof m === 'number' && !isNaN(m));
  if (validMarks.length === 0 && marksArray.length > 0) {
    console.warn("⚠️ No valid numbers provided. Marks set to empty array.");
  }
  const newStudent = {
    id: generateId(),
    name: name.trim(),
    marks: validMarks
  };
  students.push(newStudent);
  console.log(`✅ Added student: ${newStudent.name} (ID: ${newStudent.id}) with marks: [${newStudent.marks.join(', ')}]`);
  renderStudentList();  // update UI
  return newStudent;
}

// Calculate average marks for a given student (by id)
function getStudentAverage(studentId) {
  const student = students.find(s => s.id === studentId);
  if (!student) {
    console.error(`❌ Student with ID ${studentId} not found.`);
    return null;
  }
  if (student.marks.length === 0) {
    console.warn(`⚠️ ${student.name} has no marks. Average = 0`);
    return 0;
  }
  const sum = student.marks.reduce((acc, m) => acc + m, 0);
  const avg = sum / student.marks.length;
  return Math.round(avg * 100) / 100; // rounded to 2 decimals
}

// Calculate class average (average of all student averages)
function classAverage() {
  if (students.length === 0) {
    console.log("📭 No students in the class.");
    return 0;
  }
  let totalAvg = 0;
  let countWithMarks = 0;
  for (let student of students) {
    const avg = getStudentAverage(student.id);
    if (avg !== null) {
      totalAvg += avg;
      countWithMarks++;
    }
  }
  if (countWithMarks === 0) return 0;
  const classAvg = totalAvg / countWithMarks;
  return Math.round(classAvg * 100) / 100;
}

// Get all students (returns array of objects)
function getStudents() {
  return [...students];
}

// Remove a student by id
function removeStudent(studentId) {
  const index = students.findIndex(s => s.id === studentId);
  if (index === -1) {
    console.error(`❌ Student ID ${studentId} not found.`);
    return false;
  }
  const removed = students.splice(index, 1)[0];
  console.log(`🗑️ Removed student: ${removed.name} (ID: ${removed.id})`);
  renderStudentList();
  return true;
}

// Update student marks by id
function updateMarks(studentId, newMarksArray) {
  const student = students.find(s => s.id === studentId);
  if (!student) {
    console.error(`❌ Student ID ${studentId} not found.`);
    return false;
  }
  const validMarks = newMarksArray.filter(m => typeof m === 'number' && !isNaN(m));
  student.marks = validMarks;
  console.log(`✏️ Updated marks for ${student.name}: [${validMarks.join(', ')}]`);
  renderStudentList();
  return true;
}

// Get student with highest average
function getTopPerformer() {
  if (students.length === 0) {
    console.log("No students to evaluate.");
    return null;
  }
  let topStudent = null;
  let highestAvg = -Infinity;
  for (let student of students) {
    const avg = getStudentAverage(student.id);
    if (avg > highestAvg) {
      highestAvg = avg;
      topStudent = student;
    }
  }
  return { student: topStudent, average: highestAvg };
}

// Clear all students
function clearAllStudents() {
  students = [];
  nextId = 1; // reset ID counter (optional)
  console.log("🧹 All students have been removed.");
  renderStudentList();
  document.getElementById("resultArea").innerHTML = "";
}

// ---------- Helper: render the student list in UI ----------
function renderStudentList() {
  const container = document.getElementById("studentListContainer");
  if (!container) return;

  if (students.length === 0) {
    container.innerHTML = '<p class="placeholder">✨ No students added yet. Use the form above.</p>';
    return;
  }

  let html = '';
  for (let student of students) {
    const avg = getStudentAverage(student.id);
    const avgDisplay = (avg !== null) ? `Avg: ${avg}` : 'No marks';
    const marksStr = student.marks.length ? student.marks.join(', ') : 'No marks entered';
    html += `
      <div class="student-item" data-id="${student.id}">
        <div class="student-info">
          <div class="student-name">${escapeHtml(student.name)}</div>
          <div class="student-marks">📊 Marks: [${marksStr}]</div>
          <div class="student-avg">⭐ ${avgDisplay}</div>
        </div>
        <div class="student-actions">
          <button class="edit-marks-btn" data-id="${student.id}">✏️ Edit Marks</button>
          <button class="remove-student-btn" data-id="${student.id}">🗑️ Remove</button>
        </div>
      </div>
    `;
  }
  container.innerHTML = html;

  // Attach event listeners to dynamically added buttons
  document.querySelectorAll('.remove-student-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = parseInt(btn.dataset.id);
      removeStudent(id);
    });
  });
  document.querySelectorAll('.edit-marks-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = parseInt(btn.dataset.id);
      const newMarksInput = prompt("Enter new marks (comma separated numbers):");
      if (newMarksInput !== null) {
        const marksArray = newMarksInput.split(',')
          .map(m => parseFloat(m.trim()))
          .filter(n => !isNaN(n));
        updateMarks(id, marksArray);
      }
    });
  });
}

// simple XSS protection
function escapeHtml(str) {
  return str.replace(/[&<>]/g, function(m) {
    if (m === '&') return '&amp;';
    if (m === '<') return '&lt;';
    if (m === '>') return '&gt;';
    return m;
  });
}

// ---------- UI display functions for averages ----------
function displayClassAverage() {
  const avg = classAverage();
  const resultDiv = document.getElementById("resultArea");
  if (students.length === 0) {
    resultDiv.innerHTML = "📭 No students to calculate class average.";
  } else {
    resultDiv.innerHTML = `📊 <strong>Class Average:</strong> ${avg} (based on individual student averages)`;
  }
}

function displayAllAverages() {
  if (students.length === 0) {
    document.getElementById("resultArea").innerHTML = "📭 No students added yet.";
    return;
  }
  let output = "<strong>📋 Student Averages:</strong><br>";
  students.forEach(s => {
    const avg = getStudentAverage(s.id);
    output += `• ${s.name}: ${avg !== null ? avg : 'N/A'}<br>`;
  });
  const top = getTopPerformer();
  if (top && top.student) {
    output += `<br>🏆 <strong>Top Performer:</strong> ${top.student.name} (Average: ${top.average})`;
  }
  document.getElementById("resultArea").innerHTML = output;
}

// ---------- Event Listeners & DOM ready ----------
document.addEventListener("DOMContentLoaded", () => {
  renderStudentList();

  // Add student from form
  const addBtn = document.getElementById("addBtn");
  addBtn.addEventListener("click", () => {
    const nameInput = document.getElementById("studentName");
    const marksInput = document.getElementById("studentMarks");
    const name = nameInput.value.trim();
    const marksStr = marksInput.value.trim();
    if (!name) {
      alert("Please enter a student name.");
      return;
    }
    let marksArray = [];
    if (marksStr) {
      marksArray = marksStr.split(',').map(m => parseFloat(m.trim())).filter(n => !isNaN(n));
    }
    addStudentObject(name, marksArray);
    nameInput.value = "";
    marksInput.value = "";
  });

  document.getElementById("calcClassAvgBtn").addEventListener("click", displayClassAverage);
  document.getElementById("showAllAveragesBtn").addEventListener("click", displayAllAverages);
  document.getElementById("clearAllBtn").addEventListener("click", () => {
    if (confirm("⚠️ Are you sure you want to delete ALL students?")) {
      clearAllStudents();
    }
  });
});

// Expose core functions to global window (so they can be used in console)
window.addStudentObject = addStudentObject;
window.getStudents = getStudents;
window.getStudentAverage = getStudentAverage;
window.classAverage = classAverage;
window.getTopPerformer = getTopPerformer;
window.removeStudent = removeStudent;
window.updateMarks = updateMarks;
window.clearAllStudents = clearAllStudents;

// Welcome console message
console.log("%c📚 Student Manager loaded!", "color: #ff8c42; font-size: 14px; font-weight: bold");
console.log("Available console functions: getStudents(), addStudentObject(name, marksArray), getStudentAverage(id), classAverage(), getTopPerformer(), removeStudent(id), updateMarks(id, newMarksArray), clearAllStudents()");
console.log("Example: addStudentObject('Leia', [95, 88, 92])");