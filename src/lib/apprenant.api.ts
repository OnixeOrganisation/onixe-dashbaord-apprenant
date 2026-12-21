import { apiClient } from "./api-client";

export interface StudentPreferences {
  locale?: "fr" | "en";
  themeMode?: "light" | "dark" | "system";
  themePreset?: string;
  notifyDeadlines?: boolean;
  notifyLiveSessions?: boolean;
  notifyGradesAndAnnouncements?: boolean;
}

export interface StudentProfile {
  id: string;
  tenantId: string;
  matricule: string;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  avatar: string;
  role: "APPRENANT";
  department: string;
  cohortId: string;
  cohort: string;
  bio: string;
  githubUrl: string;
  linkedinUrl: string;
  guardianName: string;
  guardianPhone: string;
  studyGoals: string;
  onboardingCompleted: boolean;
  preferences: StudentPreferences;
  status: string;
}

export interface UpdateStudentProfilePayload {
  firstName?: string;
  lastName?: string;
  phone?: string;
  avatar?: string;
  bio?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  guardianName?: string;
  guardianPhone?: string;
  studyGoals?: string;
  onboardingCompleted?: boolean;
  preferences?: StudentPreferences;
}

export async function loginWithPassword(email: string, password: string) {
  const res = await apiClient<{ user: StudentProfile }>("auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  return res.data.user;
}

export async function registerStudent(payload: {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}) {
  const res = await apiClient<{ user: StudentProfile }>("auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return res.data.user;
}

export async function loginWithGoogle(payload: { idToken?: string; email?: string; name?: string; avatar?: string }) {
  const res = await apiClient<{ user: StudentProfile }>("auth/google", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return res.data.user;
}

export async function logoutStudent() {
  await apiClient("auth/logout", {
    method: "POST",
  });
}

export async function fetchStudentProfile() {
  const res = await apiClient<StudentProfile>("auth/me");
  return res.data;
}

export async function updateStudentProfile(payload: UpdateStudentProfilePayload) {
  const res = await apiClient<StudentProfile>("auth/me", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function fetchEnrolledCourses() {
  const res = await apiClient("apprenant/courses");
  return res.data;
}

export async function fetchStudentAssignments() {
  const res = await apiClient("apprenant/assignments");
  return res.data;
}

export async function fetchMySubmissions() {
  const res = await apiClient("apprenant/assignments/my-submissions");
  return res.data;
}

export async function fetchStudentExams() {
  const res = await apiClient("apprenant/exams");
  return res.data;
}

export async function fetchStudentGrades() {
  const res = await apiClient("apprenant/grades");
  return res.data;
}

export async function fetchStudentTranscript() {
  const res = await apiClient("apprenant/grades/transcript");
  return res.data;
}

export async function fetchStudentAttendance() {
  const res = await apiClient("apprenant/attendance");
  return res.data;
}

export async function fetchStudentCertificates() {
  const res = await apiClient("apprenant/certificates");
  return res.data;
}

export async function fetchStudentTuition() {
  const res = await apiClient("apprenant/tuition");
  return res.data;
}
