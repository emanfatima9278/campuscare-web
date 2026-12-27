const USERS_KEY = "campuscare_users_v1";
const SESSION_KEY = "campuscare_session_v1";
const COMPLAINTS_KEY = "campuscare_complaints_v1";

const defaultUsers = [
  { name: "Eman Fatima", rollNo: "BCSM-F24-034", loginId: "CS-034", password: "1234", role: "student" },
  { name: "Campus Admin", rollNo: "ADMIN-01", loginId: "admin", password: "admin123", role: "admin" }
];

const seedComplaints = [
  {
    id: "CMP-1001",
    studentName: "Eman Fatima",
    studentId: "BCSM-F24-034",
    title: "Computer Lab 3 Internet Issue",
    dept: "Computer Science",
    location: "Lab 3, CS Block",
    desc: "System 07 has no internet connection during lab.",
    status: "In Progress"
  }
];

function getUsers() {
  const raw = localStorage.getItem(USERS_KEY);
  if (!raw) {
    localStorage.setItem(USERS_KEY, JSON.stringify(defaultUsers));
    return defaultUsers;
  }
  return JSON.parse(raw);
}

function getComplaints() {
  const raw = localStorage.getItem(COMPLAINTS_KEY);
  if (!raw) {
    localStorage.setItem(COMPLAINTS_KEY, JSON.stringify(seedComplaints));
    return seedComplaints;
  }
  return JSON.parse(raw);
}

function saveComplaints(items) {
  localStorage.setItem(COMPLAINTS_KEY, JSON.stringify(items));
}

const authScreen = document.getElementById("authScreen");
const landingScreen = document.getElementById("landingScreen");
const portalApp = document.getElementById("portalApp");
const loginTabBtn = document.getElementById("loginTabBtn");
const registerTabBtn = document.getElementById("registerTabBtn");
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

loginTabBtn.addEventListener("click", () => {
  loginTabBtn.classList.add("active");
  registerTabBtn.classList.remove("active");
  loginForm.classList.remove("hidden");
  registerForm.classList.add("hidden");
});

registerTabBtn.addEventListener("click", () => {
  registerTabBtn.classList.add("active");
  loginTabBtn.classList.remove("active");
  registerForm.classList.remove("hidden");
  loginForm.classList.add("hidden");
});

function syncScreens() {
  const session = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
  authScreen.classList.add("hidden");
  landingScreen.classList.add("hidden");
  portalApp.classList.add("hidden");

  if (!session) {
    authScreen.classList.remove("hidden");
    return;
  }

  document.getElementById("welcomeTitle").textContent = `Welcome, ${session.name}`;
  const regNo = session.rollNo || "BCSM-F24-034"; document.getElementById("welcomeMeta").textContent = `Registration No: ${regNo} • Role: ${session.role}`;
  const regNo = session.rollNo || "BCSM-F24-034"; document.getElementById("sessionBadge").textContent = `${session.name} • Reg No: ${regNo}`;
  landingScreen.classList.remove("hidden");
}

loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const role = document.getElementById("loginRole").value;
  const idVal = document.getElementById("loginId").value.trim();
  const passVal = document.getElementById("loginPass").value;
  const users = getUsers();

  const found = users.find(
    (u) => u.role === role && (u.loginId === idVal || u.rollNo === idVal) && u.password === passVal
  );

  if (!found) {
    alert("Invalid credentials. Try CS-034 / 1234 or admin / admin123.");
    return;
  }

  localStorage.setItem(SESSION_KEY, JSON.stringify(found));
  syncScreens();
});

registerForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const users = getUsers();
  const name = document.getElementById("regName").value.trim();
  const rollNo = document.getElementById("regRoll").value.trim();
  const password = document.getElementById("regPass").value;
  const newUser = { name, rollNo, loginId: rollNo, password, role: "student" };
  users.push(newUser);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  localStorage.setItem(SESSION_KEY, JSON.stringify(newUser));
  syncScreens();
});

document.getElementById("enterPortalBtn").addEventListener("click", () => {
  const session = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
  if (!session) return;
  landingScreen.classList.add("hidden");
  portalApp.classList.remove("hidden");

  if (session.role === "admin") {
    document.getElementById("adminPanel").classList.remove("hidden");
    document.getElementById("studentPortal").classList.add("hidden");
  } else {
    document.getElementById("adminPanel").classList.add("hidden");
    document.getElementById("studentPortal").classList.remove("hidden");
  }
  renderPortal();
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem(SESSION_KEY);
  syncScreens();
});

