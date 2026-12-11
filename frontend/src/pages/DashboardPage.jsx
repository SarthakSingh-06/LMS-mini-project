import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Alert from '../components/Alert';
import { api } from '../services/api';

export default function DashboardPage() {
  const { user } = useAuth();
  const [report, setReport] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get('/grades/reports'), api.get('/assignments')])
      .then(([reportResponse, assignmentResponse]) => {
        setReport(reportResponse.data);
        setAssignments(assignmentResponse.data || []);
      })
      .catch((requestError) => setError(requestError.message));
  }, []);

  if (!report) {
    return (
      <div className="container">
        <Alert type="error" text={error} />
        {!error && <p>Loading dashboard...</p>}
      </div>
    );
  }

  const courseCodes = new Set(report.courseEnrollmentReport.map((course) => course.courseCode));
  const visibleAssignments = assignments.filter((assignment) => courseCodes.has(assignment.courseCode));
  const student = report.studentPerformanceReport[0];
  const stats = user.role === 'student'
    ? [
      ['Courses Enrolled', report.summary.coursesEnrolled],
      ['Assignments Submitted', report.summary.assignmentsSubmitted],
      ['Quizzes Attempted', report.summary.quizzesAttempted],
      ['Average Score', `${student?.averageScore || 0}%`]
    ]
    : user.role === 'instructor'
      ? [
        ['Courses Teaching', report.summary.coursesTeaching],
        ['Students Enrolled', report.summary.totalStudents],
        ['Submissions', report.summary.totalSubmissions]
      ]
      : [
        ['Total Users', report.summary.totalUsers],
        ['Total Courses', report.summary.totalCourses],
        ['Submissions', report.summary.totalSubmissions]
      ];

  return (
    <div className="container">
      <h2 style={{ marginBottom: '1rem' }}>Welcome, {user.name}</h2>
      <Alert type="error" text={error} />

      <div className="grid grid-3" style={{ marginBottom: '1.5rem' }}>
        {stats.map(([label, value]) => (
          <div className="card" key={label}>
            <p className="muted">{label}</p>
            <div className="stat-value">{value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-2">
        <div className="card">
          <h3>{user.role === 'student' ? 'My Enrolled Courses' : user.role === 'instructor' ? 'My Courses' : 'Courses Overview'}</h3>
          {report.courseEnrollmentReport.length === 0 ? (
            <p className="muted">
              {user.role === 'student'
                ? <>No courses yet. <Link to="/courses">Browse courses</Link></>
                : 'No courses available.'}
            </p>
          ) : (
            <ul>
              {report.courseEnrollmentReport.map((course) => (
                <li key={course.courseCode} style={{ marginBottom: '0.5rem', listStyle: 'none' }}>
                  <Link to={`/courses/${course.courseCode}`}>
                    <strong>{course.courseCode}</strong> — {course.courseTitle}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card">
          <h3>Upcoming Assignment Deadlines</h3>
          {visibleAssignments.length === 0 ? (
            <p className="muted">No assignments posted for your courses.</p>
          ) : (
            <ul>
              {visibleAssignments.slice(0, 5).map((assignment) => (
                <li key={assignment.assignmentId} style={{ marginBottom: '0.5rem', listStyle: 'none' }}>
                  <strong>{assignment.title}</strong> ({assignment.courseCode}) — Due{' '}
                  {new Date(assignment.deadline).toLocaleDateString()}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {user.role === 'student' && student && (
        <section style={{ marginTop: '1.25rem' }}>
          <h3 style={{ marginBottom: '0.75rem' }}>My Academic Performance</h3>
          <div className="grid grid-2">
            <div className="card">
              <h3>Assignment Submissions</h3>
              {student.assignments.length === 0 ? (
                <p className="muted">No assignments submitted yet.</p>
              ) : (
                <table>
                  <thead>
                    <tr><th>Assignment</th><th>Course</th><th>Score</th></tr>
                  </thead>
                  <tbody>
                    {student.assignments.map((assignment, index) => (
                      <tr key={`${assignment.courseCode}-${assignment.title}-${index}`}>
                        <td>{assignment.title}</td>
                        <td>{assignment.courseCode}</td>
                        <td>
                          {assignment.marksObtained === null
                            ? assignment.status
                            : `${assignment.marksObtained} / ${assignment.maxMarks}`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="card">
              <h3>Quiz Scores & Incorrect Questions</h3>
              {student.quizAttempts.length === 0 ? (
                <p className="muted">No quizzes attempted yet.</p>
              ) : (
                student.quizAttempts.map((attempt, index) => (
                  <details key={`${attempt.courseCode}-${attempt.quizTitle}-${index}`} style={{ marginBottom: '0.75rem' }}>
                    <summary>
                      <strong>{attempt.quizTitle}</strong> ({attempt.courseCode}) — {attempt.score} / {attempt.maxMarks}
                    </summary>
                    {attempt.wrongQuestions.length === 0 ? (
                      <p className="muted" style={{ marginTop: '0.5rem' }}>All questions correct.</p>
                    ) : (
                      <ul style={{ paddingLeft: '1.25rem', marginTop: '0.5rem' }}>
                        {attempt.wrongQuestions.map((wrong, wrongIndex) => (
                          <li key={`${wrong.questionNumber}-${wrongIndex}`} style={{ marginBottom: '0.5rem' }}>
                            <strong>Q{wrong.questionNumber}. {wrong.question}</strong>
                            <div>Your answer: {wrong.selectedAnswer}</div>
                            <div>Correct answer: {wrong.correctAnswer}</div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </details>
                ))
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
