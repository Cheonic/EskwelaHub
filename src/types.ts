export type UserRole = 'admin' | 'teacher' | 'student'
export type EnrollmentStatus = 'pending' | 'approved' | 'rejected'
export type StudentStatus = 'active' | 'pending' | 'rejected' | 'inactive' | 'graduated'
export type DocumentRequestStatus = 'submitted' | 'processing' | 'ready' | 'released' | 'rejected'

export interface Profile {
  id: string
  fullName: string
  email: string
  role: UserRole
}

export interface Student {
  id: string
  profileId: string
  studentNumber: string
  gradeLevel: number
  sectionId: string | null
  status: StudentStatus
  guardianName: string
  guardianContact: string
}

export interface Section {
  id: string
  name: string
  gradeLevel: number
  adviserId: string | null
  schoolYear: string
  capacity: number
}

export interface Subject {
  id: string
  code: string
  name: string
  gradeLevel: number
}

export interface SectionSubject {
  sectionId: string
  subjectId: string
  teacherId: string | null
  schedule: string
}

export interface Enrollment {
  id: string
  studentId: string
  schoolYear: string
  status: EnrollmentStatus
  submittedAt: string
  reviewedBy: string | null
  reviewedAt: string | null
  requestedGradeLevel?: number
  preferredSectionId?: string | null
  guardianName?: string
  guardianContact?: string
}

export interface Grade {
  id: string
  studentId: string
  subjectId: string
  quarter: 1 | 2 | 3 | 4
  grade: number
  teacherId: string
}

export interface DocumentRequest {
  id: string
  studentId: string
  documentType: string
  status: DocumentRequestStatus
  requestedAt: string
  readyAt: string | null
}

export interface MissingRequirement {
  studentId: string
  items: string[]
}

export interface ActivityEvent {
  id: string
  actor: string
  action: string
  target: string
  occurredAt: string
}
