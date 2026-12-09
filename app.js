/* Student Management System
   Data: localStorage | UI: DOM API | Weather: Open-Meteo (no API key required)
*/
"use strict";

const STORAGE_KEY = "campus_students_v1";
const THEME_KEY = "campus_theme";
const WEATHER_LOCATION = { latitude: 12.9716, longitude: 77.5946, name: "Bangalore" };

const elements = {
  tableBody: document.getElementById("studentTableBody"),
  emptyState: document.getElementById("emptyState"),
  search: document.getElementById("searchInput"),
  departmentFilter: document.getElementById("departmentFilter"),
  sort: document.getElementById("sortSelect"),
  modal: document.getElementById("studentModal"),
  form: document.getElementById("studentForm"),
  formError: document.getElementById("formError"),
  modalTitle: document.getElementById("modalTitle"),
  saveButton: document.getElementById("saveStudentButton"),
  toast: document.getElementById("toast")
};

let students = loadStudents();
let editingStudentId = null;
let toastTimer = null;

function loadStudents() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(stored) ? stored : [];
  } catch (error) {
    console.error("Could not read saved student records:", error);
    return [];
  }
}

function saveStudents() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
  } catch (error) {
    console.error("Could not save student records:", error);
    showToast("Could not save data. Check browser storage settings.");
  }
}

function gradeFor(marks) {
  if (marks >= 90) return "A+";
  if (marks >= 80) return "A";
  if (marks >= 70) return "B";
  if (marks >= 60) return "C";
  if (marks >= 50) return "D";
  return "F";
}

function gradeClass(grade) {
  if (grade === "A+" || grade === "A") return "";
  if (grade === "B") return "grade-b";
  if (grade === "C" || grade === "D") return "grade-c";
  return "grade-d";
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  })[char]);
}

function renderStudents() {
  const query = elements.search.value.trim().toLowerCase();
  const department = elements.departmentFilter.value;
  const sort = elements.sort.value;

  let visibleStudents = students
    .filter(student => student.fullName.toLowerCase().includes(query))
    .filter(student => !department || student.department === department);

  const sorters = {
    newest: (a,b) => (b.createdAt || 0) - (a.createdAt || 0),
    "name-asc": (a,b) => a.fullName.localeCompare(b.fullName),
    "name-desc": (a,b) => b.fullName.localeCompare(a.fullName),
    "marks-desc": (a,b) => Number(b.marks) - Number(a.marks),
    "marks-asc": (a,b) => Number(a.marks) - Number(b.marks)
  };
  visibleStudents.sort(sorters[sort] || sorters.newest);

  elements.tableBody.innerHTML = visibleStudents.map(student => {
    const initials = student.fullName.split(/\s+/).slice(0,2).map(part => part[0]).join("").toUpperCase();
    const grade = gradeFor(Number(student.marks));
    return `<tr>
      <td><div class="student-cell"><div class="student-avatar">${escapeHTML(initials)}</div><div><div class="student-name">${escapeHTML(student.fullName)}</div><div class="student-email">${escapeHTML(student.email)}</div></div></div></td>
      <td><span class="id-text">${escapeHTML(student.studentId)}</span></td>
      <td>${escapeHTML(student.department)}</td>
      <td>${escapeHTML(student.phone)}</td>
      <td><span class="marks-text">${Number(student.marks).toFixed(1).replace(/\.0$/,"")}</span></td>
      <td><span class="grade-pill ${gradeClass(grade)}">${grade}</span></td>
      <td><div class="row-actions"><button class="row-action" type="button" data-action="edit" data-id="${escapeHTML(student.studentId)}" aria-label="Edit ${escapeHTML(student.fullName)}" title="Edit">✎</button><button class="row-action delete" type="button" data-action="delete" data-id="${escapeHTML(student.studentId)}" aria-label="Delete ${escapeHTML(student.fullName)}" title="Delete">⌫</button></div></td>
    </tr>`;
  }).join("");

  elements.emptyState.hidden = visibleStudents.length > 0;
  document.querySelector(".table-scroll").hidden = visibleStudents.length === 0;
  document.getElementById("recordCount").textContent = `Showing ${visibleStudents.length} of ${students.length} students`;
  updateStatistics();
  updateDepartmentOptions();
}

