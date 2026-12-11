import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { api } from '../services/api';
import Alert from '../components/Alert';

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const loadUsers = (q = '') => {
    api
      .get(`/users${q ? `?search=${encodeURIComponent(q)}` : ''}`)
      .then((res) => setUsers(res.data || []))
      .catch(() => {});
  };

  useEffect(() => { loadUsers(); }, []);

  const onRegister = async (data) => {
    setFeedback({ type: '', text: '' });
    try {
      const res = await api.post('/users', data);
      setFeedback({ type: 'success', text: res.message });
      reset();
      loadUsers(search);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  return (
    <div className="container">
      <h2>User Management (Admin)</h2>
      <Alert type={feedback.type} text={feedback.text} />

      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <h3>Register New User</h3>
        <form onSubmit={handleSubmit(onRegister)} className="grid grid-3">
          <div className="form-group">
            <label>User ID</label>
            <input {...register('userId', { required: 'Required' })} placeholder="S102" />
            {errors.userId && <p className="error-text">{errors.userId.message}</p>}
          </div>
          <div className="form-group">
            <label>Full Name</label>
            <input {...register('name', { required: 'Required' })} placeholder="Ananya Gupta" />
          </div>
          <div className="form-group">
            <label>Role</label>
            <select {...register('role')}>
              <option value="student">Student</option>
              <option value="instructor">Instructor</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div className="form-group">
            <label>Username</label>
            <input {...register('username', { required: 'Required' })} placeholder="student2" />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" {...register('password', { required: 'Required' })} placeholder="Pass@123" />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input type="email" {...register('email', { required: 'Required' })} placeholder="ananya@lms.edu" />
          </div>
          <div className="form-group">
            <label>Department</label>
            <input {...register('department')} placeholder="CSE" />
          </div>
          <div className="form-group">
            <label>Roll No (Students)</label>
            <input {...register('rollNo')} placeholder="102" />
          </div>
          <div className="form-group">
            <label>Phone</label>
            <input {...register('phone')} placeholder="9876543211" />
          </div>
          <div>
            <button className="btn" type="submit">Register User</button>
          </div>
        </form>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
          <h3>Registered Users</h3>
          <input
            placeholder="Search by Name, ID, or Roll No..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              loadUsers(e.target.value);
            }}
            style={{ padding: '0.45rem', border: '1px solid #e2e8f0', borderRadius: 6, width: 260 }}
          />
        </div>
        <table>
          <thead>
            <tr>
              <th>User ID</th>
              <th>Name</th>
              <th>Role</th>
              <th>Department</th>
              <th>Email</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.userId}>
                <td>{u.userId}</td>
                <td>{u.name}</td>
                <td><span className="badge">{u.role}</span></td>
                <td>{u.department || '-'}</td>
                <td>{u.email}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
