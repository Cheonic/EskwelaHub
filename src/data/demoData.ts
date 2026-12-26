import type { ActivityEvent, DocumentRequest, Enrollment, Grade, MissingRequirement, Profile, Section, SectionSubject, Student, Subject } from '../types'

const staffProfiles: Profile[] = [
  { id: 'profile-admin', fullName: 'Mara Santos', email: 'admin@eskwelahub.demo', role: 'admin' },
  { id: 'profile-teacher-7', fullName: 'Gina Cruz', email: 'gina@eskwelahub.demo', role: 'teacher' },
  { id: 'profile-teacher-8', fullName: 'Mark Villanueva', email: 'mark@eskwelahub.demo', role: 'teacher' },
  { id: 'profile-teacher', fullName: 'Paolo Reyes', email: 'teacher@eskwelahub.demo', role: 'teacher' },
  { id: 'profile-teacher-10', fullName: 'Leah Navarro', email: 'leah@eskwelahub.demo', role: 'teacher' },
  { id: 'profile-teacher-11', fullName: 'Joel Santos', email: 'joel@eskwelahub.demo', role: 'teacher' },
  { id: 'profile-teacher-12', fullName: 'Rina Dizon', email: 'rina@eskwelahub.demo', role: 'teacher' },
]

const gradeNames: Record<number, [string, string]> = {
  7: ['Sampaguita', 'Rosal'],
  8: ['Orchid', 'Jasmine'],
  9: ['Mahogany', 'Molave'],
  10: ['Narra', 'Acacia'],
  11: ['Emerald', 'Sapphire'],
  12: ['Amethyst', 'Topaz'],
}
const teacherByGrade: Record<number, string> = {
  7: 'profile-teacher-7', 8: 'profile-teacher-8', 9: 'profile-teacher',
  10: 'profile-teacher-10', 11: 'profile-teacher-11', 12: 'profile-teacher-12',
}

export const sections: Section[] = [7, 8, 9, 10, 11, 12].flatMap((gradeLevel) =>
  gradeNames[gradeLevel].map((name, index) => ({
    id: `section-${gradeLevel}${index === 0 ? 'a' : 'b'}`,
    name,
    gradeLevel,
    adviserId: teacherByGrade[gradeLevel],
    schoolYear: '2026-2027',
    capacity: 30,
  })),
)

const firstNames = ['Ana', 'Luis', 'Bea', 'Noah', 'Mika', 'Carlo', 'Ella', 'Jomar', 'Kyla', 'Nico', 'Trisha', 'Diego', 'Sofia', 'Rafael', 'Mina', 'Paolo', 'Lara', 'Ethan', 'Tala', 'Marco']
const lastNames = ['Dela Cruz', 'Mendoza', 'Garcia', 'Ramos', 'Flores', 'Santos']
const forcedGrades = [9, 9, 8, 10, 9]
const gradeCounts: Record<number, number> = { 7: 17, 8: 19, 9: 22, 10: 20, 11: 21, 12: 21 }
const approvedByGrade: Record<number, number> = { 7: 12, 8: 13, 9: 16, 10: 14, 11: 15, 12: 14 }
const pendingByGrade: Record<number, number> = { 7: 4, 8: 5, 9: 5, 10: 5, 11: 5, 12: 6 }
const gradeLevels = [...forcedGrades, ...[7, 8, 9, 10, 11, 12].flatMap((gradeLevel) => Array.from({ length: gradeCounts[gradeLevel] - forcedGrades.filter((forced) => forced === gradeLevel).length }, () => gradeLevel))]
const studentsSeed = Array.from({ length: 120 }, (_, index) => {
  const gradeLevel = gradeLevels[index]
  const inGrade = gradeLevels.slice(0, index).filter((level) => level === gradeLevel).length
  const section = sections.find((item) => item.id === `section-${gradeLevel}${inGrade < 10 ? 'a' : 'b'}`)!
  const ordinal = index + 1
  return {
    id: `student-${String(ordinal).padStart(3, '0')}`,
    profileId: `profile-student-${String(ordinal).padStart(3, '0')}`,
    studentNumber: `2026-${String(ordinal).padStart(4, '0')}`,
    gradeLevel,
    sectionId: section.id,
    status: inGrade < approvedByGrade[gradeLevel] ? 'active' as const : inGrade < approvedByGrade[gradeLevel] + pendingByGrade[gradeLevel] ? 'pending' as const : 'rejected' as const,
    guardianName: `${firstNames[(index + 7) % firstNames.length]} ${lastNames[(index + 2) % lastNames.length]}`,
    guardianContact: `0917 555 ${String(1000 + ordinal).slice(-4, -2)} ${String(1000 + ordinal).slice(-2)}`,
    studentName: `${firstNames[index % firstNames.length]} ${lastNames[Math.floor(index / firstNames.length) % lastNames.length]}`,
  }
})

export const profiles: Profile[] = [
  ...staffProfiles,
  ...studentsSeed.map((student) => ({ id: student.profileId, fullName: student.studentName, email: `${student.studentNumber}@eskwelahub.demo`.toLowerCase(), role: 'student' as const })),
]

export const students: Student[] = studentsSeed.map(({ studentName: _studentName, ...student }) => student)

