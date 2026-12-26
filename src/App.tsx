import { useMemo, useState } from 'react'
import { activityLog as initialActivity, documentRequests, enrollments as initialEnrollments, grades, missingRequirements, profiles, sections, students, subjects } from './data/demoData'
import type { ActivityEvent, DocumentRequest, DocumentRequestStatus, Enrollment, Grade, Profile, Student, UserRole } from './types'
import './App.css'

const schoolYear = '2026–2027'
const enrollmentStorageKey = 'eskwelahub.demo.v2.enrollments'
const studentsStorageKey = 'eskwelahub.demo.v2.students'
const profilesStorageKey = 'eskwelahub.demo.v2.profiles'
const documentsStorageKey = 'eskwelahub.demo.v2.documents'
function readDemoEnrollments(): Enrollment[] {
  if (typeof window === 'undefined') return initialEnrollments
  try {
    const saved = window.localStorage.getItem(enrollmentStorageKey)
    return saved ? JSON.parse(saved) as Enrollment[] : initialEnrollments
  } catch {
    return initialEnrollments
  }
}
function saveDemoEnrollments(items: Enrollment[]) {
  try { window.localStorage.setItem(enrollmentStorageKey, JSON.stringify(items)) } catch { /* Demo still works in this session when storage is unavailable. */ }
}
function readDemoStudents(): Student[] {
  try { return typeof window === 'undefined' ? students : JSON.parse(window.localStorage.getItem(studentsStorageKey) ?? 'null') ?? students } catch { return students }
}
function saveDemoStudents(items: Student[]) {
  try { window.localStorage.setItem(studentsStorageKey, JSON.stringify(items)) } catch { /* Keep the form usable for this session. */ }
}
function readDemoProfiles(): Profile[] {
  try { return typeof window === 'undefined' ? profiles : JSON.parse(window.localStorage.getItem(profilesStorageKey) ?? 'null') ?? profiles } catch { return profiles }
}
function saveDemoProfiles(items: Profile[]) {
  try { window.localStorage.setItem(profilesStorageKey, JSON.stringify(items)) } catch { /* Keep the form usable for this session. */ }
}
function readDemoDocuments(): DocumentRequest[] {
  try { return typeof window === 'undefined' ? documentRequests : JSON.parse(window.localStorage.getItem(documentsStorageKey) ?? 'null') ?? documentRequests } catch { return documentRequests }
}
function saveDemoDocuments(items: DocumentRequest[]) {
  try { window.localStorage.setItem(documentsStorageKey, JSON.stringify(items)) } catch { /* Keep the demo usable for this session. */ }
}
const navItems = [
  { label: 'Overview', icon: '◫' },
  { label: 'Students', icon: '♙' },
  { label: 'Enrollment', icon: '▤', badge: 'pending' },
  { label: 'Sections & Subjects', icon: '▦' },
  { label: 'Teachers', icon: '♧' },
  { label: 'Grades', icon: '✎' },
  { label: 'Documents', icon: '▧', badge: 'documents' },
  { label: 'Reports', icon: '▥' },
]
const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const studentFor = (studentId: string) => readDemoStudents().find((student) => student.id === studentId)!
const profileFor = (profileId: string) => readDemoProfiles().find((profile) => profile.id === profileId)!
const studentName = (studentId: string) => profileFor(studentFor(studentId).profileId).fullName
const sectionFor = (sectionId: string | null) => sections.find((section) => section.id === sectionId)?.name ?? 'For assignment'
const shortDate = (date: string) => new Intl.DateTimeFormat('en-PH', { month: 'short', day: 'numeric' }).format(new Date(date))
const activityDate = (date: string) => {
  const time = new Date(date)
  const minutes = Math.floor((Date.now() - time.getTime()) / 60_000)
  if (minutes >= 0 && minutes < 1) return 'Just now'
  if (minutes > 0 && minutes < 60) return `${minutes}m ago`
  return new Intl.DateTimeFormat('en-PH', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(time)
}
const todayLabel = () => new Intl.DateTimeFormat('en-PH', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date()).toUpperCase()
const timeGreeting = () => {
  const hour = new Date().getHours()
  return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
}

function LandingPage() {
  const today = todayLabel()
  const approvedDemoCount = initialEnrollments.filter((item) => item.status === 'approved').length
  const pendingDemoCount = initialEnrollments.filter((item) => item.status === 'pending').length
  return (
    <main className="landing-page">
      <nav className="landing-nav">
        <a className="brand" href="#home"><span className="brand-mark">e<span>h</span></span><span className="brand-name">eskwela<span>hub</span></span></a>
        <div className="landing-nav-links"><a href="#features">Features</a><a href="#roles">For your school</a><a className="landing-nav-cta" href="/?login=1">Demo login <span>↗</span></a></div>
      </nav>
      <section className="landing-hero" id="home">
        <div className="hero-copy">
          <span className="hero-kicker"><i /> REGISTRAR & ENROLLMENT SYSTEM</span>
          <h1>School records,<br />made <em>simple.</em></h1>
          <p>Enrollment, student records, and school services in one clear workspace. Built to give every school day a smoother start.</p>
          <div className="hero-actions"><a className="hero-primary" href="/?login=1">Explore the live demo <span>→</span></a><a className="hero-secondary" href="#features">See what’s inside</a></div>
          <div className="hero-proof"><div className="proof-avatars"><span>MS</span><span>PR</span><span>AD</span></div><span>One connected workspace<br /><strong>for the whole school community</strong></span></div>
        </div>
        <div className="hero-art" aria-label="Preview of the EskwelaHub registrar dashboard">
          <div className="hero-glow" />
          <div className="hero-browser"><div className="browser-top"><div className="browser-dots"><i /><i /><i /></div><span>portal.eskwelahub.demo</span><span className="browser-lock">⌑</span></div><div className="browser-content"><div className="preview-sidebar"><div className="preview-brand"><i>e</i> eskwelahub</div><span className="preview-school">◈ &nbsp; Eskwela Demo Academy</span><div className="preview-nav active">▦ &nbsp; Overview</div><div className="preview-nav">♙ &nbsp; Students</div><div className="preview-nav">▤ &nbsp; Enrollment</div><div className="preview-nav">▧ &nbsp; Documents</div><div className="preview-nav">♧ &nbsp; Teachers</div></div><div className="preview-dashboard"><div className="preview-greeting"><div><span>{today}</span><strong>Your school at a glance</strong></div><i>MS</i></div><div className="preview-stats"><div><span>Total students</span><strong>{students.length}</strong><small>Demo records</small></div><div><span>Enrolled this term</span><strong>{approvedDemoCount}</strong><small>Approved applications</small></div><div><span>Pending enrollment</span><strong>{pendingDemoCount}</strong><small>Need review</small></div></div><div className="preview-lower"><div className="preview-chart"><strong>Enrollment overview</strong><span>Applications by month</span><div className="preview-bars"><i /><i /><i /><i /><i /><i /></div><div className="preview-months">Jul&nbsp;&nbsp;&nbsp; Aug&nbsp;&nbsp;&nbsp; Sep&nbsp;&nbsp;&nbsp; Oct&nbsp;&nbsp;&nbsp; Nov&nbsp;&nbsp;&nbsp; Dec</div></div><div className="preview-ring"><strong>Students by grade</strong><i><b>{students.length}</b></i><span>student records</span></div></div><div className="preview-table"><strong>Recent enrollment</strong><span>Ana Dela Cruz</span><i>Approved</i></div></div></div></div>
          <div className="floating-note note-enrolled"><span>✓</span><div><strong>Enrollment reviewed</strong><small>Registrar actions stay traceable</small></div></div>
          <div className="floating-note note-capacity"><span>↗</span><div><strong>Section capacity</strong><small>Clear class-size overview</small></div></div>
        </div>
      </section>
      <section className="landing-trust"><div><strong>ONE SYSTEM</strong><span>From first application to student records</span></div><div><strong>THREE ROLES</strong><span>Registrar, teacher, and student views</span></div><div><strong>DEMO READY</strong><span>Sample data for a safe portfolio preview</span></div></section>
      <section className="landing-features" id="features"><div className="landing-section-intro"><span className="hero-kicker"><i /> MADE FOR EVERY SCHOOL DAY</span><h2>Less chasing.<br /><em>More clarity.</em></h2><p>Keep the work that supports students organized, visible, and moving forward.</p></div><div className="feature-grid"><article><span>01</span><div className="feature-icon">▤</div><h3>Enrollment, end to end</h3><p>Receive applications, review requirements, and keep every decision visible.</p></article><article><span>02</span><div className="feature-icon mint">♙</div><h3>Student records in reach</h3><p>Find students quickly and keep their section, guardian, and status details together.</p></article><article><span>03</span><div className="feature-icon gold">▦</div><h3>One view for the school team</h3><p>Give registrars, teachers, and students the tools that fit their role.</p></article></div></section>
      <section className="landing-roles" id="roles"><div><span className="hero-kicker"><i /> BUILT AROUND YOUR TEAM</span><h2>Everyone knows<br />what comes next.</h2></div><div className="role-cards"><article><span className="role-symbol">⌂</span><div><h3>Registrar</h3><p>Manage student records, enrollment decisions, sections, and document requests.</p></div><a className="role-arrow" href="/?login=1" aria-label="Open the demo login for Registrar">↗</a></article><article><span className="role-symbol mint">♧</span><div><h3>Teacher</h3><p>See assigned classes, student lists, and enter grades by quarter.</p></div><a className="role-arrow" href="/?login=1" aria-label="Open the demo login for Teacher">↗</a></article><article><span className="role-symbol gold">♙</span><div><h3>Student</h3><p>Apply, track enrollment, check grades, and request school documents.</p></div><a className="role-arrow" href="/?login=1" aria-label="Open the demo login for Student">↗</a></article></div></section>
      <section className="landing-faq" id="faq"><div><span className="hero-kicker"><i /> BEFORE YOU EXPLORE</span><h2>Frequently asked<br />questions.</h2><p>Clear answers for anyone reviewing the portfolio demo.</p></div><div className="faq-list"><details><summary>Is this connected to a real school database?</summary><p>No. The workspaces use fabricated sample records and a browser-only demo store.</p></details><details><summary>Does the demo require a password?</summary><p>No. Choose a sample role from the demo account screen.</p></details><details><summary>Will changes appear on another device?</summary><p>No. Demo edits stay in this browser and are not shared between devices.</p></details><details><summary>Can I enter real student details?</summary><p>Please do not enter real student or guardian information in this portfolio demo.</p></details></div></section>
      <section className="landing-cta"><div><span>ESKWElaHUB · PORTFOLIO DEMO</span><h2>A clearer start<br />for every school year.</h2><p>Take a look around the registrar workspace using sample records.</p><a className="hero-primary" href="/?login=1">Open the demo workspace <span>→</span></a></div><div className="cta-stamp">SAMPLE<br />DATA ONLY</div></section>
      <footer className="landing-footer"><a className="brand" href="#home"><span className="brand-mark">e<span>h</span></span><span className="brand-name">eskwela<span>hub</span></span></a><span>Registrar & Enrollment System · Built by Jayrich</span><div className="landing-footer-links"><a href="#faq">FAQ</a><a href="mailto:jayrichedison.deguzman@gmail.com?subject=EskwelaHub%20portfolio%20demo">Contact Jayrich</a><a href="/?login=1">Open demo ↗</a></div></footer>
    </main>
  )
}

function LoginPage() {
  const demoAccounts: { role: UserRole; title: string; person: string; email: string; description: string; mark: string }[] = [
    { role: 'admin', title: 'Registrar', person: 'Mara Santos', email: 'admin@eskwelahub.demo', description: 'Review enrollment and manage school records.', mark: 'R' },
    { role: 'teacher', title: 'Teacher', person: 'Paolo Reyes', email: 'teacher@eskwelahub.demo', description: 'View assigned sections and sample grades.', mark: 'T' },
    { role: 'student', title: 'Student', person: 'Ana Dela Cruz', email: 'ana@eskwelahub.demo', description: 'Track enrollment, subjects, and documents.', mark: 'S' },
  ]

  return <main className="login-page"><nav className="login-nav"><a className="brand" href="/"><span className="brand-mark">e<span>h</span></span><span className="brand-name">eskwela<span>hub</span></span></a><a href="/">← Back to home</a></nav><section className="login-layout"><div className="login-intro"><span className="hero-kicker"><i /> SAMPLE DATA DEMO</span><h1>Choose your<br />workspace.</h1><p>Explore EskwelaHub using one of the three role views. These demo profiles use sample records only.</p><div className="login-side-note"><span>✳</span><div><strong>Made for the whole school team</strong><small>One demo · three ways to work</small></div></div></div><div className="login-card-list"><div className="login-card-heading"><div><p className="eyebrow">DEMO ACCOUNTS</p><h2>Continue as</h2></div><span className="demo-lock">DEMO</span></div>{demoAccounts.map((account) => <article className="login-account" key={account.role}><div className={`login-role-mark ${account.role}`}>{account.mark}</div><div className="login-account-info"><div className="login-account-title"><strong>{account.title}</strong><span>{account.person}</span></div><p>{account.description}</p><small>{account.email}</small></div><a href={`/?demo=dashboard&role=${account.role}`} aria-label={`Continue as ${account.title}`}>→</a></article>)}<p className="login-disclaimer">Demo access only. No password or real student data is used.</p></div></section><footer className="login-footer"><span>EskwelaHub · Registrar & Enrollment System</span><span>Portfolio demo by Jayrich</span></footer></main>
}

function RoleDashboard({ role }: { role: Exclude<UserRole, 'admin'> }) {
  const teacher = profiles.find((profile) => profile.email === 'teacher@eskwelahub.demo')!
  const currentStudents = readDemoStudents()
  const student = currentStudents[0]
  const studentProfile = profileFor(student.profileId)
  const [activeTab, setActiveTab] = useState('Overview')
  const [roleEnrollmentRows, setRoleEnrollmentRows] = useState<Enrollment[]>(readDemoEnrollments)
  const enrolledStudentIds = new Set(roleEnrollmentRows.filter((record) => record.status === 'approved').map((record) => record.studentId))
  const [applicationGrade, setApplicationGrade] = useState(String(student.gradeLevel))
  const [applicationSection, setApplicationSection] = useState(student.sectionId ?? '')
  const [applicationGuardian, setApplicationGuardian] = useState(student.guardianName)
  const [applicationContact, setApplicationContact] = useState(student.guardianContact)
  const [applicationNotice, setApplicationNotice] = useState('')
  const isTeacher = role === 'teacher'
  const person = isTeacher ? teacher : studentProfile
  const tabItems = isTeacher ? ['Overview', 'My Sections', 'Students', 'Grades'] : ['Overview', 'Enrollment', 'My Subjects', 'Grades', 'Documents']
  const teacherSections = sections.filter((section) => section.adviserId === teacher.id)
  const teacherStudents = currentStudents.filter((record) => enrolledStudentIds.has(record.id) && teacherSections.some((section) => section.id === record.sectionId))
  const teacherSubjects = subjects.filter((subject) => teacherSections.some((section) => section.gradeLevel === subject.gradeLevel))
  const [teacherGradebook, setTeacherGradebook] = useState<Grade[]>(grades.filter((record) => record.teacherId === teacher.id && teacherStudents.some((studentRecord) => studentRecord.id === record.studentId)))
  const [gradeStudentId, setGradeStudentId] = useState(teacherStudents[0]?.id ?? '')
  const [gradeSubjectId, setGradeSubjectId] = useState(teacherSubjects[0]?.id ?? '')
  const [gradeQuarter, setGradeQuarter] = useState<Grade['quarter']>(1)
  const [gradeValue, setGradeValue] = useState('')
  const [gradeNotice, setGradeNotice] = useState('')
  const studentEnrollment = roleEnrollmentRows.find((record) => record.studentId === student.id)
  const studentGrades = grades.filter((record) => record.studentId === student.id)
  const studentDocuments = readDemoDocuments().filter((record) => record.studentId === student.id)
  const roleTitle = isTeacher ? 'Teacher workspace' : 'Student portal'

  function saveGrade(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const numericGrade = Number(gradeValue)
    if (!gradeStudentId || !gradeSubjectId || !Number.isFinite(numericGrade) || numericGrade < 0 || numericGrade > 100) {
      setGradeNotice('Enter a grade from 0 to 100 and select a student and subject.')
      return
    }

    const existing = teacherGradebook.find((record) => record.studentId === gradeStudentId && record.subjectId === gradeSubjectId && record.quarter === gradeQuarter)
    if (existing) {
      setTeacherGradebook((current) => current.map((record) => record.id === existing.id ? { ...record, grade: numericGrade } : record))
      setGradeNotice('Grade updated in this demo session.')
    } else {
      setTeacherGradebook((current) => [...current, { id: `demo-grade-${Date.now()}`, studentId: gradeStudentId, subjectId: gradeSubjectId, quarter: gradeQuarter, grade: numericGrade, teacherId: teacher.id }])
      setGradeNotice('Grade saved in this demo session.')
    }
    setGradeValue('')
  }

  function navTo(tab: string) {
    setActiveTab(tab)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function submitStudentApplication(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const gradeLevel = Number(applicationGrade)
    const matchingSection = sections.find((section) => section.id === applicationSection && section.gradeLevel === gradeLevel)
    const submittedAt = new Date().toISOString()
    const existing = roleEnrollmentRows.find((record) => record.studentId === student.id)
    const application: Enrollment = {
      id: existing?.id ?? `enrollment-${Date.now()}`,
      studentId: student.id,
      schoolYear,
      status: 'pending',
      submittedAt,
      reviewedBy: null,
      reviewedAt: null,
      requestedGradeLevel: gradeLevel,
      preferredSectionId: matchingSection?.id ?? null,
      guardianName: applicationGuardian.trim(),
      guardianContact: applicationContact.trim(),
    }
    const updated = existing ? roleEnrollmentRows.map((record) => record.id === existing.id ? application : record) : [...roleEnrollmentRows, application]
    setRoleEnrollmentRows(updated)
    saveDemoEnrollments(updated)
    setApplicationNotice('Application submitted. You can track its status here.')
  }

  const studentGradeRows = (items: typeof grades) => <div className="detail-table-wrap"><table><thead><tr><th>SUBJECT</th><th>QUARTER</th><th>GRADE</th></tr></thead><tbody>{items.map((item) => { const subject = subjects.find((candidate) => candidate.id === item.subjectId)!; return <tr key={item.id}><td>{subject.code} · {subject.name}</td><td>Quarter {item.quarter}</td><td><span className="grade-value">{item.grade.toFixed(2)}</span></td></tr> })}</tbody></table>{items.length === 0 && <p className="empty-state">No sample grades yet.</p>}</div>
  let content
  if (activeTab === 'Overview') {
    content = isTeacher ? <><div className="role-stat-grid"><article className="role-stat"><span>Assigned sections</span><strong>{teacherSections.length}</strong></article><article className="role-stat"><span>Students in your sections</span><strong>{teacherStudents.length}</strong></article><article className="role-stat"><span>Grades entered</span><strong>{teacherGradebook.length}</strong></article></div><div className="panel role-panel"><div className="panel-heading"><div><h2>Your sections</h2><p>Current school year · {schoolYear}</p></div></div>{teacherSections.map((section) => <div className="role-section-row" key={section.id}><div className="teacher-avatar">{teacher.fullName.split(' ').map((part) => part[0]).join('')}</div><div><strong>Grade {section.gradeLevel} · {section.name}</strong><span>{currentStudents.filter((record) => enrolledStudentIds.has(record.id) && record.sectionId === section.id).length} students · Adviser</span></div><button onClick={() => navTo('Students')}>View class →</button></div>)}</div></> : <><div className="role-stat-grid"><article className="role-stat"><span>Enrollment status</span><strong className="role-status-text">{studentEnrollment?.status ?? 'Not submitted'}</strong></article><article className="role-stat"><span>Subjects this term</span><strong>{studentGrades.length}</strong></article><article className="role-stat"><span>Document requests</span><strong>{studentDocuments.length}</strong></article></div><div className="panel role-panel student-welcome"><div className="student-welcome-mark">✳</div><div><h2>Welcome, {studentProfile.fullName.split(' ')[0]}.</h2><p>Your school information and demo activity will appear here. This account uses sample data.</p><button onClick={() => navTo('Enrollment')}>Check enrollment status →</button></div></div></>
  } else if (isTeacher && (activeTab === 'Students' || activeTab === 'My Sections')) {
    content = <div className="detail-columns"><div className="detail-subpanel"><h2>Assigned sections</h2>{teacherSections.map((section) => <div className="role-section-row" key={section.id}><div><strong>Grade {section.gradeLevel} · {section.name}</strong><span>School year {section.schoolYear}</span></div><b>{currentStudents.filter((record) => enrolledStudentIds.has(record.id) && record.sectionId === section.id).length}/{section.capacity}</b></div>)}</div><div className="detail-subpanel"><h2>Class list</h2>{teacherStudents.map((record) => <div className="role-student-row" key={record.id}><div className={`student-avatar avatar-${record.id.slice(-1)}`}>{studentName(record.id).split(' ').map((part) => part[0]).join('')}</div><div><strong>{studentName(record.id)}</strong><span>{record.studentNumber} · Grade {record.gradeLevel}</span></div></div>)}</div></div>
  } else if (isTeacher && activeTab === 'Grades') {
    content = <><form className="grade-entry-form" onSubmit={saveGrade}><div className="grade-form-heading"><div><h2>Enter a grade</h2><p>Grades are saved in this browser demo session.</p></div><span className="demo-lock">TEACHER</span></div><label>Student<select value={gradeStudentId} onChange={(event) => setGradeStudentId(event.target.value)} required><option value="" disabled>Select student</option>{teacherStudents.map((record) => <option key={record.id} value={record.id}>{studentName(record.id)} · {record.studentNumber}</option>)}</select></label><label>Subject<select value={gradeSubjectId} onChange={(event) => setGradeSubjectId(event.target.value)} required>{teacherSubjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.code} · {subject.name}</option>)}</select></label><label>Quarter<select value={gradeQuarter} onChange={(event) => setGradeQuarter(Number(event.target.value) as Grade['quarter'])}>{[1, 2, 3, 4].map((quarter) => <option key={quarter} value={quarter}>Quarter {quarter}</option>)}</select></label><label>Grade<input type="number" min="0" max="100" step="0.01" value={gradeValue} onChange={(event) => setGradeValue(event.target.value)} placeholder="0–100" required /></label><button type="submit">Save grade</button>{gradeNotice && <p className="grade-entry-notice" role="status">{gradeNotice}</p>}</form>{studentGradeRows(teacherGradebook)}</>
  } else if (activeTab === 'Grades' || activeTab === 'My Subjects') {
    content = studentGradeRows(studentGrades)
  } else if (activeTab === 'Enrollment') {
    content = <div className="enrollment-flow"><div className="enrollment-status-card"><span className={`status-pill ${studentEnrollment?.status ?? 'pending'}`}>{studentEnrollment?.status ?? 'Not submitted'}</span><h2>School year {schoolYear}</h2><p>{studentEnrollment?.status === 'approved' ? 'Your enrollment has been approved.' : studentEnrollment?.status === 'rejected' ? 'Your application was not approved. You can update and submit it again.' : studentEnrollment ? 'Your application is waiting for registrar review.' : 'Complete the form below to submit your enrollment application.'}</p><div className="status-timeline"><span className={studentEnrollment ? 'done' : ''}>Application submitted</span><span className={studentEnrollment?.status === 'approved' || studentEnrollment?.status === 'rejected' ? 'done' : ''}>Registrar review</span><span className={studentEnrollment?.status === 'approved' ? 'done' : ''}>Enrollment confirmed</span></div></div>{studentEnrollment?.status !== 'approved' && <form className="application-form" onSubmit={submitStudentApplication}><div className="grade-form-heading"><div><h2>{studentEnrollment ? 'Update application' : 'Enrollment application'}</h2><p>Sample demo information only. Registrar review is required.</p></div></div><label>Student name<input value={studentProfile.fullName} readOnly /></label><label>Grade level<select value={applicationGrade} onChange={(event) => { setApplicationGrade(event.target.value); setApplicationSection('') }} required>{[7, 8, 9, 10, 11, 12].map((gradeLevel) => <option key={gradeLevel} value={gradeLevel}>Grade {gradeLevel}</option>)}</select></label><label>Preferred section<select value={applicationSection} onChange={(event) => setApplicationSection(event.target.value)}><option value="">No preference</option>{sections.filter((section) => section.gradeLevel === Number(applicationGrade)).map((section) => <option key={section.id} value={section.id}>{section.name} · {currentStudents.filter((record) => enrolledStudentIds.has(record.id) && record.sectionId === section.id).length}/{section.capacity}</option>)}</select></label><label>Parent / guardian<input value={applicationGuardian} onChange={(event) => setApplicationGuardian(event.target.value)} required /></label><label>Guardian contact<input type="tel" value={applicationContact} onChange={(event) => setApplicationContact(event.target.value)} pattern="[0-9+() .-]{7,20}" title="Enter a valid phone number" required /></label><button type="submit">{studentEnrollment ? 'Submit updated application' : 'Submit enrollment application'}</button>{applicationNotice && <p className="grade-entry-notice" role="status">{applicationNotice}</p>}</form>}</div>
  } else {
    content = <div className="role-document-list">{studentDocuments.map((request) => <div className="role-student-row" key={request.id}><div className="document-icon">▤</div><div><strong>{request.documentType}</strong><span>Requested {shortDate(request.requestedAt)} · {request.status}</span></div></div>)}{studentDocuments.length === 0 && <p className="empty-state">No document requests in this demo account.</p>}</div>
  }

  return <div className="app-shell role-app-shell"><aside className="sidebar"><a className="brand" href="/"><span className="brand-mark">e<span>h</span></span><span className="brand-name">eskwela<span>hub</span></span></a><div className="school-switcher"><div className="school-avatar">E</div><div className="school-details"><strong>Eskwela Demo Academy</strong><span>{roleTitle}</span></div></div><p className="nav-label">{isTeacher ? 'TEACHING' : 'MY SCHOOL'}</p><nav className="main-nav" aria-label="Role navigation">{tabItems.map((tab) => <button className={`nav-item${activeTab === tab ? ' active' : ''}`} type="button" aria-label={tab} title={tab} aria-current={activeTab === tab ? 'page' : undefined} key={tab} onClick={() => navTo(tab)}><span className="nav-icon" aria-hidden="true">{tab === 'Overview' ? '◫' : tab === 'Grades' ? '✎' : tab === 'Students' ? '♙' : tab === 'Documents' ? '▧' : '▤'}</span><span>{tab}</span></button>)}</nav><div className="sidebar-bottom"><div className="help-card"><span className="help-icon">?</span><strong>Demo workspace</strong><span>Sample records only</span><a href="/?login=1">Switch account ↗</a></div><div className="user-card"><div className="user-avatar">{person.fullName.split(' ').map((part) => part[0]).join('')}</div><div className="user-meta"><strong>{person.fullName}</strong><span>{isTeacher ? 'Teacher' : 'Student'}</span></div></div><a className="logout-link" href="/?login=1" aria-label="Log out and return to demo account selection"><span className="logout-icon">↪</span><span>Log out</span></a></div></aside><main className="main-content"><header className="topbar"><div className="breadcrumb"><a href="/?login=1">Demo accounts</a><span>/</span><strong>{activeTab}</strong></div><div className="topbar-actions"><span className="school-year">School year <strong>{schoolYear}</strong></span><div className="top-avatar">{person.fullName.split(' ').map((part) => part[0]).join('')}</div></div></header><div className="page-content"><section className="detail-page"><div className="detail-heading"><div><p className="eyebrow">{roleTitle.toUpperCase()} · {schoolYear}</p><h1>{activeTab === 'Overview' ? `${timeGreeting()}, ${person.fullName.split(' ')[0]}` : activeTab}</h1><p>{isTeacher ? 'Your classes and gradebook in one place.' : 'Your enrollment and school information at a glance.'}</p></div><span className="demo-lock">SAMPLE DATA</span></div>{content}</section><footer className="footer-note"><span>EskwelaHub</span><span>{roleTitle} · Demo data only</span><a href="/?login=1">Switch demo account ↗</a></footer></div></main></div>
}

