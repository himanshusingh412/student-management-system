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
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let current = true;
    setStudents(null);
    setError('');
    setNotice('');
    if (!date) return undefined;
    api(`/attendance?${new URLSearchParams({ date, branch })}`)
      .then((list) => current && setStudents(list))
      .catch((err) => current && setError(err.message));
    return () => { current = false; };
  }, [date, branch]);

  function mark(matches, status) {
    setNotice('');
    setStudents((list) => list.map((s) => (matches(s) ? { ...s, status } : s)));
  }

  async function handleSave() {
    const records = students
      .filter((s) => s.status)
      .map((s) => ({ student: s._id, status: s.status }));
    setBusy(true);
    setError('');
    try {
      const { saved } = await api('/attendance', { method: 'PUT', body: { date, records } });
      setNotice(`Attendance saved for ${saved} ${saved === 1 ? 'student' : 'students'}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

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
        <button disabled={!students?.length} onClick={() => mark((s) => !s.status, 'present')}>
          Mark the rest present
        </button>
        <button className="primary" disabled={busy || !students?.some((s) => s.status)} onClick={handleSave}>
          {busy ? 'Saving...' : 'Save attendance'}
        </button>
      </div>
      <p className="notice" role="status">{notice}</p>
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
                  <td>
                    <fieldset className="choice">
                      <legend className="hidden">Attendance for {student.name}</legend>
                      {['present', 'absent'].map((status) => (
                        <label key={status}>
                          <input
                            type="radio"
                            name={student._id}
                            checked={student.status === status}
                            onChange={() => mark((s) => s._id === student._id, status)}
                          />
                          {status === 'present' ? 'Present' : 'Absent'}
                        </label>
                      ))}
                    </fieldset>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
