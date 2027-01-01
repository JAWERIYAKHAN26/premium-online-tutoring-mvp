/* ============================================
   TutorLink – Core Application Logic
   ============================================ */

// Mobile menu
document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.getElementById("menuToggle");
  const nav = document.getElementById("nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => nav.classList.toggle("open"));
  }
});

/* ---------- Utilities ---------- */
function toast(msg, type = "success") {
  const existing = document.querySelector(".toast");
  if (existing) existing.remove();
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

function waLink(number, text = "") {
  const clean = number.replace(/\D/g, "");
  const msg = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${clean}${msg}`;
}

function initials(name) {
  return name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
}

function generateId(prefix) {
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

/* ---------- Homepage ---------- */
function renderFeaturedTutors() {
  const container = document.getElementById("featuredTutors");
  if (!container) return;
  const tutors = getTutors().filter(t => t.status === "approved").slice(0, 4);
  container.innerHTML = tutors.map(t => tutorCardHTML(t)).join("");
}

function renderSubjectPills() {
  const container = document.getElementById("subjectPills");
  if (!container) return;
  const subjects = getSubjects().slice(0, 12);
  container.innerHTML = subjects.map(s =>
    `<a href="tutors.html?subject=${encodeURIComponent(s)}" class="subject-pill">${s}</a>`
  ).join("");
}

function animateCounters() {
  document.querySelectorAll("[data-count]").forEach(el => {
    const target = +el.dataset.count;
    let current = 0;
    const step = Math.ceil(target / 40);
    const timer = setInterval(() => {
      current += step;
      if (current >= target) {
        el.textContent = target;
        clearInterval(timer);
      } else {
        el.textContent = current;
      }
    }, 30);
  });
}

function tutorCardHTML(t) {
  return `
    <article class="card tutor-card">
      <div class="tutor-avatar">${initials(t.name)}</div>
      <div>
        <div class="tutor-name">${t.name}</div>
        <div class="tutor-meta">${t.level} · ${t.mode} · ${t.city}</div>
      </div>
      <div class="tutor-subjects">
        ${t.subjects.slice(0, 3).map(s => `<span class="tag tag-primary">${s}</span>`).join("")}
      </div>
      <p style="color:var(--text-muted);font-size:0.9rem;line-height:1.5">${t.bio.slice(0, 90)}...</p>
      <a href="tutor-profile.html?id=${t.id}" class="btn btn-secondary btn-sm">View Profile</a>
    </article>
  `;
}

/* ---------- Tutor Listing ---------- */
function populateSubjectFilter() {
  const sel = document.getElementById("filterSubject");
  if (!sel) return;
  getSubjects().forEach(s => {
    const opt = document.createElement("option");
    opt.value = s;
    opt.textContent = s;
    sel.appendChild(opt);
  });
  // Pre-select from URL
  const params = new URLSearchParams(window.location.search);
  if (params.get("subject")) sel.value = params.get("subject");
}

function renderTutorList() {
  const container = document.getElementById("tutorList");
  if (!container) return;

  let tutors = getTutors().filter(t => t.status === "approved");

  const subject = document.getElementById("filterSubject")?.value || "";
  const level = document.getElementById("filterLevel")?.value || "";
  const mode = document.getElementById("filterMode")?.value || "";
  const city = document.getElementById("filterCity")?.value || "";

  if (subject) tutors = tutors.filter(t => t.subjects.includes(subject));
  if (level) tutors = tutors.filter(t => t.level === level);
  if (mode) tutors = tutors.filter(t => t.mode === mode || t.mode === "Both");
  if (city) tutors = tutors.filter(t => t.city === city || (city === "Online" && t.mode === "Online"));

  document.getElementById("resultsCount").textContent = `${tutors.length} tutor${tutors.length !== 1 ? "s" : ""} found`;

  if (tutors.length === 0) {
    container.innerHTML = `<div class="empty-state"><h3>No tutors match your filters</h3><p>Try adjusting the filters or check back later.</p></div>`;
    return;
  }
  container.innerHTML = tutors.map(t => tutorCardHTML(t)).join("");
}

/* ---------- Tutor Profile ---------- */
function renderTutorProfile(id) {
  const container = document.getElementById("tutorProfile");
  if (!container) return;

  const tutor = getTutors().find(t => t.id === id);
  if (!tutor || tutor.status !== "approved") {
    container.innerHTML = `<div class="empty-state"><h3>Tutor not found</h3><p><a href="tutors.html">← Back to listings</a></p></div>`;
    return;
  }

  const user = getCurrentUser();
  const isStudent = user && user.role === "student";

  const slotsHTML = (tutor.availability || []).map((s, i) => {
    const cls = s.status === "available" ? "available" : s.status;
    const click = s.status === "available" && isStudent
      ? `onclick="requestBooking('${tutor.id}', ${i})"`
      : "";
    return `<div class="slot ${cls}" ${click}>${s.day}<br>${s.time}</div>`;
  }).join("") || `<p style="color:var(--text-muted)">No availability set yet.</p>`;

  container.innerHTML = `
    <div class="card profile-hero">
      <div class="profile-avatar">${initials(tutor.name)}</div>
      <div class="profile-info">
        <h1>${tutor.name}</h1>
        <div class="profile-meta">${tutor.qualification || ""} · ${tutor.level} · ${tutor.mode} · ${tutor.city}</div>
        <div class="tutor-subjects" style="margin-bottom:1rem">
          ${tutor.subjects.map(s => `<span class="tag tag-primary">${s}</span>`).join("")}
        </div>
        <div class="profile-actions">
          <a href="${waLink(tutor.whatsapp, `Hi ${tutor.name}, I found your profile on TutorLink and would like to discuss tutoring.`)}"
             target="_blank" rel="noopener" class="btn btn-primary">
            Contact on WhatsApp
          </a>
          <a href="tutors.html" class="btn btn-secondary">← All Tutors</a>
        </div>
      </div>
    </div>

    <div class="profile-grid">
      <div class="card profile-section">
        <h3>About</h3>
        <p style="color:var(--text-muted);line-height:1.7">${tutor.bio}</p>
      </div>
      <div class="card profile-section">
        <h3>Availability</h3>
        <p style="font-size:0.85rem;color:var(--text-dim);margin-bottom:1rem">
          ${isStudent ? "Click an available slot to request a booking." : "Log in as a student to request a slot."}
        </p>
        <div class="calendar-slots">${slotsHTML}</div>
      </div>
    </div>
  `;
}

function requestBooking(tutorId, slotIndex) {
  const user = getCurrentUser();
  if (!user || user.role !== "student") {
    toast("Please log in as a student to request a booking.", "error");
    setTimeout(() => (window.location.href = "login.html"), 1500);
    return;
  }

  const tutors = getTutors();
  const tutor = tutors.find(t => t.id === tutorId);
  if (!tutor || !tutor.availability[slotIndex] || tutor.availability[slotIndex].status !== "available") {
    toast("This slot is no longer available.", "error");
    return;
  }

  tutor.availability[slotIndex].status = "requested";
  saveTutors(tutors);

  const bookings = getBookings();
  bookings.push({
    id: generateId("b"),
    tutorId,
    tutorName: tutor.name,
    studentId: user.id,
    studentName: user.name,
    day: tutor.availability[slotIndex].day,
    time: tutor.availability[slotIndex].time,
    status: "requested",
    createdAt: new Date().toISOString().slice(0, 10)
  });
  saveBookings(bookings);

  toast("Booking request sent! Tutor will accept or decline.");
  renderTutorProfile(tutorId);
}

/* ---------- Jobs ---------- */
function populateJobSubjectFilter() {
  const sel = document.getElementById("jobFilterSubject");
  if (!sel) return;
  getSubjects().forEach(s => {
    const opt = document.createElement("option");
    opt.value = s;
    opt.textContent = s;
    sel.appendChild(opt);
  });
}

function renderJobList() {
  const container = document.getElementById("jobList");
  if (!container) return;

  let jobs = getJobs().filter(j => j.status === "approved");

  const subject = document.getElementById("jobFilterSubject")?.value || "";
  const level = document.getElementById("jobFilterLevel")?.value || "";
  const mode = document.getElementById("jobFilterMode")?.value || "";

  if (subject) jobs = jobs.filter(j => j.subject === subject);
  if (level) jobs = jobs.filter(j => j.level === level);
  if (mode) jobs = jobs.filter(j => j.mode === mode || j.mode === "Both");

  document.getElementById("jobResultsCount").textContent = `${jobs.length} open job${jobs.length !== 1 ? "s" : ""}`;

  if (jobs.length === 0) {
    container.innerHTML = `<div class="empty-state"><h3>No open jobs right now</h3><p>Check back later or post your own requirement.</p></div>`;
    return;
  }

  container.innerHTML = jobs.map(j => `
    <article class="card job-card">
      <div>
        <div class="job-title">${j.subject} – ${j.level}</div>
        <div class="job-meta">
          <span>${j.mode}</span>
          <span>${j.city || "—"}</span>
          <span>${j.schedule || "Flexible"}</span>
        </div>
        <p class="job-desc">${j.description}</p>
      </div>
      <div>
        <a href="${waLink(j.whatsapp, `Hi, I saw your ${j.subject} tutoring requirement on TutorLink and would like to help.`)}"
           target="_blank" rel="noopener" class="btn btn-primary btn-sm">
          Contact on WhatsApp
        </a>
      </div>
    </article>
  `).join("");
}

function handlePostJob(e) {
  e.preventDefault();
  const user = getCurrentUser();
  if (!user || user.role !== "student") {
    toast("Please log in as a student to post a job.", "error");
    setTimeout(() => (window.location.href = "login.html"), 1500);
    return;
  }

  const job = {
    id: generateId("j"),
    studentId: user.id,
    studentName: user.name,
    subject: document.getElementById("jobSubject").value.trim(),
    level: document.getElementById("jobLevel").value,
    mode: document.getElementById("jobMode").value,
    city: document.getElementById("jobCity").value.trim(),
    schedule: document.getElementById("jobSchedule").value.trim(),
    description: document.getElementById("jobDesc").value.trim(),
    whatsapp: document.getElementById("jobWhatsapp").value.trim(),
    status: "pending",
    createdAt: new Date().toISOString().slice(0, 10)
  };

  const jobs = getJobs();
  jobs.unshift(job);
  saveJobs(jobs);

  toast("Job submitted! It will appear after admin approval.");
  setTimeout(() => (window.location.href = "jobs.html"), 1500);
}

/* ---------- Auth ---------- */
function setRegisterRole(role) {
  document.querySelectorAll(".role-btn").forEach(b => {
    b.classList.toggle("active", b.dataset.role === role);
  });
  const fields = document.getElementById("tutorFields");
  if (fields) fields.classList.toggle("hidden", role !== "tutor");
  window._regRole = role;
}

function handleRegister(e) {
  e.preventDefault();
  const role = window._regRole || "student";
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  if (role === "student") {
    const users = getUsers();
    if (users.find(u => u.email === email)) {
      toast("Account already exists. Please log in.", "error");
      return;
    }
    const user = {
      id: generateId("s"),
      name, email, password,
      role: "student",
      whatsapp: email
    };
    users.push(user);
    saveUsers(users);
    setCurrentUser(user);
    toast("Account created! Welcome.");
    setTimeout(() => (window.location.href = "dashboard.html"), 1000);
  } else {
    // Tutor
    const tutors = getTutors();
    if (tutors.find(t => t.email === email) || getUsers().find(u => u.email === email)) {
      toast("Account already exists.", "error");
      return;
    }
    const tutor = {
      id: generateId("t"),
      name, email, password,
      role: "tutor",
      status: "pending",
      subjects: document.getElementById("subjects").value.split(",").map(s => s.trim()).filter(Boolean),
      level: document.getElementById("level").value,
      mode: document.getElementById("mode").value,
      city: document.getElementById("city").value.trim() || "Online",
      whatsapp: document.getElementById("whatsapp").value.trim(),
      bio: document.getElementById("bio").value.trim() || "New tutor on TutorLink.",
      qualification: "",
      availability: []
    };
    tutors.push(tutor);
    saveTutors(tutors);
    // Also add to users for login
    const users = getUsers();
    users.push({ id: tutor.id, name, email, password, role: "tutor" });
    saveUsers(users);
    setCurrentUser({ id: tutor.id, name, email, role: "tutor" });
    toast("Tutor account submitted! Pending admin approval.");
    setTimeout(() => (window.location.href = "dashboard.html"), 1200);
  }
}

function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  // Check users
  let user = getUsers().find(u => u.email === email && u.password === password);
  // Also check tutors
  if (!user) {
    const tutor = getTutors().find(t => t.email === email && t.password === password);
    if (tutor) user = { id: tutor.id, name: tutor.name, email: tutor.email, role: "tutor" };
  }

  if (!user) {
    toast("Invalid email or password.", "error");
    return;
  }

  setCurrentUser(user);
  toast(`Welcome back, ${user.name}!`);
  setTimeout(() => (window.location.href = "dashboard.html"), 800);
}

function logout() {
  setCurrentUser(null);
  toast("Logged out.");
  setTimeout(() => (window.location.href = "index.html"), 600);
}

function handleAdminLogin(e) {
  e.preventDefault();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const admin = getUsers().find(u => u.role === "admin" && u.email === email && u.password === password);
  if (!admin) {
    toast("Invalid admin credentials.", "error");
    return;
  }
  setAdminLoggedIn(true);
  toast("Admin access granted.");
  setTimeout(() => (window.location.href = "index.html"), 600);
}

function adminLogout() {
  setAdminLoggedIn(false);
  window.location.href = "login.html";
}

/* ---------- Dashboard ---------- */
function renderDashboard() {
  const user = getCurrentUser();
  const container = document.getElementById("dashboardContent");
  if (!container) return;

  if (!user) {
    container.innerHTML = `<div class="empty-state"><h3>Please log in</h3><p><a href="login.html" class="btn btn-primary">Log In</a></p></div>`;
    return;
  }

  document.getElementById("dashTitle").textContent = `Hi, ${user.name}`;
  document.getElementById("dashSub").textContent = user.role === "tutor" ? "Manage your profile, availability and bookings" : "Your bookings and job posts";

  if (user.role === "student") {
    renderStudentDashboard(user, container);
  } else if (user.role === "tutor") {
    renderTutorDashboard(user, container);
  }
}

function renderStudentDashboard(user, container) {
  const bookings = getBookings().filter(b => b.studentId === user.id);
  const jobs = getJobs().filter(j => j.studentId === user.id);

  container.innerHTML = `
    <div class="stats-grid">
      <div class="stat-card"><div class="num">${bookings.length}</div><div class="label">My Bookings</div></div>
      <div class="stat-card"><div class="num">${jobs.length}</div><div class="label">My Job Posts</div></div>
    </div>

    <div class="card" style="margin-bottom:1.5rem">
      <h3 style="margin-bottom:1rem">My Bookings</h3>
      ${bookings.length === 0
        ? `<p style="color:var(--text-muted)">No bookings yet. <a href="tutors.html">Browse tutors →</a></p>`
        : `<div class="table-wrap"><table>
            <thead><tr><th>Tutor</th><th>Slot</th><th>Status</th></tr></thead>
            <tbody>
              ${bookings.map(b => `
                <tr>
                  <td>${b.tutorName}</td>
                  <td>${b.day} ${b.time}</td>
                  <td><span class="badge badge-${b.status === "booked" ? "booked" : "pending"}">${b.status}</span></td>
                </tr>
              `).join("")}
            </tbody>
          </table></div>`
      }
    </div>

    <div class="card">
      <div class="flex-between" style="margin-bottom:1rem">
        <h3>My Job Posts</h3>
        <a href="post-job.html" class="btn btn-primary btn-sm">Post New</a>
      </div>
      ${jobs.length === 0
        ? `<p style="color:var(--text-muted)">You haven't posted any jobs yet.</p>`
        : `<div class="table-wrap"><table>
            <thead><tr><th>Subject</th><th>Level</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              ${jobs.map(j => `
                <tr>
                  <td>${j.subject}</td>
                  <td>${j.level}</td>
                  <td><span class="badge badge-${j.status === "approved" ? "approved" : j.status === "pending" ? "pending" : "rejected"}">${j.status}</span></td>
                  <td class="action-btns">
                    ${j.status !== "filled" && j.status !== "closed"
                      ? `<button class="btn btn-sm btn-secondary" onclick="closeJob('${j.id}')">Close</button>`
                      : ""}
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table></div>`
      }
    </div>
  `;
}

function closeJob(jobId) {
  const jobs = getJobs();
  const job = jobs.find(j => j.id === jobId);
  if (job) {
    job.status = "closed";
    saveJobs(jobs);
    toast("Job marked as closed.");
    renderDashboard();
  }
}

function renderTutorDashboard(user, container) {
  const tutor = getTutors().find(t => t.id === user.id);
  if (!tutor) {
    container.innerHTML = `<div class="empty-state"><h3>Profile not found</h3></div>`;
    return;
  }

  const bookings = getBookings().filter(b => b.tutorId === user.id);
  const pendingBookings = bookings.filter(b => b.status === "requested");

  container.innerHTML = `
    <div class="stats-grid">
      <div class="stat-card"><div class="num">${tutor.status === "approved" ? "✓" : "…"}</div><div class="label">Status: ${tutor.status}</div></div>
      <div class="stat-card"><div class="num">${bookings.length}</div><div class="label">Total Bookings</div></div>
      <div class="stat-card"><div class="num">${pendingBookings.length}</div><div class="label">Pending Requests</div></div>
    </div>

    ${tutor.status === "pending" ? `
      <div class="card" style="margin-bottom:1.5rem;border-color:var(--warning)">
        <p style="color:var(--warning)">Your profile is pending admin approval. It will appear in public listings once approved.</p>
      </div>
    ` : ""}

    <div class="card" style="margin-bottom:1.5rem">
      <h3 style="margin-bottom:1rem">Booking Requests</h3>
      ${pendingBookings.length === 0
        ? `<p style="color:var(--text-muted)">No pending requests.</p>`
        : `<div class="table-wrap"><table>
            <thead><tr><th>Student</th><th>Slot</th><th>Actions</th></tr></thead>
            <tbody>
              ${pendingBookings.map(b => `
                <tr>
                  <td>${b.studentName}</td>
                  <td>${b.day} ${b.time}</td>
                  <td class="action-btns">
                    <button class="btn btn-sm btn-success" onclick="respondBooking('${b.id}', 'accept')">Accept</button>
                    <button class="btn btn-sm btn-danger" onclick="respondBooking('${b.id}', 'decline')">Decline</button>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table></div>`
      }
    </div>

    <div class="card" style="margin-bottom:1.5rem">
      <h3 style="margin-bottom:1rem">My Availability</h3>
      <div class="calendar-slots" style="margin-bottom:1rem">
        ${(tutor.availability || []).map(s => `
          <div class="slot ${s.status}">${s.day}<br>${s.time}</div>
        `).join("") || "<p style='color:var(--text-muted)'>No slots set.</p>"}
      </div>
      <div class="form-row" style="align-items:end">
        <div class="form-group">
          <label>Day</label>
          <select id="newSlotDay">
            <option>Mon</option><option>Tue</option><option>Wed</option>
            <option>Thu</option><option>Fri</option><option>Sat</option><option>Sun</option>
          </select>
        </div>
        <div class="form-group">
          <label>Time (e.g. 16:00-17:00)</label>
          <input type="text" id="newSlotTime" placeholder="16:00-17:00" />
        </div>
        <button class="btn btn-primary" onclick="addAvailability()">Add Slot</button>
      </div>
    </div>

    <div class="card">
      <h3 style="margin-bottom:1rem">Edit Profile</h3>
      <div class="form-group">
        <label>Short Bio</label>
        <textarea id="editBio" rows="3">${tutor.bio || ""}</textarea>
      </div>
      <div class="form-group">
        <label>Subjects (comma separated)</label>
        <input type="text" id="editSubjects" value="${(tutor.subjects || []).join(", ")}" />
      </div>
      <button class="btn btn-primary" onclick="saveTutorProfile()">Save Changes</button>
    </div>
  `;
}

function respondBooking(bookingId, action) {
  const bookings = getBookings();
  const booking = bookings.find(b => b.id === bookingId);
  if (!booking) return;

  const tutors = getTutors();
  const tutor = tutors.find(t => t.id === booking.tutorId);

  if (action === "accept") {
    booking.status = "booked";
    // Mark slot as booked
    if (tutor) {
      const slot = tutor.availability.find(s => s.day === booking.day && s.time === booking.time);
      if (slot) slot.status = "booked";
      saveTutors(tutors);
    }
    toast("Booking accepted!");
  } else {
    booking.status = "declined";
    if (tutor) {
      const slot = tutor.availability.find(s => s.day === booking.day && s.time === booking.time);
      if (slot) slot.status = "available";
      saveTutors(tutors);
    }
    toast("Booking declined.");
  }
  saveBookings(bookings);
  renderDashboard();
}

function addAvailability() {
  const user = getCurrentUser();
  const day = document.getElementById("newSlotDay").value;
  const time = document.getElementById("newSlotTime").value.trim();
  if (!time) { toast("Enter a time range.", "error"); return; }

  const tutors = getTutors();
  const tutor = tutors.find(t => t.id === user.id);
  if (!tutor) return;

  if (!tutor.availability) tutor.availability = [];
  tutor.availability.push({ day, time, status: "available" });
  saveTutors(tutors);
  toast("Slot added.");
  renderDashboard();
}

function saveTutorProfile() {
  const user = getCurrentUser();
  const tutors = getTutors();
  const tutor = tutors.find(t => t.id === user.id);
  if (!tutor) return;

  tutor.bio = document.getElementById("editBio").value.trim();
  tutor.subjects = document.getElementById("editSubjects").value.split(",").map(s => s.trim()).filter(Boolean);
  saveTutors(tutors);
  toast("Profile updated.");
}

/* ---------- Admin ---------- */
function renderAdminDashboard() {
  const tutors = getTutors();
  const jobs = getJobs();
  const bookings = getBookings();
  const users = getUsers().filter(u => u.role !== "admin");
  const subjects = getSubjects();

  // Stats
  const statsEl = document.getElementById("adminStats");
  statsEl.innerHTML = `
    <div class="stat-card"><div class="num">${users.filter(u => u.role === "student").length}</div><div class="label">Students</div></div>
    <div class="stat-card"><div class="num">${tutors.filter(t => t.status === "approved").length}</div><div class="label">Approved Tutors</div></div>
    <div class="stat-card"><div class="num">${tutors.filter(t => t.status === "pending").length}</div><div class="label">Pending Tutors</div></div>
    <div class="stat-card"><div class="num">${jobs.filter(j => j.status === "approved").length}</div><div class="label">Open Jobs</div></div>
    <div class="stat-card"><div class="num">${jobs.filter(j => j.status === "pending").length}</div><div class="label">Pending Jobs</div></div>
    <div class="stat-card"><div class="num">${bookings.length}</div><div class="label">Total Bookings</div></div>
  `;

  // Pending Tutors
  const pendingTutors = tutors.filter(t => t.status === "pending");
  document.getElementById("panel-pending-tutors").innerHTML = pendingTutors.length === 0
    ? `<div class="empty-state"><p>No pending tutor approvals.</p></div>`
    : `<div class="table-wrap"><table>
        <thead><tr><th>Name</th><th>Subjects</th><th>Level</th><th>WhatsApp</th><th>Actions</th></tr></thead>
        <tbody>
          ${pendingTutors.map(t => `
            <tr>
              <td>${t.name}</td>
              <td>${(t.subjects || []).join(", ")}</td>
              <td>${t.level}</td>
              <td>${t.whatsapp}</td>
              <td class="action-btns">
                <button class="btn btn-sm btn-success" onclick="adminApproveTutor('${t.id}')">Approve</button>
                <button class="btn btn-sm btn-danger" onclick="adminRejectTutor('${t.id}')">Reject</button>
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table></div>`;

  // Pending Jobs
  const pendingJobs = jobs.filter(j => j.status === "pending");
  document.getElementById("panel-pending-jobs").innerHTML = pendingJobs.length === 0
    ? `<div class="empty-state"><p>No pending job posts.</p></div>`
    : `<div class="table-wrap"><table>
        <thead><tr><th>Subject</th><th>Level</th><th>Student</th><th>Description</th><th>Actions</th></tr></thead>
        <tbody>
          ${pendingJobs.map(j => `
            <tr>
              <td>${j.subject}</td>
              <td>${j.level}</td>
              <td>${j.studentName}</td>
              <td style="max-width:200px;overflow:hidden;text-overflow:ellipsis">${j.description.slice(0, 60)}...</td>
              <td class="action-btns">
                <button class="btn btn-sm btn-success" onclick="adminApproveJob('${j.id}')">Approve</button>
                <button class="btn btn-sm btn-danger" onclick="adminRejectJob('${j.id}')">Reject</button>
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table></div>`;

  // All Tutors
  document.getElementById("panel-all-tutors").innerHTML = `
    <div class="table-wrap"><table>
      <thead><tr><th>Name</th><th>Subjects</th><th>Status</th><th>Actions</th></tr></thead>
      <tbody>
        ${tutors.map(t => `
          <tr>
            <td>${t.name}</td>
            <td>${(t.subjects || []).join(", ")}</td>
            <td><span class="badge badge-${t.status === "approved" ? "approved" : t.status === "pending" ? "pending" : "rejected"}">${t.status}</span></td>
            <td class="action-btns">
              <button class="btn btn-sm btn-danger" onclick="adminDeleteTutor('${t.id}')">Delete</button>
            </td>
          </tr>
        `).join("")}
      </tbody>
    </table></div>`;

  // All Jobs
  document.getElementById("panel-all-jobs").innerHTML = `
    <div class="table-wrap"><table>
      <thead><tr><th>Subject</th><th>Student</th><th>Status</th><th>Actions</th></tr></thead>
      <tbody>
        ${jobs.map(j => `
          <tr>
            <td>${j.subject} (${j.level})</td>
            <td>${j.studentName}</td>
            <td><span class="badge badge-${j.status === "approved" ? "approved" : j.status === "pending" ? "pending" : "rejected"}">${j.status}</span></td>
            <td class="action-btns">
              <button class="btn btn-sm btn-danger" onclick="adminDeleteJob('${j.id}')">Delete</button>
            </td>
          </tr>
        `).join("")}
      </tbody>
    </table></div>`;

  // Bookings
  document.getElementById("panel-bookings").innerHTML = bookings.length === 0
    ? `<div class="empty-state"><p>No bookings yet.</p></div>`
    : `<div class="table-wrap"><table>
        <thead><tr><th>Student</th><th>Tutor</th><th>Slot</th><th>Status</th></tr></thead>
        <tbody>
          ${bookings.map(b => `
            <tr>
              <td>${b.studentName}</td>
              <td>${b.tutorName}</td>
              <td>${b.day} ${b.time}</td>
              <td><span class="badge badge-${b.status === "booked" ? "booked" : "pending"}">${b.status}</span></td>
            </tr>
          `).join("")}
        </tbody>
      </table></div>`;

  // Subjects
  document.getElementById("panel-subjects").innerHTML = `
    <div style="margin-bottom:1rem;display:flex;gap:0.75rem;flex-wrap:wrap">
      <input type="text" id="newSubject" placeholder="New subject name" style="max-width:240px" />
      <button class="btn btn-primary btn-sm" onclick="adminAddSubject()">Add Subject</button>
    </div>
    <div class="subject-pills">
      ${subjects.map((s, i) => `
        <span class="subject-pill" style="cursor:default">
          ${s}
          <button onclick="adminRemoveSubject(${i})" style="margin-left:6px;color:var(--danger);font-size:0.9rem">×</button>
        </span>
      `).join("")}
    </div>
  `;

  // Users
  document.getElementById("panel-users").innerHTML = `
    <div class="table-wrap"><table>
      <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Actions</th></tr></thead>
      <tbody>
        ${users.map(u => `
          <tr>
            <td>${u.name}</td>
            <td>${u.email}</td>
            <td>${u.role}</td>
            <td class="action-btns">
              <button class="btn btn-sm btn-danger" onclick="adminDeleteUser('${u.id}')">Delete</button>
            </td>
          </tr>
        `).join("")}
      </tbody>
    </table></div>`;
}

function adminApproveTutor(id) {
  const tutors = getTutors();
  const t = tutors.find(x => x.id === id);
  if (t) { t.status = "approved"; saveTutors(tutors); toast("Tutor approved."); renderAdminDashboard(); }
}
function adminRejectTutor(id) {
  const tutors = getTutors();
  const t = tutors.find(x => x.id === id);
  if (t) { t.status = "rejected"; saveTutors(tutors); toast("Tutor rejected."); renderAdminDashboard(); }
}
function adminDeleteTutor(id) {
  if (!confirm("Delete this tutor?")) return;
  saveTutors(getTutors().filter(t => t.id !== id));
  toast("Tutor deleted.");
  renderAdminDashboard();
}
function adminApproveJob(id) {
  const jobs = getJobs();
  const j = jobs.find(x => x.id === id);
  if (j) { j.status = "approved"; saveJobs(jobs); toast("Job approved."); renderAdminDashboard(); }
}
function adminRejectJob(id) {
  const jobs = getJobs();
  const j = jobs.find(x => x.id === id);
  if (j) { j.status = "rejected"; saveJobs(jobs); toast("Job rejected."); renderAdminDashboard(); }
}
function adminDeleteJob(id) {
  if (!confirm("Delete this job?")) return;
  saveJobs(getJobs().filter(j => j.id !== id));
  toast("Job deleted.");
  renderAdminDashboard();
}
function adminAddSubject() {
  const input = document.getElementById("newSubject");
  const val = input.value.trim();
  if (!val) return;
  const subjects = getSubjects();
  if (subjects.includes(val)) { toast("Already exists.", "error"); return; }
  subjects.push(val);
  saveSubjects(subjects);
  input.value = "";
  toast("Subject added.");
  renderAdminDashboard();
}
function adminRemoveSubject(index) {
  const subjects = getSubjects();
  subjects.splice(index, 1);
  saveSubjects(subjects);
  toast("Subject removed.");
  renderAdminDashboard();
}
function adminDeleteUser(id) {
  if (!confirm("Delete this user?")) return;
  saveUsers(getUsers().filter(u => u.id !== id));
  toast("User deleted.");
  renderAdminDashboard();
}
