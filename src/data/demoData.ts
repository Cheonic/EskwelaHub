import type { ActivityEvent, DocumentRequest, Enrollment, Grade, MissingRequirement, Profile, Section, Student, Subject } from '../types'

export const profiles: Profile[] = [
  { id: 'profile-admin', fullName: 'Mara Santos', email: 'admin@eskwelahub.demo', role: 'admin' },
  { id: 'profile-teacher', fullName: 'Paolo Reyes', email: 'teacher@eskwelahub.demo', role: 'teacher' },
  { id: 'profile-1', fullName: 'Ana Dela Cruz', email: 'ana@eskwelahub.demo', role: 'student' },
  { id: 'profile-2', fullName: 'Luis Mendoza', email: 'luis@eskwelahub.demo', role: 'student' },
  { id: 'profile-3', fullName: 'Bea Garcia', email: 'bea@eskwelahub.demo', role: 'student' },
  { id: 'profile-4', fullName: 'Noah Ramos', email: 'noah@eskwelahub.demo', role: 'student' },
  { id: 'profile-5', fullName: 'Mika Flores', email: 'mika@eskwelahub.demo', role: 'student' },
]

export const sections: Section[] = [
  { id: 'section-9a', name: 'Mahogany', gradeLevel: 9, adviserId: 'profile-teacher', schoolYear: '2026-2027', capacity: 40 },
  { id: 'section-8b', name: 'Sampaguita', gradeLevel: 8, adviserId: null, schoolYear: '2026-2027', capacity: 40 },
  { id: 'section-10a', name: 'Narra', gradeLevel: 10, adviserId: null, schoolYear: '2026-2027', capacity: 38 },
]

export const students: Student[] = [
  { id: 'student-1', profileId: 'profile-1', studentNumber: '2026-0001', gradeLevel: 9, sectionId: 'section-9a', status: 'active', guardianName: 'Rosa Dela Cruz', guardianContact: '0917 555 0101' },
  { id: 'student-2', profileId: 'profile-2', studentNumber: '2026-0002', gradeLevel: 9, sectionId: 'section-9a', status: 'active', guardianName: 'Mario Mendoza', guardianContact: '0917 555 0102' },
  { id: 'student-3', profileId: 'profile-3', studentNumber: '2026-0003', gradeLevel: 8, sectionId: 'section-8b', status: 'active', guardianName: 'Liza Garcia', guardianContact: '0917 555 0103' },
  { id: 'student-4', profileId: 'profile-4', studentNumber: '2026-0004', gradeLevel: 10, sectionId: null, status: 'active', guardianName: 'Ramon Ramos', guardianContact: '0917 555 0104' },
  { id: 'student-5', profileId: 'profile-5', studentNumber: '2026-0005', gradeLevel: 9, sectionId: 'section-9a', status: 'active', guardianName: 'Nina Flores', guardianContact: '0917 555 0105' },
]

export const subjects: Subject[] = [
  { id: 'subject-math', code: 'MATH-9', name: 'Mathematics', gradeLevel: 9 },
  { id: 'subject-eng', code: 'ENG-9', name: 'English', gradeLevel: 9 },
  { id: 'subject-sci', code: 'SCI-9', name: 'Science', gradeLevel: 9 },
  { id: 'subject-ap', code: 'AP-9', name: 'Araling Panlipunan', gradeLevel: 9 },
]

export const grades: Grade[] = [
  { id: 'grade-1', studentId: 'student-1', subjectId: 'subject-math', quarter: 1, grade: 89, teacherId: 'profile-teacher' },
  { id: 'grade-2', studentId: 'student-1', subjectId: 'subject-eng', quarter: 1, grade: 93, teacherId: 'profile-teacher' },
  { id: 'grade-3', studentId: 'student-2', subjectId: 'subject-sci', quarter: 1, grade: 87, teacherId: 'profile-teacher' },
  { id: 'grade-4', studentId: 'student-3', subjectId: 'subject-ap', quarter: 1, grade: 91, teacherId: 'profile-teacher' },
]

export const enrollments: Enrollment[] = [
  { id: 'enrollment-1', studentId: 'student-1', schoolYear: '2026-2027', status: 'pending', submittedAt: '2026-12-25T14:15:00+08:00', reviewedBy: null, reviewedAt: null },
  { id: 'enrollment-2', studentId: 'student-2', schoolYear: '2026-2027', status: 'approved', submittedAt: '2026-11-22T09:10:00+08:00', reviewedBy: 'profile-admin', reviewedAt: '2026-11-22T10:20:00+08:00' },
  { id: 'enrollment-3', studentId: 'student-3', schoolYear: '2026-2027', status: 'approved', submittedAt: '2026-10-18T11:30:00+08:00', reviewedBy: 'profile-admin', reviewedAt: '2026-10-19T08:40:00+08:00' },
  { id: 'enrollment-4', studentId: 'student-4', schoolYear: '2026-2027', status: 'pending', submittedAt: '2026-09-15T08:15:00+08:00', reviewedBy: null, reviewedAt: null },
  { id: 'enrollment-5', studentId: 'student-5', schoolYear: '2026-2027', status: 'approved', submittedAt: '2026-08-04T13:10:00+08:00', reviewedBy: 'profile-admin', reviewedAt: '2026-08-05T09:00:00+08:00' },
]

export const documentRequests: DocumentRequest[] = [
  { id: 'document-1', studentId: 'student-1', documentType: 'Certificate of Enrollment', status: 'submitted', requestedAt: '2026-12-26T09:05:00+08:00', readyAt: null },
  { id: 'document-2', studentId: 'student-3', documentType: 'Form 137', status: 'processing', requestedAt: '2026-12-25T13:40:00+08:00', readyAt: null },
  { id: 'document-3', studentId: 'student-2', documentType: 'Good Moral Certificate', status: 'ready', requestedAt: '2026-12-24T11:00:00+08:00', readyAt: '2026-12-26T08:00:00+08:00' },
]

export const missingRequirements: MissingRequirement[] = [
  { studentId: 'student-1', items: ['Report card'] },
  { studentId: 'student-4', items: ['PSA birth certificate', 'Proof of address'] },
]

export const activityLog: ActivityEvent[] = [
  { id: 'activity-1', actor: 'Mara Santos', action: 'approved enrollment for', target: 'Luis Mendoza', occurredAt: '2026-11-22T10:20:00+08:00' },
  { id: 'activity-2', actor: 'Mara Santos', action: 'marked a document ready for', target: 'Luis Mendoza', occurredAt: '2026-12-26T08:00:00+08:00' },
  { id: 'activity-3', actor: 'Paolo Reyes', action: 'updated a grade for', target: 'Ana Dela Cruz', occurredAt: '2026-12-25T15:45:00+08:00' },
]
