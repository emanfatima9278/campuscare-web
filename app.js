const STORAGE_KEY = "campuscare_complaints_v1";

const seedComplaints = [
  {
    id: "CMP-1001",
    rollNo: "BCSM-F24-034",
    studentName: "Eman Fatima",
    category: "Computer Lab PC",
    location: "Lab 3, CS Block",
    description: "System 07 has no internet connection during lab.",
    status: "In Progress"
  }
];

function loadComplaints() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seedComplaints));
    return [...seedComplaints];
  }
  try {
    return JSON.parse(raw);
  } catch {
    return [...seedComplaints];
  }
}

function saveComplaints(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function nextId(items) {
  const maxNum = items.reduce((max, item) => {
    const num = parseInt(String(item.id).replace("CMP-", ""), 10);
    return Number.isFinite(num) && num > max ? num : max;
  }, 1000);
  return `CMP-${maxNum + 1}`;
}

function renderStats(items) {
  document.getElementById("totalCount").textContent = items.length;
  document.getElementById("pendingCount").textContent = items.filter((i) => i.status === "Pending").length;
  document.getElementById("resolvedCount").textContent = items.filter((i) => i.status === "Resolved").length;
}

function renderList(items) {
  const filter = document.getElementById("filterStatus").value;
  const listEl = document.getElementById("complaintsList");
  const filtered = filter === "ALL" ? items : items.filter((i) => i.status === filter);

  if (filtered.length === 0) {
    listEl.innerHTML = "<p>No complaints match this filter.</p>";
    return;
  }

  listEl.innerHTML = filtered
    .slice()
    .reverse()
    .map(
      (item) => `
      <article class="complaint-item">
        <div>
          <strong>${item.id}</strong> • ${item.category} (${item.location})
          <p>${item.description}</p>
          <small>Student: ${item.studentName} (${item.rollNo})</small>
        </div>
        <span class="badge ${item.status}">${item.status}</span>
      </article>
    `
    )
    .join("");
}

function init() {
  let complaints = loadComplaints();
  renderStats(complaints);
  renderList(complaints);

  document.getElementById("complaintForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const newComplaint = {
      id: nextId(complaints),
      rollNo: document.getElementById("rollNo").value.trim(),
      studentName: document.getElementById("studentName").value.trim(),
      category: document.getElementById("category").value,
      location: document.getElementById("location").value.trim(),
      description: document.getElementById("description").value.trim(),
      status: "Pending"
    };

    complaints.push(newComplaint);
    saveComplaints(complaints);
    renderStats(complaints);
    renderList(complaints);

    const notice = document.getElementById("submitResult");
    notice.classList.remove("hidden");
    notice.innerHTML = `Submitted! Your Tracking ID is <strong>${newComplaint.id}</strong> (Status: Pending).`;
    e.target.reset();
  });

  document.getElementById("trackForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const query = document.getElementById("trackIdInput").value.trim().toUpperCase();
    const found = complaints.find((i) => i.id.toUpperCase() === query);
    const box = document.getElementById("trackResult");

    if (!found) {
      box.innerHTML = `No complaint found for <strong>${query}</strong>.`;
      return;
    }
    box.innerHTML = `
      <strong>${found.id}</strong> — <span class="badge ${found.status}">${found.status}</span><br />
      <span>${found.category} at ${found.location}</span>
    `;
  });

  document.getElementById("filterStatus").addEventListener("change", () => renderList(complaints));

  document.getElementById("exportTxtBtn").addEventListener("click", () => {
    const lines = complaints.map(
      (c) => `${c.id}|${c.rollNo}|${c.category}|${c.location}|${c.description}|${c.status}`
    );
    const blob = new Blob([lines.join("\n") + "\n"], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "complaints.txt";
    a.click();
    URL.revokeObjectURL(url);
  });
}

document.addEventListener("DOMContentLoaded", init);