const subjectNames = [
  ['MATH', 'Mathematics'], ['ENG', 'English'], ['SCI', 'Science'], ['FIL', 'Filipino'],
  ['AP', 'Araling Panlipunan'], ['MAPEH', 'MAPEH'], ['TLE', 'Technology and Livelihood Education'], ['ESP', 'Values Education'],
] as const
export const subjects: Subject[] = [7, 8, 9, 10, 11, 12].flatMap((gradeLevel) => subjectNames.map(([code, name]) => ({
  id: `subject-${gradeLevel}-${code.toLowerCase()}`,
  code: `${code}-${gradeLevel}`,
  name,
  gradeLevel,
})))

export const sectionSubjects: SectionSubject[] = sections.flatMap((section) => subjects.filter((subject) => subject.gradeLevel === section.gradeLevel).map((subject, index) => ({
  sectionId: section.id,
  subjectId: subject.id,
  teacherId: index % 2 === 0 ? section.adviserId : teacherByGrade[section.gradeLevel],
  schedule: `${['Mon/Wed', 'Tue/Thu', 'Mon/Wed', 'Tue/Thu'][index % 4]} · ${['8:00 AM', '9:30 AM', '1:00 PM', '2:30 PM'][index % 4]}`,
})))

export const grades: Grade[] = students.flatMap((student, studentIndex) => {
  if (student.status !== 'active') return []
  const teacherId = sections.find((section) => section.id === student.sectionId)?.adviserId ?? teacherByGrade[student.gradeLevel]
  return subjects.filter((subject) => subject.gradeLevel === student.gradeLevel).map((subject, subjectIndex) => ({
    id: `grade-${student.id}-${subject.id}`,
    studentId: student.id,
    subjectId: subject.id,
    quarter: 1,
    grade: 82 + ((studentIndex * 3 + subjectIndex * 5) % 17),
    teacherId: teacherId!,
  }))
})

const enrollmentMonthCounts = [14, 17, 19, 21, 23, 26]
const monthForEnrollmentIndex = (index: number) => {
  let cumulative = 0
  for (let monthIndex = 0; monthIndex < enrollmentMonthCounts.length; monthIndex += 1) {
    cumulative += enrollmentMonthCounts[monthIndex]
    if (index < cumulative) return 6 + monthIndex
  }
  return 11
}
export const enrollments: Enrollment[] = students.map((student, index) => {
  const month = monthForEnrollmentIndex(index)
  const day = 2 + ((index * 7 + Math.floor(index / 9) * 3) % 26)
  const submittedAt = new Date(Date.UTC(2026, month, day, 9, 15)).toISOString()
  const status: Enrollment['status'] = student.status === 'active' ? 'approved' : student.status === 'pending' ? 'pending' : 'rejected'
  const reviewedAt = status === 'pending' ? null : new Date(Date.UTC(2026, month, Math.min(day + 1, 28), 10, 20)).toISOString()
  return {
    id: `enrollment-${student.id}`,
    studentId: student.id,
    schoolYear: '2026-2027',
    status,
    submittedAt,
    reviewedBy: status === 'pending' ? null : 'profile-admin',
    reviewedAt,
    requestedGradeLevel: student.gradeLevel,
    preferredSectionId: student.sectionId,
    guardianName: student.guardianName,
    guardianContact: student.guardianContact,
  }
})

export const documentRequests: DocumentRequest[] = [
  { id: 'document-001', studentId: students[0].id, documentType: 'Certificate of Enrollment', status: 'ready', requestedAt: '2026-12-26T09:05:00+08:00', readyAt: '2026-12-26T15:00:00+08:00' },
  { id: 'document-002', studentId: students[1].id, documentType: 'Good Moral Certificate', status: 'processing', requestedAt: '2026-12-25T13:40:00+08:00', readyAt: null },
  { id: 'document-003', studentId: students[2].id, documentType: 'Form 137', status: 'submitted', requestedAt: '2026-12-24T11:00:00+08:00', readyAt: null },
  { id: 'document-004', studentId: students[4].id, documentType: 'Certificate of Enrollment', status: 'released', requestedAt: '2026-12-20T10:00:00+08:00', readyAt: '2026-12-21T10:00:00+08:00' },
  { id: 'document-005', studentId: students[25].id, documentType: 'Transcript of Records', status: 'submitted', requestedAt: '2026-12-19T11:00:00+08:00', readyAt: null },
  { id: 'document-006', studentId: students[48].id, documentType: 'Good Moral Certificate', status: 'ready', requestedAt: '2026-12-18T08:30:00+08:00', readyAt: '2026-12-19T13:00:00+08:00' },
]

export const missingRequirements: MissingRequirement[] = [
  { studentId: students[84].id, items: ['Report card'] },
  { studentId: students[89].id, items: ['PSA birth certificate', 'Proof of address'] },
  { studentId: students[102].id, items: ['Good moral certificate'] },
]

export const activityLog: ActivityEvent[] = [
  { id: 'activity-1', actor: 'Mara Santos', action: 'approved enrollment for', target: 'Ana Dela Cruz', occurredAt: '2026-07-03T10:20:00+08:00' },
  { id: 'activity-2', actor: 'Mara Santos', action: 'marked a document ready for', target: 'Ana Dela Cruz', occurredAt: '2026-12-26T15:00:00+08:00' },
  { id: 'activity-3', actor: 'Paolo Reyes', action: 'updated a grade for', target: 'Ana Dela Cruz', occurredAt: '2026-12-25T15:45:00+08:00' },
]
