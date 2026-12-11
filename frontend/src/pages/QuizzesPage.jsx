import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import Alert from '../components/Alert';

export default function QuizzesPage() {
  const { user } = useAuth();
  const [quizzes, setQuizzes] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const loadData = () => {
    api.get('/quizzes').then((res) => setQuizzes(res.data || [])).catch(() => {});
    api.get('/quizzes/attempts').then((res) => setAttempts(res.data || [])).catch(() => {});
  };

  useEffect(() => { loadData(); }, []);

  const submitQuiz = async () => {
    setFeedback({ type: '', text: '' });
    const answerArray = activeQuiz.questions.map((_, idx) => answers[idx] ?? -1);
    try {
      const res = await api.post(`/quizzes/${activeQuiz.quizId}/attempt`, { answers: answerArray });
      setFeedback({
        type: 'success',
        text: `Quiz completed! Score: ${res.data.score} / ${res.data.maxMarks}`
      });
      setActiveQuiz(null);
      setAnswers({});
      loadData();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  return (
    <div className="container">
      <h2>Online Quizzes</h2>
      <Alert type={feedback.type} text={feedback.text} />

      {activeQuiz ? (
        <div className="card">
          <h3>{activeQuiz.title} ({activeQuiz.courseCode})</h3>
          {activeQuiz.questions.map((q, qIdx) => (
            <div key={qIdx} style={{ marginBottom: '1rem' }}>
              <p><strong>Q{qIdx + 1}. {q.question}</strong></p>
              {q.options.map((opt, oIdx) => (
                <label key={oIdx} style={{ display: 'block', marginTop: '0.3rem' }}>
                  <input
                    type="radio"
                    name={`q-${qIdx}`}
                    checked={answers[qIdx] === oIdx}
                    onChange={() => setAnswers({ ...answers, [qIdx]: oIdx })}
                  />{' '}
                  {opt}
                </label>
              ))}
            </div>
          ))}
          <button className="btn" onClick={submitQuiz}>Submit Quiz</button>{' '}
          <button className="btn btn-secondary" onClick={() => setActiveQuiz(null)}>Cancel</button>
        </div>
      ) : (
        <div className="grid grid-2">
          {quizzes.map((q) => (
            <div className="card" key={q.quizId}>
              <h3>{q.title}</h3>
              <p className="muted">Course: {q.courseCode} | Questions: {q.questions.length} | Max Marks: {q.maxMarks}</p>
              {user.role === 'student' && (
                <button className="btn btn-sm" style={{ marginTop: '0.75rem' }} onClick={() => setActiveQuiz(q)}>
                  Attempt Quiz
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="card" style={{ marginTop: '1.25rem' }}>
        <h3>Quiz Attempts</h3>
        {attempts.length === 0 ? (
          <p className="muted">No quiz attempts recorded yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Quiz</th>
                <th>Course</th>
                <th>Score</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {attempts.map((a) => (
                <tr key={a.attemptId}>
                  <td>{a.studentName}</td>
                  <td>{a.quizTitle}</td>
                  <td>{a.courseCode}</td>
                  <td><strong>{a.score} / {a.maxMarks}</strong></td>
                  <td>{new Date(a.attemptedAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
