/* ============================================
   TutorLink – Mock Data + LocalStorage Layer
   Simulates the full database for MVP demo
   ============================================ */

const SUBJECTS = [
  "Mathematics", "Physics", "Chemistry", "Biology",
  "English", "Urdu", "Computer Science", "Accounting",
  "Economics", "Business Studies", "Islamiat", "Pakistan Studies",
  "Further Maths", "Psychology", "Statistics"
];

const DEFAULT_TUTORS = [
  {
    id: "t1",
    name: "Ayesha Khan",
    email: "ayesha@example.com",
    password: "tutor123",
    role: "tutor",
    status: "approved",
    subjects: ["Mathematics", "Further Maths"],
    level: "A Level",
    mode: "Both",
    city: "Lahore",
    whatsapp: "923001111111",
    bio: "5+ years teaching A-Level Mathematics. Cambridge trained. Focus on conceptual clarity and past-paper mastery.",
    qualification: "MSc Mathematics, LUMS",
    availability: [
      { day: "Mon", time: "16:00-17:00", status: "available" },
      { day: "Mon", time: "17:00-18:00", status: "available" },
      { day: "Wed", time: "16:00-17:00", status: "available" },
      { day: "Fri", time: "15:00-16:00", status: "available" },
      { day: "Sat", time: "10:00-11:00", status: "available" },
      { day: "Sat", time: "11:00-12:00", status: "booked" }
    ]
  },
  {
    id: "t2",
    name: "Bilal Ahmed",
    email: "bilal@example.com",
    password: "tutor123",
    role: "tutor",
    status: "approved",
    subjects: ["Physics", "Chemistry"],
    level: "O Level",
    mode: "Online",
    city: "Online",
    whatsapp: "923002222222",
    bio: "O/A Level Physics specialist. Helped 80+ students achieve A/A*. Interactive online sessions with whiteboard.",
    qualification: "BSc Physics, NUST",
    availability: [
      { day: "Tue", time: "18:00-19:00", status: "available" },
      { day: "Thu", time: "18:00-19:00", status: "available" },
      { day: "Sat", time: "14:00-15:00", status: "available" },
      { day: "Sun", time: "11:00-12:00", status: "available" }
    ]
  },
  {
    id: "t3",
    name: "Fatima Raza",
    email: "fatima@example.com",
    password: "tutor123",
    role: "tutor",
    status: "approved",
    subjects: ["English", "Urdu"],
    level: "School",
    mode: "In-person",
    city: "Karachi",
    whatsapp: "923003333333",
    bio: "Passionate English & Urdu teacher for grades 6-10. Focus on reading, writing and exam techniques.",
    qualification: "MA English Literature",
    availability: [
      { day: "Mon", time: "15:00-16:00", status: "available" },
      { day: "Wed", time: "15:00-16:00", status: "available" },
      { day: "Fri", time: "16:00-17:00", status: "available" }
    ]
  },
  {
    id: "t4",
    name: "Hassan Ali",
    email: "hassan@example.com",
    password: "tutor123",
    role: "tutor",
    status: "approved",
    subjects: ["Computer Science", "Mathematics"],
    level: "College",
    mode: "Both",
    city: "Islamabad",
    whatsapp: "923004444444",
    bio: "Software engineer turned tutor. Python, web development, discrete math and algorithms for intermediate & university.",
    qualification: "BS Computer Science, FAST",
    availability: [
      { day: "Tue", time: "19:00-20:00", status: "available" },
      { day: "Thu", time: "19:00-20:00", status: "available" },
      { day: "Sun", time: "16:00-17:00", status: "available" }
    ]
  },
  {
    id: "t5",
    name: "Sana Malik",
    email: "sana@example.com",
    password: "tutor123",
    role: "tutor",
    status: "pending",
    subjects: ["Biology", "Chemistry"],
    level: "A Level",
    mode: "Online",
    city: "Online",
    whatsapp: "923005555555",
    bio: "A-Level Biology & Chemistry. Strong focus on diagrams, practicals and application questions.",
    qualification: "MBBS, Aga Khan University",
    availability: []
  }
];

