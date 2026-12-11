import React, { useEffect, useState } from 'react';
import { api } from '../services/api';

export default function GradebookPage() {
  const [grades, setGrades] = useState([]);

  useEffect(() => {
    api.get('/grades').then((res) => setGrades(res.data || [])).catch(() => {});
  }, []);

  return (
    <div className="container">
      <h2>Gradebook</h2>
      <div className="card">
        {grades.length === 0 ? (
          <p className="muted">No grade records available.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Record ID</th>
                <th>Student ID</th>
                <th>Course Code</th>
                <th>Marks Obtained</th>
                <th>Grade</th>
              </tr>
            </thead>
            <tbody>
              {grades.map((g) => (
                <tr key={g.recordId}>
                  <td>{g.recordId}</td>
                  <td>{g.studentId}</td>
                  <td>{g.courseCode}</td>
                  <td>{g.marksObtained} / {g.maxMarks || 100}</td>
                  <td><span className="badge badge-success">{g.grade}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
