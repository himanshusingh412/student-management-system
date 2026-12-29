import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';
import MarkForm from './MarkForm.jsx';
import PasswordForm from './PasswordForm.jsx';
import Record from './Record.jsx';

export default function StudentPage({ id }) {
  const [record, setRecord] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    api(`/students/${id}/record`).then(setRecord).catch((err) => setError(err.message));
  }, [id]);
  useEffect(load, [load]);

  async function handleDeleteMark(mark) {
    setError('');
    try {
      await api(`/marks/${mark._id}`, { method: 'DELETE' });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <p><a href="#/students">Back to students</a></p>
      {error && <p className="error" role="alert">{error}</p>}
      {record && (
        <>
          <Record record={record} onDeleteMark={handleDeleteMark} />
          <MarkForm studentId={id} onSaved={load} />
          <PasswordForm
            title="Set login password for this student"
            onSubmit={({ newPassword }) =>
              api(`/students/${id}/password`, { method: 'PUT', body: { password: newPassword } })}
          />
        </>
      )}
    </>
  );
}