const DEFAULT_JOBS = [
  {
    id: "j1",
    studentId: "s1",
    studentName: "Ali Student",
    subject: "Mathematics",
    level: "O Level",
    mode: "Online",
    city: "Lahore",
    schedule: "Weekday evenings",
    description: "Need help with Algebra and Trigonometry for upcoming mocks. Looking for patient tutor who can explain concepts clearly.",
    whatsapp: "923006666666",
    status: "approved",
    createdAt: "2025-09-20"
  },
  {
    id: "j2",
    studentId: "s2",
    studentName: "Zara Parent",
    subject: "Physics",
    level: "A Level",
    mode: "Both",
    city: "Karachi",
    schedule: "Weekends preferred",
    description: "Daughter needs intensive Physics revision for May/June series. Past paper focus required.",
    whatsapp: "923007777777",
    status: "approved",
    createdAt: "2025-09-22"
  },
  {
    id: "j3",
    studentId: "s1",
    studentName: "Ali Student",
    subject: "English",
    level: "School",
    mode: "In-person",
    city: "Islamabad",
    schedule: "After school",
    description: "Grade 8 English – reading comprehension and essay writing practice.",
    whatsapp: "923006666666",
    status: "pending",
    createdAt: "2025-09-28"
  }
];

const DEFAULT_BOOKINGS = [
  {
    id: "b1",
    tutorId: "t1",
    tutorName: "Ayesha Khan",
    studentId: "s1",
    studentName: "Ali Student",
    day: "Sat",
    time: "11:00-12:00",
    status: "booked",
    createdAt: "2025-09-15"
  }
];

const DEFAULT_USERS = [
  {
    id: "s1",
    name: "Ali Student",
    email: "ali@example.com",
    password: "student123",
    role: "student",
    whatsapp: "923006666666"
  },
  {
    id: "s2",
    name: "Zara Parent",
    email: "zara@example.com",
    password: "student123",
    role: "student",
    whatsapp: "923007777777"
  },
  {
    id: "admin1",
    name: "Platform Admin",
    email: "admin@tutorlink.pk",
    password: "admin123",
    role: "admin"
  }
];

/* ---------- Storage helpers ---------- */
function initStorage() {
  if (!localStorage.getItem("tl_tutors")) {
    localStorage.setItem("tl_tutors", JSON.stringify(DEFAULT_TUTORS));
  }
  if (!localStorage.getItem("tl_jobs")) {
    localStorage.setItem("tl_jobs", JSON.stringify(DEFAULT_JOBS));
  }
  if (!localStorage.getItem("tl_bookings")) {
    localStorage.setItem("tl_bookings", JSON.stringify(DEFAULT_BOOKINGS));
  }
  if (!localStorage.getItem("tl_users")) {
    localStorage.setItem("tl_users", JSON.stringify(DEFAULT_USERS));
  }
  if (!localStorage.getItem("tl_subjects")) {
    localStorage.setItem("tl_subjects", JSON.stringify(SUBJECTS));
  }
}

function getTutors() { return JSON.parse(localStorage.getItem("tl_tutors") || "[]"); }
function saveTutors(data) { localStorage.setItem("tl_tutors", JSON.stringify(data)); }

function getJobs() { return JSON.parse(localStorage.getItem("tl_jobs") || "[]"); }
function saveJobs(data) { localStorage.setItem("tl_jobs", JSON.stringify(data)); }

function getBookings() { return JSON.parse(localStorage.getItem("tl_bookings") || "[]"); }
function saveBookings(data) { localStorage.setItem("tl_bookings", JSON.stringify(data)); }

function getUsers() { return JSON.parse(localStorage.getItem("tl_users") || "[]"); }
function saveUsers(data) { localStorage.setItem("tl_users", JSON.stringify(data)); }

function getSubjects() { return JSON.parse(localStorage.getItem("tl_subjects") || "[]"); }
function saveSubjects(data) { localStorage.setItem("tl_subjects", JSON.stringify(data)); }

function getCurrentUser() {
  const raw = localStorage.getItem("tl_currentUser");
  return raw ? JSON.parse(raw) : null;
}
function setCurrentUser(user) {
  if (user) localStorage.setItem("tl_currentUser", JSON.stringify(user));
  else localStorage.removeItem("tl_currentUser");
}

function isAdminLoggedIn() {
  return localStorage.getItem("tl_admin") === "true";
}
function setAdminLoggedIn(val) {
  if (val) localStorage.setItem("tl_admin", "true");
  else localStorage.removeItem("tl_admin");
}

/* Init on load */
initStorage();