function updateStatistics() {
  const total = students.length;
  const average = total ? students.reduce((sum, student) => sum + Number(student.marks), 0) / total : null;
  document.getElementById("totalStudents").textContent = total;
  document.getElementById("averageMarks").innerHTML = average === null ? "—<small>/ 100</small>" : `${average.toFixed(1)}<small>/ 100</small>`;
  document.getElementById("departmentCount").textContent = new Set(students.map(student => student.department)).size;
  document.getElementById("topPerformers").textContent = students.filter(student => Number(student.marks) >= 90).length;
}

function updateDepartmentOptions() {
  const current = elements.departmentFilter.value;
  const departments = [...new Set(students.map(student => student.department))].sort();
  elements.departmentFilter.innerHTML = '<option value="">All departments</option>' +
    departments.map(department => `<option value="${escapeHTML(department)}">${escapeHTML(department)}</option>`).join("");
  elements.departmentFilter.value = departments.includes(current) ? current : "";
}

function openModal(student = null) {
  editingStudentId = student ? student.studentId : null;
  elements.form.reset();
  elements.formError.textContent = "";
  elements.modalTitle.textContent = student ? "Edit student details" : "Add new student";
  elements.saveButton.innerHTML = student ? 'Update student <span>→</span>' : 'Save student <span>→</span>';
  if (student) {
    Object.keys(student).forEach(key => {
      const field = document.getElementById(key);
      if (field) field.value = student[key];
    });
    document.getElementById("studentId").readOnly = true;
  } else {
    document.getElementById("studentId").readOnly = false;
  }
  elements.modal.hidden = false;
  document.getElementById("studentId").focus();
}

function closeModal() {
  elements.modal.hidden = true;
  editingStudentId = null;
  elements.form.reset();
  document.getElementById("studentId").readOnly = false;
}

function validateStudent(data) {
  if (Object.values(data).some(value => value === "")) return "Please complete all required fields.";
  if (!/^[A-Za-z0-9_-]{3,20}$/.test(data.studentId)) return "Student ID must be 3–20 characters (letters, numbers, _ or -).";
  if (!/^[A-Za-z][A-Za-z .'-]{1,58}$/.test(data.fullName)) return "Please enter a valid full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return "Please enter a valid email address.";
  if (!/^\+?[0-9\s()-]{10,15}$/.test(data.phone)) return "Please enter a valid phone number (10–15 digits).";
  if (!Number.isFinite(data.marks) || data.marks < 0 || data.marks > 100) return "Marks must be a number between 0 and 100.";
  return "";
}

elements.form.addEventListener("submit", event => {
  event.preventDefault();
  const data = {
    studentId: document.getElementById("studentId").value.trim(),
    fullName: document.getElementById("fullName").value.trim(),
    email: document.getElementById("email").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    department: document.getElementById("department").value,
    marks: Number(document.getElementById("marks").value)
  };
  const error = validateStudent(data);
  if (error) { elements.formError.textContent = error; return; }

  if (!editingStudentId && students.some(student => student.studentId.toLowerCase() === data.studentId.toLowerCase())) {
    elements.formError.textContent = "That Student ID is already registered.";
    return;
  }

  if (editingStudentId) {
    students = students.map(student => student.studentId === editingStudentId ? { ...student, ...data } : student);
    showToast("Student details updated successfully.");
  } else {
    students.unshift({ ...data, createdAt: Date.now() });
    showToast("Student registered successfully.");
  }
  saveStudents();
  closeModal();
  renderStudents();
});

function handleTableAction(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const student = students.find(item => item.studentId === button.dataset.id);
  if (!student) return;

  if (button.dataset.action === "edit") {
    openModal(student);
  } else if (button.dataset.action === "delete") {
    if (window.confirm(`Delete ${student.fullName} (${student.studentId})? This action cannot be undone.`)) {
      students = students.filter(item => item.studentId !== student.studentId);
      saveStudents();
      renderStudents();
      showToast("Student record deleted.");
    }
  }
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => elements.toast.classList.remove("show"), 2800);
}

function setTheme(theme) {
  document.body.classList.toggle("dark", theme === "dark");
  document.getElementById("themeToggle").textContent = theme === "dark" ? "☀" : "☾";
  localStorage.setItem(THEME_KEY, theme);
}

function initTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY) || "light";
  setTheme(savedTheme);
}

