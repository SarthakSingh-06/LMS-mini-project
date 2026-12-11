import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { api, BACKEND_ORIGIN } from '../services/api';
import Alert from '../components/Alert';

export default function CourseDetailPage() {
  const { courseCode } = useParams();
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const { register, handleSubmit, reset } = useForm();

  const loadData = () => {
    api.get(`/courses/${courseCode}`).then((res) => setCourse(res.data)).catch(() => {});
    api.get(`/materials?courseCode=${courseCode}`).then((res) => setMaterials(res.data || [])).catch(() => {});
  };

  useEffect(() => { loadData(); }, [courseCode]);

  const onUploadMaterial = async (data) => {
    setFeedback({ type: '', text: '' });
    const formData = new FormData();
    formData.append('courseCode', courseCode);
    formData.append('title', data.title);
    formData.append('type', data.type);
    if (data.file && data.file[0]) {
      formData.append('file', data.file[0]);
    } else if (data.fileUrl) {
      formData.append('fileUrl', data.fileUrl);
    }
    try {
      const res = await api.post('/materials', formData);
      setFeedback({ type: 'success', text: res.message });
      reset();
      loadData();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  if (!course) return <div className="container">Loading course...</div>;

  return (
    <div className="container">
      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <h2>{course.courseCode} — {course.courseTitle}</h2>
        <p className="muted">{course.description}</p>
        <p className="muted" style={{ marginTop: '0.4rem' }}>
          Semester: {course.semester} | Instructor ID: {course.instructorId}
        </p>
      </div>

      <Alert type={feedback.type} text={feedback.text} />

      {(user.role === 'instructor' || user.role === 'admin') && (
        <div className="card" style={{ marginBottom: '1.25rem' }}>
          <h3>Upload Study Material</h3>
          <form onSubmit={handleSubmit(onUploadMaterial)} className="grid grid-2">
            <div className="form-group">
              <label>Title</label>
              <input {...register('title', { required: true })} placeholder="Lecture 2: UML Diagrams" />
            </div>
            <div className="form-group">
              <label>Type</label>
              <select {...register('type')}>
                <option value="PDF">PDF</option>
                <option value="Notes">Notes</option>
                <option value="Video">Video Link</option>
              </select>
            </div>
            <div className="form-group">
              <label>Upload File (Optional)</label>
              <input type="file" {...register('file')} />
            </div>
            <div className="form-group">
              <label>Or External URL</label>
              <input {...register('fileUrl')} placeholder="https://..." />
            </div>
            <div>
              <button className="btn" type="submit">Upload Material</button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <h3>Study Materials</h3>
        {materials.length === 0 ? (
          <p className="muted">No study materials uploaded yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Type</th>
                <th>Uploaded</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {materials.map((m) => (
                <tr key={m.materialId}>
                  <td>{m.materialId}</td>
                  <td>{m.title}</td>
                  <td><span className="badge">{m.type}</span></td>
                  <td>{new Date(m.uploadDate).toLocaleDateString()}</td>
                  <td>
                    <a
                      href={m.fileUrl.startsWith('http') ? m.fileUrl : `${BACKEND_ORIGIN}${m.fileUrl}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-sm btn-secondary"
                    >
                      View / Download
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
