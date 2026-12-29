import { useEffect, useState } from 'react';
import { api } from './api.js';
import { BRANCHES } from './StudentForm.jsx';

function today() {
  const now = new Date();
  return new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export default function Attendance() {
  const [date, setDate] = useState(today);
  const [branch, setBranch] = useState('CSE');
  const [students, setStudents] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let current = true;
    setStudents(null);
    setError('');
    if (!date) return undefined;
    api(`/attendance?${new URLSearchParams({ date, branch })}`)
      .then((list) => current && setStudents(list))
      .catch((err) => current && setError(err.message));
    return () => { current = false; };
  }, [date, branch]);

  return (
    <>
      <h2>Attendance</h2>
      <div className="toolbar">
        <label>
          Date
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label>
          Branch
          <select value={branch} onChange={(e) => setBranch(e.target.value)}>
            {BRANCHES.map((name) => <option key={name}>{name}</option>)}
          </select>
        </label>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {students?.length === 0 && <p>No students in this branch yet.</p>}
      {students?.length > 0 && (
        <div className="table-wrap" tabIndex="0" role="region" aria-label="Attendance register">
          <table>
            <thead>
              <tr><th>Roll no.</th><th>Name</th><th>Status</th></tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student._id}>
                  <td>{student.rollNo}</td>
                  <td>{student.name}</td>
                  <td>{student.status ?? 'Not marked'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
