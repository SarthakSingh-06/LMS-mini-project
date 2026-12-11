import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import Alert from '../components/Alert';

export default function CoursesPage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const loadCourses = (q = '') => {
    api
      .get(`/courses${q ? `?search=${encodeURIComponent(q)}` : ''}`)
      .then((res) => setCourses(res.data || []))
      .catch(() => {});
  };

  useEffect(() => { loadCourses(); }, []);

  const onCreateCourse = async (data) => {
    setFeedback({ type: '', text: '' });
    try {
      const res = await api.post('/courses', data);
      setFeedback({ type: 'success', text: res.message });
      reset();
      loadCourses(search);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleEnroll = async (courseCode) => {
    setFeedback({ type: '', text: '' });
    try {
      const res = await api.post(`/courses/${courseCode}/enroll`, {});
      setFeedback({ type: 'success', text: res.message });
      loadCourses(search);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleDelete = async (courseCode) => {
    try {
      const res = await api.delete(`/courses/${courseCode}`);
      setFeedback({ type: 'success', text: res.message });
      loadCourses(search);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  return (
    <div className="container">
      <h2>Courses</h2>
      <Alert type={feedback.type} text={feedback.text} />

      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <input
          placeholder="Search by Course Code or Title (e.g., CS302)..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            loadCourses(e.target.value);
          }}
          style={{ width: '100%', padding: '0.55rem', border: '1px solid #e2e8f0', borderRadius: 6 }}
        />
      </div>

      {(user.role === 'admin' || user.role === 'instructor') && (
        <div className="card" style={{ marginBottom: '1.25rem' }}>
          <h3>Create New Course</h3>
          <form onSubmit={handleSubmit(onCreateCourse)} className="grid grid-2">
            <div className="form-group">
              <label>Course Code</label>
              <input {...register('courseCode', { required: 'Course code is required' })} placeholder="CS305" />
              {errors.courseCode && <p className="error-text">{errors.courseCode.message}</p>}
            </div>
            <div className="form-group">
              <label>Course Title</label>
              <input {...register('courseTitle', { required: 'Course title is required' })} placeholder="Operating Systems" />
              {errors.courseTitle && <p className="error-text">{errors.courseTitle.message}</p>}
            </div>
            <div className="form-group">
              <label>Semester</label>
              <input type="number" defaultValue={3} {...register('semester')} />
            </div>
            <div className="form-group">
              <label>Description</label>
              <input {...register('description')} placeholder="Brief course overview" />
            </div>
            <div>
              <button className="btn" type="submit">Add Course</button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-2">
        {courses.map((c) => {
          const isEnrolled = c.enrolledStudents.includes(user.userId);
          return (
            <div className="card" key={c.courseCode}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3>{c.courseCode}: {c.courseTitle}</h3>
                <span className="badge">Sem {c.semester}</span>
              </div>
              <p className="muted" style={{ margin: '0.5rem 0' }}>{c.description}</p>
              <p className="muted" style={{ marginBottom: '0.75rem' }}>
                Enrolled Students: {c.enrolledStudents.length}
              </p>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <Link className="btn btn-sm" to={`/courses/${c.courseCode}`}>Open Course</Link>
                {user.role === 'student' && (
                  <button
                    className={`btn btn-sm ${isEnrolled ? 'btn-secondary' : ''}`}
                    onClick={() => handleEnroll(c.courseCode)}
                  >
                    {isEnrolled ? 'Enrolled' : 'Enroll'}
                  </button>
                )}
                {(user.role === 'admin' || user.role === 'instructor') && (
                  <button className="btn btn-sm btn-danger" onClick={() => handleDelete(c.courseCode)}>
                    Delete
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