/* Weather API: async/await + Fetch API for Bangalore. */
const weatherCodes = {
  0:["Clear sky","☀"],1:["Mainly clear","🌤"],2:["Partly cloudy","⛅"],3:["Overcast","☁"],
  45:["Foggy","🌫"],48:["Depositing rime fog","🌫"],51:["Light drizzle","🌦"],53:["Drizzle","🌦"],
  55:["Dense drizzle","🌧"],61:["Slight rain","🌦"],63:["Moderate rain","🌧"],65:["Heavy rain","🌧"],
  71:["Slight snow","🌨"],73:["Moderate snow","🌨"],75:["Heavy snow","❄"],80:["Rain showers","🌦"],
  81:["Moderate showers","🌧"],82:["Heavy showers","⛈"],95:["Thunderstorm","⛈"],96:["Thunderstorm with hail","⛈"],99:["Severe thunderstorm","⛈"]
};

async function fetchWeather(latitude, longitude, locationName) {
  const status = document.getElementById("weatherStatus");
  status.textContent = "Updating weather…";
  document.getElementById("weatherTemperature").textContent = "…";
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Weather service returned ${response.status}`);
    const result = await response.json();
    if (!result.current) throw new Error("Weather data is unavailable.");
    const current = result.current;
    const [description, icon] = weatherCodes[current.weather_code] || ["Current conditions","🌤"];
    document.getElementById("weatherLocation").textContent = locationName;
    document.getElementById("weatherDescription").textContent = `${description} · Humidity ${current.relative_humidity_2m}%`;
    document.getElementById("weatherIcon").textContent = icon;
    document.getElementById("weatherTemperature").textContent = `${Math.round(current.temperature_2m)}°`;
    document.getElementById("weatherFeels").textContent = `${Math.round(current.apparent_temperature)}°`;
    document.getElementById("weatherWind").textContent = `${Math.round(current.wind_speed_10m)} km/h`;
    status.textContent = "Live weather · Open-Meteo";
  } catch (error) {
    console.error("Weather request failed:", error);
    document.getElementById("weatherLocation").textContent = "Weather unavailable";
    document.getElementById("weatherDescription").textContent = "Please check your connection and try again.";
    document.getElementById("weatherIcon").textContent = "☁";
    document.getElementById("weatherTemperature").textContent = "—°";
    document.getElementById("weatherFeels").textContent = "—°";
    document.getElementById("weatherWind").textContent = "— km/h";
    status.textContent = "Could not load weather data";
  }
}

async function loadWeather() {
  await fetchWeather(WEATHER_LOCATION.latitude, WEATHER_LOCATION.longitude, WEATHER_LOCATION.name);
}

// Events: input/change, click, and delegated table actions.
elements.search.addEventListener("input", renderStudents);
elements.departmentFilter.addEventListener("change", renderStudents);
elements.sort.addEventListener("change", renderStudents);
elements.tableBody.addEventListener("click", handleTableAction);
document.getElementById("addStudentTop").addEventListener("click", () => openModal());
document.getElementById("addStudentButton").addEventListener("click", () => openModal());
document.getElementById("emptyAddButton").addEventListener("click", () => openModal());
document.getElementById("closeModal").addEventListener("click", closeModal);
document.getElementById("cancelModal").addEventListener("click", closeModal);
document.getElementById("themeToggle").addEventListener("click", () => setTheme(document.body.classList.contains("dark") ? "light" : "dark"));
document.getElementById("refreshWeather").addEventListener("click", loadWeather);
elements.modal.addEventListener("click", event => { if (event.target === elements.modal) closeModal(); });
document.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;
  if (!elements.modal.hidden) closeModal();
});

document.getElementById("todayDate").textContent = new Intl.DateTimeFormat("en", { weekday:"short", month:"short", day:"numeric", year:"numeric" }).format(new Date());
document.getElementById("year").textContent = new Date().getFullYear();
initTheme();
renderStudents();
loadWeather();