function StudentEditorModal({ initial, onClose, onSave }: { initial: Student | 'new'; onClose: () => void; onSave: (student: Student, profile: Profile) => void }) {
  const existing = initial === 'new' ? null : initial
  const profile = existing ? profileFor(existing.profileId) : null
  const [fullName, setFullName] = useState(profile?.fullName ?? '')
  const [email, setEmail] = useState(profile?.email ?? '')
  const [studentNumber, setStudentNumber] = useState(existing?.studentNumber ?? '')
  const [gradeLevel, setGradeLevel] = useState(String(existing?.gradeLevel ?? 9))
  const [sectionId, setSectionId] = useState(existing?.sectionId ?? '')
  const [guardianName, setGuardianName] = useState(existing?.guardianName ?? '')
  const [guardianContact, setGuardianContact] = useState(existing?.guardianContact ?? '')
  const [error, setError] = useState('')

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const duplicate = readDemoStudents().some((record) => record.studentNumber.toLowerCase() === studentNumber.trim().toLowerCase() && record.id !== existing?.id)
    if (duplicate) { setError('That student number is already in use.'); return }
    const level = Number(gradeLevel)
    const section = sections.find((item) => item.id === sectionId)
    if (section && section.gradeLevel !== level) { setError('Choose a section for the selected grade level.'); return }
    if (section && !existing && readDemoStudents().filter((record) => readDemoEnrollments().some((enrollment) => enrollment.studentId === record.id && enrollment.status === "approved") && record.sectionId === section.id).length >= section.capacity) { setError('That section is at capacity. Choose another section.'); return }
    const profileId = existing?.profileId ?? `profile-${Date.now()}`
    onSave({ id: existing?.id ?? `student-${Date.now()}`, profileId, studentNumber: studentNumber.trim(), gradeLevel: level, sectionId: sectionId || null, status: existing?.status ?? 'active', guardianName: guardianName.trim(), guardianContact: guardianContact.trim() }, { id: profileId, fullName: fullName.trim(), email: email.trim(), role: 'student' })
  }

  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><form className="student-editor-modal" role="dialog" aria-modal="true" aria-labelledby="student-editor-title" onSubmit={submit}><div className="modal-heading"><div><p className="eyebrow">STUDENT RECORD</p><h2 id="student-editor-title">{existing ? 'Edit student' : 'Add student'}</h2></div><button type="button" className="modal-close" aria-label="Close form" onClick={onClose}>×</button></div><label>Full name<input value={fullName} onChange={(event) => setFullName(event.target.value)} required minLength={3} /></label><label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label><label>Student number<input value={studentNumber} onChange={(event) => setStudentNumber(event.target.value)} required /></label><label>Grade level<select value={gradeLevel} onChange={(event) => { setGradeLevel(event.target.value); setSectionId('') }}>{[7, 8, 9, 10, 11, 12].map((level) => <option key={level} value={level}>Grade {level}</option>)}</select></label><label>Section<select value={sectionId} onChange={(event) => setSectionId(event.target.value)}><option value="">For assignment</option>{sections.filter((section) => section.gradeLevel === Number(gradeLevel)).map((section) => { const count = readDemoStudents().filter((record) => readDemoEnrollments().some((enrollment) => enrollment.studentId === record.id && enrollment.status === "approved") && record.sectionId === section.id).length; return <option key={section.id} value={section.id}>{section.name} · {count}/{section.capacity}</option> })}</select></label><label>Parent / guardian<input value={guardianName} onChange={(event) => setGuardianName(event.target.value)} required /></label><label>Guardian contact<input type="tel" value={guardianContact} onChange={(event) => setGuardianContact(event.target.value)} pattern="[0-9+() .-]{7,20}" title="Enter a valid phone number" required /></label>{error && <p className="form-error" role="alert">{error}</p>}<div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button type="submit" className="primary-button">{existing ? 'Save changes' : 'Create student'}</button></div></form></div>
}

