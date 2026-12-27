const USERS_KEY = "campuscare_users_v1";
const CMP_KEY = "campuscare_complaints_v1";
const SESSION_KEY = "campuscare_session_v1";

const defaultUsers = [
  { id: "CS-034", name: "Eman Fatima", dept: "CS", pass: "1234", role: "student" },
  { id: "admin", name: "Campus Admin", dept: "Admin", pass: "admin123", role: "admin" }
];

const getUsers = () => JSON.parse(localStorage.getItem(USERS_KEY) || "null") || (() => {
  localStorage.setItem(USERS_KEY, JSON.stringify(defaultUsers));
  return defaultUsers;
})();

const getComplaints = () => JSON.parse(localStorage.getItem(CMP_KEY) || "[]");
const saveComplaints = (items) => localStorage.setItem(CMP_KEY, JSON.stringify(items));
const getSession = () => JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
const setSession = (s) => localStorage.setItem(SESSION_KEY, JSON.stringify(s));

const authScreen = document.getElementById("authScreen");
const landingScreen = document.getElementById("landingScreen");
const portalApp = document.getElementById("portalApp");
const authMsg = document.getElementById("authMsg");

function showScreen(active) {
  [authScreen, landingScreen, portalApp].forEach(el => el.classList.add("hidden"));
  active.classList.remove("hidden");
}

function syncScreens() {
  const session = getSession();
  if (!session) return showScreen(authScreen);
  if (!session.enteredPortal) {
    document.getElementById("landingRoleLabel").textContent =
      session.role === "admin" ? "Administrator" : "Student";
    document.getElementById("landingUserText").textContent = `${session.id} — ${session.name}`;
    document.getElementById("enterPortalBtn").textContent =
      session.role === "admin" ? "Enter Admin Dashboard" : "Enter Student Portal";
    return showScreen(landingScreen);
  }
  document.getElementById("sessionBadge").textContent = `${session.id} (${session.role})`;
  document.getElementById("listHeading").textContent =
    session.role === "admin" ? "All Complaints (Admin)" : "My Complaints";
  renderPortal();
  showScreen(portalApp);
}

document.getElementById("tabLogin").onclick = () => {
  document.getElementById("tabLogin").classList.add("active");
  document.getElementById("tabRegister").classList.remove("active");
  document.getElementById("loginForm").classList.remove("hidden");
  document.getElementById("registerForm").classList.add("hidden");
  authMsg.textContent = "";
};

document.getElementById("tabRegister").onclick = () => {
  document.getElementById("tabRegister").classList.add("active");
  document.getElementById("tabLogin").classList.remove("active");
  document.getElementById("registerForm").classList.remove("hidden");
  document.getElementById("loginForm").classList.add("hidden");
  authMsg.textContent = "";
};

document.getElementById("loginForm").onsubmit = (e) => {
  e.preventDefault();
  const role = document.getElementById("loginRole").value;
  const id = document.getElementById("loginUser").value.trim();
  const pass = document.getElementById("loginPass").value;
  const user = getUsers().find(u => u.role === role && u.id.toLowerCase() === id.toLowerCase() && u.pass === pass);
  if (!user) {
    authMsg.textContent = "Invalid credentials or role.";
    return;
  }
  setSession({ ...user, enteredPortal: false });
  syncScreens();
};

document.getElementById("registerForm").onsubmit = (e) => {
  e.preventDefault();
  const users = getUsers();
  const id = document.getElementById("regId").value.trim();
  if (users.some(u => u.id.toLowerCase() === id.toLowerCase())) {
    authMsg.textContent = "Student ID already exists.";
    return;
  }
  const newUser = {
    id,
    name: document.getElementById("regName").value.trim(),
    dept: document.getElementById("regDept").value.trim(),
    pass: document.getElementById("regPass").value,
    role: "student"
  };
  users.push(newUser);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  setSession({ ...newUser, enteredPortal: false });
  syncScreens();
};

document.getElementById("enterPortalBtn").onclick = () => {
  const s = getSession();
  if (!s) return;
  setSession({ ...s, enteredPortal: true });
  syncScreens();
};

function logout() {
  localStorage.removeItem(SESSION_KEY);
  syncScreens();
}
document.getElementById("landingLogoutBtn").onclick = logout;
document.getElementById("logoutBtn").onclick = logout;

document.getElementById("complaintForm").onsubmit = (e) => {
  e.preventDefault();
  const session = getSession();
  const items = getComplaints();
  const id = `CMP-${1001 + items.length}`;
  items.unshift({
    id,
    studentId: session.id,
    studentName: session.name,
    title: document.getElementById("cmpTitle").value.trim(),
    dept: document.getElementById("cmpDept").value,
    location: document.getElementById("cmpLocation").value.trim(),
    desc: document.getElementById("cmpDesc").value.trim(),
    status: "Submitted",
    createdAt: new Date().toLocaleString()
  });
  saveComplaints(items);
  e.target.reset();
  document.getElementById("submitMsg").textContent = `Saved! Tracking ID: ${id}`;
  renderPortal();
};

document.getElementById("trackBtn").onclick = () => {
  const q = document.getElementById("trackIdInput").value.trim().toUpperCase();
  const found = getComplaints().find(c => c.id === q);
  document.getElementById("trackResult").textContent = found
    ? `${found.id} | ${found.title} | ${found.dept} | Status: ${found.status}`
    : "Complaint ID not found.";
};

document.getElementById("exportBtn").onclick = () => {
  const lines = getComplaints().map(c =>
    `${c.id} | ${c.studentId} | ${c.dept} | ${c.status} | ${c.title}`
  );
  const blob = new Blob([lines.join("\n") || "No complaints"], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "complaints.txt";
  a.click();
  URL.revokeObjectURL(url);
};

function renderPortal() {
  const session = getSession();
  const all = getComplaints();
  const visible = session.role === "admin" ? all : all.filter(c => c.studentId === session.id);

  document.getElementById("statTotal").textContent = visible.length;
  document.getElementById("statPending").textContent = visible.filter(c => c.status === "Submitted").length;
  document.getElementById("statProgress").textContent = visible.filter(c => c.status === "In Progress").length;
  document.getElementById("statResolved").textContent = visible.filter(c => c.status === "Resolved").length;

  const list = document.getElementById("complaintList");
  list.innerHTML = visible.length ? "" : "<p>No complaints yet.</p>";

  visible.forEach(c => {
    const row = document.createElement("div");
    row.className = "cmp-item";
    row.innerHTML = `
      <div>
        <strong>${c.id} — ${c.title}</strong>
        <div class="hint">${c.dept} • ${c.location} • ${c.studentId}</div>
        <p>${c.desc}</p>
      </div>
      <div>
        <strong>${c.status}</strong>
        ${session.role === "admin" ? `
          <select data-id="${c.id}" class="status-select">
            <option ${c.status === "Submitted" ? "selected" : ""}>Submitted</option>
            <option ${c.status === "In Progress" ? "selected" : ""}>In Progress</option>
            <option ${c.status === "Resolved" ? "selected" : ""}>Resolved</option>
            <option ${c.status === "Closed" ? "selected" : ""}>Closed</option>
          </select>` : ""}
      </div>
    `;
    list.appendChild(row);
  });

  list.querySelectorAll(".status-select").forEach(sel => {
    sel.onchange = () => {
      const updated = getComplaints().map(c => c.id === sel.dataset.id ? { ...c, status: sel.value } : c);
      saveComplaints(updated);
      renderPortal();
    };
  });
}

syncScreens();