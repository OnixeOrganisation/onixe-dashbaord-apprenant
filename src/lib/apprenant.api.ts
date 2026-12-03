import { apiClient } from "./api-client";

export async function fetchStudentProfile() {
  const res = await apiClient("auth/me");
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