interface DetailPageProps {
  activeNav: string
  query: string
  enrollmentRows: Enrollment[]
  documentRows: DocumentRequest[]
  onReview: (enrollment: Enrollment, status: 'approved' | 'rejected') => void
  onAdvanceDocument: (request: DocumentRequest) => void
  onEditStudent: (student: Student | 'new') => void
}

function DetailPage({ activeNav, query, enrollmentRows, documentRows, onReview, onAdvanceDocument, onEditStudent }: DetailPageProps) {
  const search = query.trim().toLowerCase()
  const currentStudents = readDemoStudents()
  const enrolledStudentIds = new Set(enrollmentRows.filter((record) => record.status === 'approved').map((record) => record.studentId))
  const visibleStudents = currentStudents.filter((student) => {
    if (!search) return true
    const profile = profileFor(student.profileId)
    return profile.fullName.toLowerCase().includes(search) || student.studentNumber.toLowerCase().includes(search)
  })
  const descriptions: Record<string, string> = {
    Students: 'Search and review student records, grade level, and section placement.',
    Enrollment: 'Review applications and record registrar decisions.',
    'Sections & Subjects': 'Check section sizes and the subjects offered by grade level.',
    Teachers: 'See teacher accounts and their current section assignments.',
    Grades: 'Browse sample quarterly grades entered by teachers.',
    Documents: 'Track student document requests and their current status.',
    Reports: 'Download a sample student directory or review enrollment totals.',
  }
  const heading = activeNav === 'Sections & Subjects' ? 'Sections & subjects' : activeNav

  function downloadStudentCsv() {
    const rows = [['Student number', 'Student name', 'Grade', 'Section', 'Status'], ...currentStudents.map((student) => [student.studentNumber, studentName(student.id), String(student.gradeLevel), sectionFor(student.sectionId), student.status])]
    const csv = rows.map((row) => row.map((value) => `"${value.replaceAll('"', '""')}"`).join(',')).join('\r\n')
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    link.download = 'eskwelahub-demo-students.csv'
    link.click()
    URL.revokeObjectURL(link.href)
  }

  let content
  switch (activeNav) {
    case 'Students':
      content = <div className="detail-table-wrap"><table><thead><tr><th>STUDENT</th><th>GRADE</th><th>SECTION</th><th>GUARDIAN</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>{visibleStudents.map((student) => { const profile = profileFor(student.profileId); return <tr key={student.id}><td><div className="student-cell"><div className={`student-avatar avatar-${student.id.slice(-1)}`}>{profile.fullName.split(' ').map((part) => part[0]).join('')}</div><div><strong>{profile.fullName}</strong><span>{student.studentNumber}</span></div></div></td><td>Grade {student.gradeLevel}</td><td>{sectionFor(student.sectionId)}</td><td>{student.guardianName}<span className="sub-cell">{student.guardianContact}</span></td><td><span className={`status-pill ${student.status === 'active' ? 'approved' : student.status}`}>{student.status}</span></td><td><button className="edit-student-button" onClick={() => onEditStudent(student)}>Edit</button></td></tr>})}</tbody></table>{visibleStudents.length === 0 && <p className="empty-state">No students match “{query}”.</p>}</div>
      break
    case 'Enrollment':
      content = <div className="detail-table-wrap"><table><thead><tr><th>STUDENT</th><th>APPLICATION</th><th>SUBMITTED</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{enrollmentRows.map((enrollment) => { const student = studentFor(enrollment.studentId); const profile = profileFor(student.profileId); const missing = missingRequirements.find((item) => item.studentId === student.id); return <tr key={enrollment.id}><td><div className="student-cell"><div className={`student-avatar avatar-${student.id.slice(-1)}`}>{profile.fullName.split(' ').map((part) => part[0]).join('')}</div><div><strong>{profile.fullName}</strong><span>{student.studentNumber}</span></div></div></td><td>Grade {enrollment.requestedGradeLevel ?? student.gradeLevel}<span className="sub-cell">Preference: {sectionFor(enrollment.preferredSectionId ?? student.sectionId)}</span><span className="sub-cell">Guardian: {enrollment.guardianName ?? student.guardianName} · {enrollment.guardianContact ?? student.guardianContact}</span>{missing && <span className="requirement-alert">Missing: {missing.items.join(', ')}</span>}</td><td>{shortDate(enrollment.submittedAt)}</td><td><span className={`status-pill ${enrollment.status}`}>{enrollment.status}</span></td><td>{enrollment.status === 'pending' ? <div className="quick-actions"><button className="approve-button" onClick={() => onReview(enrollment, 'approved')}>Approve</button><button className="reject-button" onClick={() => onReview(enrollment, 'rejected')}>Reject</button></div> : <span className="reviewed-by">Reviewed {enrollment.reviewedAt ? shortDate(enrollment.reviewedAt) : ''}</span>}</td></tr>})}</tbody></table></div>
      break
    case 'Sections & Subjects':
      content = <div className="detail-columns"><div className="detail-subpanel"><h2>Sections</h2>{sections.map((section) => { const count = currentStudents.filter((student) => enrolledStudentIds.has(student.id) && student.sectionId === section.id).length; return <div className="capacity-item" key={section.id}><div className="capacity-title"><div><strong>Grade {section.gradeLevel} · {section.name}</strong><span>Adviser: {section.adviserId ? profileFor(section.adviserId).fullName : 'Not assigned'}</span></div><b>{count}<small>/{section.capacity}</small></b></div><div className="capacity-track"><i style={{ width: `${Math.round((count / section.capacity) * 100)}%` }} /></div></div>})}</div><div className="detail-subpanel"><h2>Subjects</h2>{subjects.map((subject) => <div className="subject-row" key={subject.id}><span className="subject-code">{subject.code}</span><div><strong>{subject.name}</strong><span>Grade {subject.gradeLevel}</span></div></div>)}</div></div>
      break
    case 'Teachers':
      content = <div className="detail-list">{profiles.filter((profile) => profile.role === 'teacher').map((teacher) => { const assigned = sections.filter((section) => section.adviserId === teacher.id); return <div className="detail-person" key={teacher.id}><div className="teacher-avatar">{teacher.fullName.split(' ').map((part) => part[0]).join('')}</div><div><strong>{teacher.fullName}</strong><span>{teacher.email}</span></div><div className="person-assignment">{assigned.length ? assigned.map((section) => `Grade ${section.gradeLevel} · ${section.name}`).join(', ') : 'No sections assigned'}</div><span className="teacher-status">Teacher</span></div>})}</div>
      break
    case 'Grades':
      content = <div className="detail-table-wrap"><table><thead><tr><th>STUDENT</th><th>SUBJECT</th><th>QUARTER</th><th>GRADE</th><th>TEACHER</th></tr></thead><tbody>{grades.map((item) => { const subject = subjects.find((candidate) => candidate.id === item.subjectId)!; return <tr key={item.id}><td><div className="student-cell"><div className="student-avatar avatar-1">{studentName(item.studentId).split(' ').map((part) => part[0]).join('')}</div><div><strong>{studentName(item.studentId)}</strong><span>{studentFor(item.studentId).studentNumber}</span></div></div></td><td>{subject.code} · {subject.name}</td><td>Quarter {item.quarter}</td><td><span className="grade-value">{item.grade.toFixed(2)}</span></td><td>{profileFor(item.teacherId).fullName}</td></tr>})}</tbody></table></div>
      break
    case 'Documents':
      content = <div className="detail-table-wrap"><table><thead><tr><th>STUDENT</th><th>DOCUMENT</th><th>REQUESTED</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>{documentRows.map((request) => <tr key={request.id}><td><strong className="plain-cell">{studentName(request.studentId)}</strong><span className="sub-cell">{studentFor(request.studentId).studentNumber}</span></td><td>{request.documentType}</td><td>{shortDate(request.requestedAt)}</td><td><span className={`status-pill ${request.status === 'ready' || request.status === 'released' ? 'approved' : request.status === 'rejected' ? 'rejected' : 'pending'}`}>{request.status}</span></td><td>{!['released', 'rejected'].includes(request.status) ? <button className="edit-student-button" onClick={() => onAdvanceDocument(request)}>{request.status === 'submitted' ? 'Start processing' : request.status === 'processing' ? 'Mark ready' : 'Mark released'}</button> : <span className="reviewed-by">Complete</span>}</td></tr>)}</tbody></table></div>
      break
    default:
      content = <div className="reports-view"><div className="report-stat"><span>Student records</span><strong>{currentStudents.length}</strong><small>Sample directory total</small></div><div className="report-stat"><span>Approved enrollments</span><strong>{enrollmentRows.filter((row) => row.status === 'approved').length}</strong><small>School year {schoolYear}</small></div><div className="report-stat"><span>Pending review</span><strong>{enrollmentRows.filter((row) => row.status === 'pending').length}</strong><small>Applications awaiting action</small></div><button className="primary-button report-export" onClick={downloadStudentCsv}>↓ Export student CSV</button></div>
  }

  return <section className="detail-page"><div className="detail-heading"><div><p className="eyebrow">REGISTRAR WORKSPACE · {schoolYear}</p><h1>{heading}</h1><p>{descriptions[activeNav] ?? 'Explore the registrar workspace.'}</p></div>{activeNav === 'Students' ? <div className="detail-heading-actions"><span className="table-count">{visibleStudents.length} students</span><button className="primary-button" onClick={() => onEditStudent('new')}>＋ Add student</button></div> : activeNav === 'Enrollment' && <span className="table-count">{enrollmentRows.length} applications</span>}</div><div className="panel detail-panel">{content}</div></section>
}

