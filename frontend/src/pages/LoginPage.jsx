import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Alert from '../components/Alert';

export default function LoginPage() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState('');

  const onSubmit = async (data) => {
    setErrorMsg('');
    try {
      await login(data);
      navigate('/dashboard');
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  return (
    <div className="login-wrapper">
      <div className="card">
        <h2>Learning Management System</h2>
        <p className="muted" style={{ marginBottom: '1rem' }}>
          Sign in with your Admin, Instructor, or Student account
        </p>

        <Alert type="error" text={errorMsg} />

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="form-group">
            <label>Username</label>
            <input
              placeholder="e.g., student1, instructor1, admin1"
              {...register('username', { required: 'Username is required' })}
            />
            {errors.username && <p className="error-text">{errors.username.message}</p>}
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Pass@123"
              {...register('password', { required: 'Password is required' })}
            />
            {errors.password && <p className="error-text">{errors.password.message}</p>}
          </div>

          <button className="btn" type="submit" disabled={isSubmitting} style={{ width: '100%' }}>
            {isSubmitting ? 'Signing in...' : 'Login'}
          </button>
        </form>

        <div className="muted" style={{ marginTop: '1rem', fontSize: '0.82rem' }}>
          <strong>Demo Accounts (Password: Pass@123):</strong><br />
          Admin: <code>admin1</code> | Instructor: <code>instructor1</code> | Student: <code>student1</code>
        </div>
      </div>
    </div>
  );
}
