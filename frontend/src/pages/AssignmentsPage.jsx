import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import Alert from '../components/Alert';

export default function AssignmentsPage() {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [courses, setCourses] = useState([]);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [gradeInputs, setGradeInputs] = useState({});

  const { register, handleSubmit, reset } = useForm();

  const loadAll = () => {
    api.get('/assignments').then((res) => setAssignments(res.data || [])).catch(() => {});
    api.get('/assignments/submissions').then((res) => setSubmissions(res.data || [])).catch(() => {});
    api.get('/courses').then((res) => setCourses(res.data || [])).catch(() => {});
  };

  useEffect(() => { loadAll(); }, []);

  const onCreateAssignment = async (data) => {
    setFeedback({ type: '', text: '' });
    try {
      const res = await api.post('/assignments', data);
      setFeedback({ type: 'success', text: res.message });
      reset();
      loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleSubmitWork = async (assignmentId, file) => {
    setFeedback({ type: '', text: '' });
    const formData = new FormData();
    if (file) formData.append('file', file);
    else formData.append('fileName', 'assignment_submission.pdf');

    try {
      const res = await api.post(`/assignments/${assignmentId}/submit`, formData);
      setFeedback({ type: 'success', text: res.message });
      loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleGrade = async (submissionId) => {
    setFeedback({ type: '', text: '' });
    const marksObtained = gradeInputs[submissionId];
    try {
      const res = await api.put(`/assignments/submissions/${submissionId}/grade`, { marksObtained });
      setFeedback({ type: 'success', text: res.message });
      loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  return (
    <div className="container">
      <h2>Assignments & Submissions</h2>
      <Alert type={feedback.type} text={feedback.text} />

      {(user.role === 'instructor' || user.role === 'admin') && (
        <div className="card" style={{ marginBottom: '1.25rem' }}>
          <h3>Post New Assignment</h3>
          <form onSubmit={handleSubmit(onCreateAssignment)} className="grid grid-2">
            <div className="form-group">
              <label>Course</label>
              <select {...register('courseCode', { required: true })}>
                {courses.map((c) => (
                  <option key={c.courseCode} value={c.courseCode}>
                    {c.courseCode} - {c.courseTitle}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Assignment Title</label>
              <input {...register('title', { required: true })} placeholder="Lab 5: Class Diagram" />
            </div>
            <div className="form-group">
              <label>Deadline</label>
              <input type="datetime-local" {...register('deadline', { required: true })} />
            </div>
            <div className="form-group">
              <label>Max Marks</label>
              <input type="number" defaultValue={100} {...register('maxMarks')} />
            </div>
            <div>
              <button className="btn" type="submit">Create Assignment</button>
            </div>
          </form>
        </div>
      )}

      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <h3>All Assignments</h3>
        <table>
          <thead>
            <tr>
              <th>Course</th>
              <th>Title</th>
              <th>Deadline</th>
              <th>Max Marks</th>
              {user.role === 'student' && <th>Submit</th>}
            </tr>
          </thead>
          <tbody>
            {assignments.map((a) => (
              <tr key={a.assignmentId}>
                <td>{a.courseCode}</td>
                <td>{a.title}</td>
                <td>{new Date(a.deadline).toLocaleString()}</td>
                <td>{a.maxMarks}</td>
                {user.role === 'student' && (
                  <td>
                    <input
                      type="file"
                      onChange={(e) => handleSubmitWork(a.assignmentId, e.target.files[0])}
                    />
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3>Submissions</h3>
        {submissions.length === 0 ? (
          <p className="muted">No submissions yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Course</th>
                <th>File</th>
                <th>Status</th>
                <th>Marks / Grade</th>
                {(user.role === 'instructor' || user.role === 'admin') && <th>Evaluate</th>}
              </tr>
            </thead>
            <tbody>
              {submissions.map((s) => (
                <tr key={s.submissionId}>
                  <td>{s.studentName} ({s.studentId})</td>
                  <td>{s.courseCode}</td>
                  <td>{s.fileName}</td>
                  <td>
                    <span className={`badge ${s.status === 'Late Submission' ? 'badge-warning' : 'badge-success'}`}>
                      {s.status}
                    </span>
                  </td>
                  <td>{s.marksObtained !== null ? `${s.marksObtained} (${s.grade})` : 'Pending'}</td>
                  {(user.role === 'instructor' || user.role === 'admin') && (
                    <td style={{ display: 'flex', gap: '0.4rem' }}>
                      <input
                        type="number"
                        placeholder="Marks"
                        style={{ width: 80, padding: '0.3rem' }}
                        value={gradeInputs[s.submissionId] ?? ''}
                        onChange={(e) =>
                          setGradeInputs({ ...gradeInputs, [s.submissionId]: e.target.value })
                        }
                      />
                      <button className="btn btn-sm" onClick={() => handleGrade(s.submissionId)}>
                        Grade
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