function Dashboard() {
  const admin = profiles.find((profile) => profile.role === 'admin')!
  const [studentRows, setStudentRows] = useState<Student[]>(readDemoStudents)
  const [profileRows, setProfileRows] = useState<Profile[]>(readDemoProfiles)
  const [studentEditor, setStudentEditor] = useState<Student | 'new' | null>(null)
  const [enrollmentRows, setEnrollmentRows] = useState<Enrollment[]>(readDemoEnrollments)
  const [documentRows, setDocumentRows] = useState<DocumentRequest[]>(readDemoDocuments)
  const [events, setEvents] = useState<ActivityEvent[]>(initialActivity)
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [activeNav, setActiveNav] = useState('Overview')
  const dateLabel = todayLabel()
  const greeting = timeGreeting()
  const pending = enrollmentRows.filter((item) => item.status === 'pending').length
  const approved = enrollmentRows.filter((item) => item.status === 'approved').length
  const openDocuments = documentRows.filter((item) => !['released', 'rejected'].includes(item.status)).length
  const chartCounts = months.map((_, index) => enrollmentRows.filter((item) => new Date(item.submittedAt).getMonth() === index + 6).length)
  const chartTotal = chartCounts.reduce((sum, count) => sum + count, 0)
  const chartScale = Math.max(2, ...chartCounts)
  const grades = [7, 8, 9, 10, 11, 12].map((gradeLevel) => ({ gradeLevel, count: studentRows.filter((student) => student.gradeLevel === gradeLevel).length }))
  const searchResults = useMemo(() => {
    const text = query.trim().toLowerCase()
    if (!text) return []
    return studentRows.filter((student) => {
      const profile = profileFor(student.profileId)
      return profile.fullName.toLowerCase().includes(text) || student.studentNumber.toLowerCase().includes(text)
    }).slice(0, 5)
  }, [query, studentRows])

  function navigate(label: string) {
    setActiveNav(label)
    setSearchOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function saveStudentRecord(student: Student, profile: Profile) {
    const nextStudents = studentRows.some((record) => record.id === student.id)
      ? studentRows.map((record) => record.id === student.id ? student : record)
      : [...studentRows, student]
    const nextProfiles = profileRows.some((record) => record.id === profile.id)
      ? profileRows.map((record) => record.id === profile.id ? profile : record)
      : [...profileRows, profile]
    setStudentRows(nextStudents)
    setProfileRows(nextProfiles)
    saveDemoStudents(nextStudents)
    saveDemoProfiles(nextProfiles)
    setStudentEditor(null)
  }

  function reviewEnrollment(enrollment: Enrollment, status: 'approved' | 'rejected') {
    const reviewedAt = new Date().toISOString()
    const reviewedStudentStatus: Student['status'] = status === 'approved' ? 'active' : 'rejected'
    const nextStudents = studentRows.map((student) => student.id === enrollment.studentId ? { ...student, status: reviewedStudentStatus } : student)
    setStudentRows(nextStudents)
    saveDemoStudents(nextStudents)
    setEnrollmentRows((rows) => {
      const updated = rows.map((row) => row.id === enrollment.id ? { ...row, status, reviewedBy: admin.id, reviewedAt } : row)
      saveDemoEnrollments(updated)
      return updated
    })
    const event: ActivityEvent = {
      id: `activity-${Date.now()}`,
      actor: admin.fullName,
      action: `${status} enrollment for`,
      target: studentName(enrollment.studentId),
      occurredAt: reviewedAt,
    }
    setEvents((current) => [event, ...current])
  }

  function advanceDocument(request: DocumentRequest) {
    const nextStatus: Partial<Record<DocumentRequestStatus, DocumentRequestStatus>> = { submitted: 'processing', processing: 'ready', ready: 'released' }
    const status = nextStatus[request.status]
    if (!status) return
    const changedAt = new Date().toISOString()
    setDocumentRows((rows) => {
      const updated = rows.map((row) => row.id === request.id ? { ...row, status, readyAt: status === 'ready' ? changedAt : row.readyAt } : row)
      saveDemoDocuments(updated)
      return updated
    })
    setEvents((current) => [{ id: `activity-${Date.now()}`, actor: admin.fullName, action: `${status === 'released' ? 'released a document for' : `marked a document ${status} for`}`, target: studentName(request.studentId), occurredAt: changedAt }, ...current])
  }

  return (
    <div className="app-shell" id="overview">
      <aside className="sidebar">
        <a className="brand" href="/"><span className="brand-mark">e<span>h</span></span><span className="brand-name">eskwela<span>hub</span></span></a>
        <div className="school-switcher"><div className="school-avatar">E</div><div className="school-details"><strong>Eskwela Demo Academy</strong><span>School portal</span></div><span className="chevron">⌄</span></div>
        <p className="nav-label">WORKSPACE</p>
        <nav className="main-nav" aria-label="Main navigation">
          {navItems.map((item) => {
            const badge = item.badge === 'pending' ? pending : item.badge === 'documents' ? documentRows.filter((request) => request.status === 'submitted').length : 0
            return <button type="button" className={`nav-item${activeNav === item.label ? ' active' : ''}`} aria-label={item.label} title={item.label} aria-current={activeNav === item.label ? 'page' : undefined} key={item.label} onClick={() => navigate(item.label)}><span className="nav-icon" aria-hidden="true">{item.icon}</span><span>{item.label}</span>{badge > 0 && <span className="nav-badge">{badge}</span>}</button>
          })}
        </nav>
        <div className="sidebar-bottom"><div className="help-card"><span className="help-icon">?</span><strong>Need a hand?</strong><span>Questions about the demo?</span><a href="mailto:jayrichedison.deguzman@gmail.com?subject=EskwelaHub%20demo%20support">Contact Jayrich <span>↗</span></a></div><div className="user-card"><div className="user-avatar">MS</div><div className="user-meta"><strong>{admin.fullName}</strong><span>Registrar Admin</span></div></div><a className="logout-link" href="/?login=1" aria-label="Log out and return to demo account selection"><span className="logout-icon">↪</span><span>Log out</span></a></div>
      </aside>

      <main className="main-content">
        <header className="topbar"><div className="breadcrumb"><a href="/">Public site</a><span>/</span><strong>{activeNav}</strong></div><div className="topbar-actions"><div className="global-search"><span>⌕</span><input aria-label="Search students by name or student number" placeholder="Search students by name or ID..." value={query} onChange={(event) => { setQuery(event.target.value); setSearchOpen(true) }} onFocus={() => setSearchOpen(true)} onKeyDown={(event) => { if (event.key === 'Escape') setSearchOpen(false) }} /><kbd>⌘ K</kbd>{searchOpen && query.trim() && <div className="search-results">{searchResults.length ? searchResults.map((student) => { const profile = profileFor(student.profileId); return <a href="#students" key={student.id} onClick={() => { setSearchOpen(false); setActiveNav('Students') }}><span className="student-avatar avatar-1">{profile.fullName.split(' ').map((part) => part[0]).join('')}</span><span><strong>{profile.fullName}</strong><small>{student.studentNumber} · Grade {student.gradeLevel}</small></span><b>↗</b></a> }) : <div className="no-results">No student matches “{query}”</div>}</div>}</div><span className="school-year">School year <strong>{schoolYear}</strong><span>⌄</span></span><div className="notification-wrap"><button className="icon-button" aria-label="Notifications" aria-expanded={notificationsOpen} onClick={() => setNotificationsOpen((open) => !open)}>♧{(pending + documentRows.filter((item) => item.status === 'submitted').length) > 0 && <i />}</button>{notificationsOpen && <div className="notification-popover" role="region" aria-label="Notifications"><div className="notification-heading"><strong>Notifications</strong><button onClick={() => setNotificationsOpen(false)}>Close</button></div>{enrollmentRows.filter((item) => item.status === 'pending').slice(0, 4).map((item) => <button className="notification-item" key={item.id} onClick={() => { setNotificationsOpen(false); navigate('Enrollment') }}><b>Enrollment awaiting review</b><span>{studentName(item.studentId)} · Grade {item.requestedGradeLevel ?? studentFor(item.studentId).gradeLevel}</span></button>)}{documentRows.filter((item) => item.status === 'submitted').slice(0, 4).map((item) => <button className="notification-item" key={item.id} onClick={() => { setNotificationsOpen(false); navigate('Documents') }}><b>New document request</b><span>{item.documentType} · {studentName(item.studentId)}</span></button>)}{pending === 0 && documentRows.every((item) => item.status !== 'submitted') && <p className="notification-empty">You’re all caught up.</p>}</div>}</div><div className="top-avatar">MS</div></div></header>

        {activeNav === 'Overview' ? (
        <div className="page-content">
          <section className="welcome-row"><div><p className="eyebrow">{dateLabel}</p><h1>{greeting}, {admin.fullName.split(' ')[0]} <span className="wave">✳</span></h1><p className="welcome-copy">Here’s what’s happening at your school today.</p></div><button className="primary-button" onClick={() => setStudentEditor('new')}><span>＋</span> Add student</button></section>

          <section className="stats-grid" aria-label="School summary">
            <article className="stat-card"><div className="stat-top"><span>Total students</span><span className="stat-icon indigo">♙</span></div><strong className="stat-value">{studentRows.length}</strong><div className="stat-foot"><span className="neutral-trend">Sample records</span><span>in the student directory</span></div><div className="sparkline indigo-line"><i /><i /><i /><i /><i /><i /><i /><i /></div></article>
            <article className="stat-card"><div className="stat-top"><span>Enrolled this term</span><span className="stat-icon green">✓</span></div><strong className="stat-value">{approved}</strong><div className="stat-foot"><span className="neutral-trend">Approved applications</span><span>for {schoolYear}</span></div><div className="sparkline green-line"><i /><i /><i /><i /><i /><i /><i /><i /></div></article>
            <article className="stat-card"><div className="stat-top"><span>Pending enrollment</span><span className="stat-icon amber">◷</span></div><strong className="stat-value">{pending}</strong><div className="stat-foot"><span className="neutral-trend">Needs attention</span><span>applications to review</span></div><div className="sparkline amber-line"><i /><i /><i /><i /><i /><i /><i /><i /></div></article>
            <article className="stat-card"><div className="stat-top"><span>Document requests</span><span className="stat-icon violet">▤</span></div><strong className="stat-value">{openDocuments}</strong><div className="stat-foot"><span className="neutral-trend">{documentRows.filter((item) => item.status === 'submitted').length} new</span><span>requests in progress</span></div><div className="sparkline violet-line"><i /><i /><i /><i /><i /><i /><i /><i /></div></article>
          </section>

          <section className="dashboard-grid">
            <article className="panel chart-panel"><div className="panel-heading"><div><h2>Enrollment overview</h2><p>Student applications by month</p></div><span className="chart-term">{schoolYear}</span></div><div className="chart-legend"><span><i className="legend-dot" /> Enrollment applications</span><span className="chart-total">{chartTotal} <small>applications</small></span></div><div className="chart"><div className="chart-y"><span>{chartScale}</span><span>{Math.ceil(chartScale / 2)}</span><span>0</span></div><div className="chart-area"><div className="chart-gridlines three"><i /><i /><i /></div><div className="bars">{chartCounts.map((count, index) => { const height = (count / chartScale) * 100; return <div className="bar-wrap" key={months[index]}><span className="bar-count" style={{ bottom: `calc(22px + ${height}%)` }}>{count}</span><div className="bar" style={{ height: `${height}%` }} /><span className="bar-label">{months[index]}</span></div> })}</div></div></div></article>

            <article className="panel breakdown-panel"><div className="panel-heading"><div><h2>Students by grade</h2><p>Based on demo student records</p></div><span className="count-chip">{studentRows.length} total</span></div><div className="grade-bars">{grades.filter((grade) => grade.count || [7, 8, 9, 10].includes(grade.gradeLevel)).map((grade) => { const percent = studentRows.length ? Math.round((grade.count / studentRows.length) * 100) : 0; return <div className="grade-row" key={grade.gradeLevel}><span>Grade {grade.gradeLevel}</span><div className="grade-track"><i style={{ width: `${percent}%` }} /></div><strong>{grade.count}</strong><small>{percent}%</small></div> })}</div></article>
          </section>

          <section className="dashboard-grid lower-grid" id="students">
            <article className="panel requests-panel" id="enrollment"><div className="panel-heading"><div><h2>Recent enrollment</h2><p>Review applications here; decisions are added to the activity log</p></div><span className="table-count">{enrollmentRows.length} applications</span></div><div className="table-wrap"><table><thead><tr><th>STUDENT</th><th>GRADE & SECTION</th><th>SUBMITTED</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{enrollmentRows.slice(0, 6).map((enrollment) => { const student = studentFor(enrollment.studentId); const profile = profileFor(student.profileId); return <tr key={enrollment.id}><td><div className="student-cell"><div className={`student-avatar avatar-${student.id.slice(-1)}`}>{profile.fullName.split(' ').map((part) => part[0]).join('')}</div><div><strong>{profile.fullName}</strong><span>{student.studentNumber}</span></div></div></td><td>Grade {student.gradeLevel}<span className="sub-cell">{sectionFor(student.sectionId)}</span></td><td>{shortDate(enrollment.submittedAt)}</td><td><span className={`status-pill ${enrollment.status}`}>{enrollment.status[0].toUpperCase() + enrollment.status.slice(1)}</span></td><td>{enrollment.status === 'pending' ? <div className="quick-actions"><button className="approve-button" onClick={() => reviewEnrollment(enrollment, 'approved')}>Approve</button><button className="reject-button" onClick={() => reviewEnrollment(enrollment, 'rejected')}>Reject</button></div> : <span className="reviewed-by">Reviewed</span>}</td></tr> })}</tbody></table></div><a href="#students" className="mobile-view-all">All student records →</a></article>
            <article className="panel documents-panel" id="documents"><div className="panel-heading"><div><h2>Document requests</h2><p>Advance each request through processing</p></div><span className="table-count">{openDocuments} open</span></div><div className="request-list">{documentRows.slice(0, 6).map((request) => <div className="request-item" key={request.id}><div className="document-icon">▤</div><div className="request-info"><strong>{request.documentType}</strong><span>{studentName(request.studentId)} · {shortDate(request.requestedAt)}</span></div><button className={`status-dot-button ${request.status}`} title={request.status} aria-label={`${request.status} document request for ${studentName(request.studentId)}`} onClick={() => advanceDocument(request)}>{request.status === 'submitted' ? 'Start' : request.status === 'processing' ? 'Ready' : request.status === 'ready' ? 'Release' : 'Done'}</button></div>)}</div><div className="document-key"><i /> Submitted <i className="processing-key" /> Processing <i className="ready-key" /> Ready</div></article>
          </section>

          <section className="dashboard-grid utility-grid" id="sections">
            <article className="panel utility-panel"><div className="panel-heading"><div><h2>Section capacity</h2><p>Approved students compared with room capacity</p></div><span className="text-kicker">{sections.length} sections</span></div><div className="capacity-list">{sections.map((section) => { const count = studentRows.filter((student) => student.sectionId === section.id && enrollmentRows.some((enrollment) => enrollment.studentId === student.id && enrollment.status === "approved")).length; const percent = Math.round((count / section.capacity) * 100); return <div className="capacity-item" key={section.id}><div className="capacity-title"><div><strong>Grade {section.gradeLevel} · {section.name}</strong><span>{section.schoolYear}</span></div><b>{count}<small>/{section.capacity}</small></b></div><div className="capacity-track"><i style={{ width: `${percent}%` }} /></div><span className="capacity-note">{section.capacity - count} seats available</span></div> })}</div></article>
            <article className="panel utility-panel requirements-panel" id="requirements"><div className="panel-heading"><div><h2>Missing requirements</h2><p>Applications with documents to follow up</p></div><span className="alert-count">{missingRequirements.length} students</span></div><div className="missing-list">{missingRequirements.map((item) => { const student = studentFor(item.studentId); const profile = profileFor(student.profileId); return <div className="missing-item" key={item.studentId}><div className="missing-avatar">!</div><div className="missing-info"><strong>{profile.fullName}</strong><span>{student.studentNumber} · {item.items.length} missing</span><small>{item.items.join(', ')}</small></div><a href="#enrollment" aria-label={`Review ${profile.fullName}'s requirements`}>↗</a></div> })}</div></article>
          </section>

          <section className="dashboard-grid utility-grid" id="teachers">
            <article className="panel utility-panel teacher-panel"><div className="panel-heading"><div><h2>Teachers</h2><p>Current class assignments</p></div><a href="#teachers" className="text-link">View all <span>→</span></a></div>{profiles.filter((profile) => profile.role === 'teacher').map((teacher) => { const assigned = sections.filter((section) => section.adviserId === teacher.id); return <div className="teacher-row" key={teacher.id}><div className="teacher-avatar">{teacher.fullName.split(' ').map((part) => part[0]).join('')}</div><div><strong>{teacher.fullName}</strong><span>{assigned.length ? assigned.map((section) => `Grade ${section.gradeLevel} · ${section.name}`).join(', ') : 'No sections assigned'}</span></div><span className="teacher-status">Teacher</span></div> })}<div className="grades-preview" id="grades"><div><h3>Grades workspace</h3><p>Quarterly grade entry and student progress are ready for the teacher phase.</p></div><span className="grade-preview-mark">✎</span></div></article>
            <article className="panel utility-panel activity-panel" id="reports"><div className="panel-heading"><div><h2>Activity log</h2><p>Recent actions and who made them</p></div><span className="audit-chip">AUDIT TRAIL</span></div><div className="activity-list">{events.slice(0, 5).map((event) => <div className="activity-item" key={event.id}><div className="activity-dot" /><div className="activity-copy"><p><strong>{event.actor}</strong> {event.action} <strong>{event.target}</strong></p><span>{activityDate(event.occurredAt)}</span></div></div>)}</div></article>
          </section>
          <footer className="footer-note"><span>EskwelaHub</span><span>Registrar workspace · Demo data only</span><a href="/">Public landing page ↗</a></footer>
        </div>
        ) : (
          <div className="page-content">
            <DetailPage activeNav={activeNav} query={query} enrollmentRows={enrollmentRows} documentRows={documentRows} onReview={reviewEnrollment} onAdvanceDocument={advanceDocument} onEditStudent={(student) => setStudentEditor(student)} />
            <footer className="footer-note"><span>EskwelaHub</span><span>Registrar workspace · Demo data only</span><a href="/">Public landing page ↗</a></footer>
          </div>
        )}
      </main>
      {studentEditor && <StudentEditorModal initial={studentEditor} onClose={() => setStudentEditor(null)} onSave={saveStudentRecord} />}
    </div>
  )
}

export default function App() {
  const params = new URLSearchParams(window.location.search)
  if (params.has('login')) return <LoginPage />
  if (params.get('demo') === 'dashboard') {
    const role = params.get('role')
    if (role === 'teacher' || role === 'student') return <RoleDashboard role={role} />
    return <Dashboard />
  }
  return <LandingPage />
}