document.querySelectorAll(".tab-btn[data-view]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const viewId = btn.dataset.view;
    document.querySelectorAll(".student-view").forEach((v) => v.classList.add("hidden"));
    document.querySelectorAll(".tab-btn[data-view]").forEach((b) => b.classList.remove("active"));
    document.getElementById(viewId).classList.remove("hidden");
    btn.classList.add("active");
    renderPortal();
  });
});

document.getElementById("complaintForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const session = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
  const items = getComplaints();
  const nextNum = 1001 + items.length;
  const item = {
    id: `CMP-${nextNum}`,
    studentName: session ? session.name : "Eman Fatima",
    studentId: session ? session.rollNo : "BCSM-F24-034",
    title: document.getElementById("cmpTitle").value.trim(),
    dept: document.getElementById("cmpDept").value.trim(),
    location: document.getElementById("cmpLocation").value.trim(),
    desc: document.getElementById("cmpDesc").value.trim(),
    status: "Submitted"
  };
  items.unshift(item);
  saveComplaints(items);
  e.target.reset();
  alert(`Submitted! Tracking ID: ${item.id}`);
  renderPortal();
});

document.getElementById("trackBtn").addEventListener("click", () => {
  const query = document.getElementById("trackInput").value.trim().toUpperCase();
  const match = getComplaints().find((c) => c.id.toUpperCase() === query);
  const box = document.getElementById("trackResult");
  box.innerHTML = match
    ? `<strong>${match.id}</strong> ï¿½ ${match.title} (${match.status})<div class="hint">${match.dept} ï¿½ ${match.location} ï¿½ ${match.studentId}</div>`
    : `<span class="hint">No complaint found for ${query}.</span>`;
});

document.getElementById("adminDeptFilter").addEventListener("change", renderPortal);

document.getElementById("exportBtn").addEventListener("click", () => {
  const text = getComplaints()
    .map((c) => `${c.id} | ${c.studentName} (${c.studentId}) | ${c.dept} | ${c.status} | ${c.title}`)
    .join("\n");
  const blob = new Blob([text], { type: "text/plain" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "complaints.txt";
  a.click();
});

function renderPortal() {
  const session = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
  const items = getComplaints();
  if (!session) return;

  if (session.role === "admin") {
    const dept = document.getElementById("adminDeptFilter").value;
    const filtered = dept === "ALL" ? items : items.filter((c) => c.dept === dept);
    document.getElementById("statTotal").textContent = `Total: ${items.length}`;
    document.getElementById("statOpen").textContent = `Open: ${items.filter((c) => c.status !== "Resolved" && c.status !== "Closed").length}`;
    document.getElementById("statResolved").textContent = `Resolved: ${items.filter((c) => c.status === "Resolved" || c.status === "Closed").length}`;

    const adminList = document.getElementById("adminList");
    adminList.innerHTML = "";
    filtered.forEach((c) => {
      const row = document.createElement("div");
      row.className = "cmp-item";
      row.innerHTML = `
        <div>
          <strong>${c.id} ï¿½ ${c.title}</strong>
          <div class="hint">${c.studentName} (${c.studentId}) ï¿½ ${c.dept} ï¿½ ${c.location}</div>
          <p>${c.desc}</p>
        </div>
        <div>
          <select data-id="${c.id}" class="status-select">
            ${["Submitted", "In Progress", "Resolved", "Closed"]
              .map((st) => `<option ${c.status === st ? "selected" : ""}>${st}</option>`)
              .join("")}
          </select>
        </div>`;
      adminList.appendChild(row);
    });

    adminList.querySelectorAll(".status-select").forEach((sel) => {
      sel.addEventListener("change", () => {
        const updated = getComplaints().map((c) => (c.id === sel.dataset.id ? { ...c, status: sel.value } : c));
        saveComplaints(updated);
        renderPortal();
      });
    });
  } else {
    const mine = items.filter((c) => c.studentId === session.rollNo || c.studentId === "BCSM-F24-034");
    const studentList = document.getElementById("studentList");
    studentList.innerHTML = mine
      .map((c) => `<div class="cmp-item"><div><strong>${c.id} ï¿½ ${c.title}</strong><div class="hint">${c.dept} ï¿½ ${c.location}</div><p>${c.desc}</p></div><strong>${c.status}</strong></div>`)
      .join("");
  }
}

syncScreens();