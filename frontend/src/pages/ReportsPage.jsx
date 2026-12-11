import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Alert from '../components/Alert';
import { api } from '../services/api';

function StudentPerformanceTable({ students }) {
  return (
    <table>
      <thead>
        <tr>
          <th>Student</th>
          <th>Courses</th>
          <th>Assignments Submitted</th>
          <th>Quizzes Attempted</th>
          <th>Average Score</th>
          <th>Performance Details</th>
        </tr>
      </thead>
      <tbody>
        {students.map((student) => (
          <tr key={student.studentId}>
            <td>
              <strong>{student.name}</strong>
              <div className="muted">{student.studentId}{student.rollNo ? ` · Roll ${student.rollNo}` : ''}</div>
              <div className="muted">{student.department || ''}</div>
            </td>
            <td>{student.coursesEnrolled}</td>
            <td>{student.assignmentsSubmitted}</td>
            <td>{student.quizzesAttempted}</td>
            <td>{student.averageScore}%</td>
            <td>
              <details>
                <summary>View scores</summary>
                {student.assignments.map((assignment, index) => (
                  <p key={`assignment-${index}`} style={{ marginTop: '0.5rem' }}>
                    Assignment: {assignment.title} ({assignment.courseCode}) —{' '}
                    {assignment.marksObtained === null
                      ? assignment.status
                      : `${assignment.marksObtained} / ${assignment.maxMarks}`}
                  </p>
                ))}
                {student.quizAttempts.map((attempt, index) => (
                  <details key={`quiz-${index}`} style={{ marginTop: '0.5rem' }}>
                    <summary>{attempt.quizTitle} ({attempt.courseCode}) — {attempt.score} / {attempt.maxMarks}</summary>
                    {attempt.wrongQuestions.length === 0 ? (
                      <p className="muted">All questions correct.</p>
                    ) : (
                      <ul style={{ paddingLeft: '1.25rem' }}>
                        {attempt.wrongQuestions.map((wrong, wrongIndex) => (
                          <li key={`wrong-${wrongIndex}`}>
                            Q{wrong.questionNumber}. {wrong.question} — Student: {wrong.selectedAnswer}; Correct: {wrong.correctAnswer}
                          </li>
                        ))}
                      </ul>
                    )}
                  </details>
                ))}
                {student.assignments.length === 0 && student.quizAttempts.length === 0 && (
                  <p className="muted" style={{ marginTop: '0.5rem' }}>No submissions or quiz attempts.</p>
                )}
              </details>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function ReportsPage() {
  const { user } = useAuth();
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/grades/reports')
      .then((response) => setReport(response.data))
      .catch((requestError) => setError(requestError.message));
  }, []);

  if (!report) {
    return (
      <div className="container">
        <Alert type="error" text={error} />
        {!error && <p>Loading reports...</p>}
      </div>
    );
  }

  return (
    <div className="container">
      <h2>{user.role === 'admin' ? 'Academic & System Reports' : 'Course & Student Performance'}</h2>
      <Alert type="error" text={error} />

      <div className="grid grid-3" style={{ margin: '1.25rem 0' }}>
        {(user.role === 'admin'
          ? [
            ['Total Students', report.summary.totalStudents],
            ['Total Instructors', report.summary.totalInstructors],
            ['Total Courses', report.summary.totalCourses],
            ['Total Submissions', report.summary.totalSubmissions],
            ['Quiz Attempts', report.summary.totalQuizAttempts]
          ]
          : [
            ['Courses Teaching', report.summary.coursesTeaching],
            ['Students Enrolled', report.summary.totalStudents],
            ['Assignment Submissions', report.summary.totalSubmissions],
            ['Quiz Attempts', report.summary.totalQuizAttempts]
          ]).map(([label, value]) => (
          <div className="card" key={label}>
            <p className="muted">{label}</p>
            <div className="stat-value">{value}</div>
          </div>
        ))}
      </div>

      {user.role === 'admin' && (
        <div className="card" style={{ marginBottom: '1.25rem' }}>
          <h3>Instructor Workload</h3>
          {report.instructorPerformanceReport.length === 0 ? (
            <p className="muted">No instructors registered.</p>
          ) : (
            <table>
              <thead>
                <tr><th>Instructor</th><th>Courses Teaching</th><th>Course & Assignment Details</th></tr>
              </thead>
              <tbody>
                {report.instructorPerformanceReport.map((instructor) => (
                  <tr key={instructor.instructorId}>
                    <td>
                      <strong>{instructor.name}</strong>
                      <div className="muted">{instructor.instructorId} · {instructor.department || ''}</div>
                    </td>
                    <td>{instructor.coursesTeaching}</td>
                    <td>
                      {instructor.courses.length === 0 ? <span className="muted">No courses assigned</span> : (
                        <ul style={{ paddingLeft: '1.25rem' }}>
                          {instructor.courses.map((course) => (
                            <li key={course.courseCode}>
                              {course.courseCode} — {course.courseTitle}: {course.assignmentCount} assignments, {course.enrolledCount} students
                            </li>
                          ))}
                        </ul>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <h3>{user.role === 'admin' ? 'Course Enrollment & Assignment Report' : 'My Courses'}</h3>
        {report.courseEnrollmentReport.length === 0 ? (
          <p className="muted">No courses to report.</p>
        ) : (
          <table>
            <thead>
              <tr><th>Code</th><th>Title</th><th>Semester</th><th>Enrolled</th><th>Assignments</th></tr>
            </thead>
            <tbody>
              {report.courseEnrollmentReport.map((course) => (
                <tr key={course.courseCode}>
                  <td>{course.courseCode}</td>
                  <td>{course.courseTitle}</td>
                  <td>{course.semester}</td>
                  <td>{course.enrolledCount}</td>
                  <td>{course.assignmentCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="card">
        <h3>{user.role === 'admin' ? 'Student Performance' : 'Students in My Courses'}</h3>
        {report.studentPerformanceReport.length === 0 ? (
          <p className="muted">No student performance data available.</p>
        ) : (
          <StudentPerformanceTable students={report.studentPerformanceReport} />
        )}
      </div>
    </div>
  );
}
